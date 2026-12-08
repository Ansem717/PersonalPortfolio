<?php
defined('ABSPATH') || exit;

// Carry old visibility choices into source once. After migration, Markdown wins.
function wac_migrate_markdown_visibility() {
    if (get_option('wac_markdown_visibility_version') === '3.0.0') return;
    $legacy=get_option('wac_visibility',array());
    $roots=array(__DIR__.'/initial-content');$revisions=wac_storage()['path'].'/revisions';
    foreach(glob($revisions.'/*',GLOB_ONLYDIR) ?: array() as $dir) if(preg_match('/^[a-f0-9]{32}$/',basename($dir)))$roots[]=$dir;
    foreach($roots as $root){
        if(!is_dir($root))continue;
        foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS)) as $file){
            if(!$file->isFile()||$file->isLink()||$file->getFilename()!=='content.md.php')continue;
            $relative=str_replace('\\','/',substr($file->getPathname(),strlen($root)+1));$page=dirname($relative);if($page==='.')$page='home';
            $raw=base64_decode(substr(file_get_contents($file->getPathname()),strlen("<?php exit; ?>\n")),true);
            if($raw===false)throw new RuntimeException('Invalid protected source: '.$relative);
            $updated='';
            foreach(wac_sections($raw) as $section){
                $text=$section['text'];
                $old=$legacy[$page][$section['anchor']]['status']??(($page==='home'&&$section['anchor']==='how-i-built-this-website')?'draft':'published');
                if($section['anchor']!==''&&$section['status']===null&&$old==='draft'){
                    $text=preg_replace('/^( {0,3}##\s+[^\r\n]+?)(?:\s+#+)?\s*\n/m','$1 {draft}' . "\n",$text,1);
                }
                $updated.=$text;
            }
            if($updated!==$raw)wac_guarded_write(substr($file->getPathname(),0,-4),$updated);
        }
    }
    update_option('wac_markdown_visibility_version','3.0.0');
}

function wac_editor_model() {
    $manifest=wac_manifest(wac_source(),true);$pages=array();
    foreach($manifest['files'] as $file){
        if(basename($file['path'])!=='content.md')continue;
        $id=dirname($file['path']);if($id==='.')$id='home';$sections=wac_sections($file['text']);
        $pages[]=array('id'=>$id,'title'=>$sections[0]['title'],'markdown'=>$file['text'],'brief'=>'');
    }
    foreach($pages as &$page){$brief=($page['id']==='home'?'':$page['id'].'/').'brief.md';foreach($manifest['files'] as $file)if($file['path']===$brief)$page['brief']=$file['text'];}
    return array('revision'=>get_option('wac_revision','bundled'),'pages'=>$pages,'manifest'=>$manifest);
}
function wac_editor_copy($expected) {
    if(get_option('wac_revision','bundled')!==$expected)throw new RuntimeException('Content changed in another session. Reload the editor before saving.');
    $source=wac_source();$manifest=wac_manifest($source,true);$revision=bin2hex(random_bytes(16));$dest=wac_source($revision);
    foreach($manifest['files'] as $file){
        $target=$dest['path'].'/'.$file['path'];if(!wp_mkdir_p(dirname($target)))throw new RuntimeException('Could not create the content revision.');
        if(strtolower(pathinfo($file['path'],PATHINFO_EXTENSION))==='md')wac_guarded_write($target,$file['text']);
        elseif(!copy($source['path'].'/'.$file['path'],$target))throw new RuntimeException('Could not preserve asset: '.$file['path']);
    }
    return $revision;
}
function wac_editor_commit($revision,$expected) {
    wac_manifest(wac_source($revision),true);
    if(get_option('wac_revision','bundled')!==$expected)throw new RuntimeException('Content changed while saving. Your newer revision was kept. Reload the editor.');
    update_option('wac_previous',$expected);update_option('wac_revision',$revision);
}
function wac_editor_operation($operation) {
    if($operation==='editor_load'){wac_migrate_markdown_visibility();wp_send_json_success(wac_editor_model());}
    if(!in_array($operation,array('editor_save','editor_child'),true))return;
    $model=wac_editor_model();$page=wp_unslash($_POST['page']??'');$selected=null;
    foreach($model['pages'] as $p)if($p['id']===$page)$selected=$p;
    if(!$selected)throw new RuntimeException('Unknown page. Reload the page list.');
    $expected=wp_unslash($_POST['revision']??'');$path=($page==='home'?'':$page.'/').'content.md';
    if($operation==='editor_child'){
        $name=trim(wp_unslash($_POST['name']??''));
        if($name===''||strpos($name,'/')!==false||($page==='home'&&strtolower($name)==='home'))throw new RuntimeException('Enter one valid child folder name.');
        $id=($page==='home'?'':$page.'/').$name;$path=wac_relative_path($id.'/content.md');
        foreach($model['pages'] as $p)if(strtolower($p['id'])===strtolower($id))throw new RuntimeException('That child page already exists.');
        $markdown='# '.$name."\n\n";$brief='';
    }else{$id=$page;$markdown=wp_unslash($_POST['markdown']??'');$brief=wp_unslash($_POST['brief']??'');}
    foreach(array($markdown,$brief) as $text)if(!is_string($text)||strlen($text)>2*1024*1024||strpos($text,"\0")!==false||!preg_match('//u',$text))throw new RuntimeException('Use UTF-8 Markdown smaller than 2 MB.');
    if(!preg_match('/^#\s+\S/m',$markdown))throw new RuntimeException('Give the page a # title before saving.');
    $revision=wac_editor_copy($expected);$target=wac_source($revision)['path'].'/'.$path;
    if(!wp_mkdir_p(dirname($target)))throw new RuntimeException('Could not create the page folder.');
    wac_guarded_write($target,$markdown);wac_guarded_write(dirname($target).'/brief.md',$brief);
    wac_editor_commit($revision,$expected);$result=wac_editor_model();$result['selected']=$id;$result['message']=$operation==='editor_child'?'Child page created. Write its content below.':'Markdown saved. Draft markers control section visibility.';wp_send_json_success($result);
}
function wac_editor_admin() {
    ?>
    <section class="wac-editor" aria-labelledby="wac-editor-title">
      <div class="wac-editor-bar"><div><h2 id="wac-editor-title">Pages</h2><p>Choose a page, write its Markdown, then save.</p></div><a class="button" id="wac-page-preview" target="_blank" rel="noopener noreferrer" href="<?php echo esc_url(add_query_arg('atlas_preview','1',home_url('/'))); ?>">Preview saved page</a></div>
      <div class="wac-page-tools"><label>Page<select id="wac-page" aria-label="Page"></select></label><button class="button" id="wac-add-child">Add child page</button></div>
      <form id="wac-child-form" hidden><label>Child page name<input id="wac-child-name" maxlength="120" required></label><button class="button button-primary" type="submit">Create child</button><button class="button" type="button" id="wac-child-cancel">Cancel</button></form>
      <div class="wac-writing"><div><label for="wac-markdown">Page Markdown</label><p class="wac-help">Use <code>## Section title {draft}</code> to keep a section in the administrator preview. Remove <code>{draft}</code> to publish it.</p><textarea id="wac-markdown" spellcheck="false" aria-describedby="wac-editor-status"></textarea><details><summary>Page brief</summary><label for="wac-brief">Short text shown when another page references this page</label><textarea id="wac-brief" rows="4"></textarea></details></div><aside><h3>Sections</h3><nav id="wac-section-outline" aria-label="Markdown sections"></nav><p id="wac-editor-warnings" role="status"></p></aside></div>
      <div class="wac-editor-footer"><button class="button button-primary" id="wac-save">Save Markdown</button><button class="button" id="wac-revert">Revert unsaved edits</button><p id="wac-editor-status" role="status" aria-live="polite">Loading pages…</p></div>
    </section>
    <?php
}
