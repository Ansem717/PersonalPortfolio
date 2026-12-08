<?php
defined('ABSPATH') || exit;

// Markdown is stored in PHP-guarded files, never as publicly downloadable source.
function wac_guarded_write($path, $text) {
    if (file_put_contents($path . '.php', "<?php exit; ?>\n" . base64_encode($text), LOCK_EX) === false) { throw new RuntimeException('Could not protect Markdown source.'); }
}
function wac_protect_tree($dir) {
    if (!is_dir($dir)) { return; }
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS)) as $f) {
        if ($f->isFile() && !$f->isLink() && strtolower($f->getExtension()) === 'md') {
            wac_guarded_write($f->getPathname(), file_get_contents($f->getPathname()));
            if (!unlink($f->getPathname())) { throw new RuntimeException('Could not remove public Markdown source.'); }
        }
    }
}
function wac_migrate_sources() {
    if (get_option('wac_protected_version') === '2.1.0') { return; }
    wac_protect_tree(wac_storage()['path']);
    update_option('wac_protected_version', '2.1.0');
}
// Run before any public manifest can be served, including existing rollback snapshots.
try { wac_migrate_sources(); } catch (Throwable $e) {
    add_action('admin_notices', function() use ($e) { echo '<div class="notice notice-error"><p>' . esc_html($e->getMessage()) . '</p></div>'; });
}

function wac_slug($text, &$used) {
    $base = trim(preg_replace('/[^\p{L}\p{N}\s-]/u', '', preg_replace('/<[^>]*>/', '', mb_strtolower($text, 'UTF-8'))));
    $base = preg_replace('/\s+/u', '-', $base); if ($base === '') { $base = 'section'; }
    $anchor = $base; $n = 2; while (isset($used[$anchor])) { $anchor = $base . '-' . $n++; } $used[$anchor] = true; return $anchor;
}
function wac_sections($text) {
    $lines = preg_split('/(?<=\n)/', str_replace("\r\n", "\n", $text));
    $sections = array(array('title'=>'Arrival','anchor'=>'','text'=>'','headings'=>array(),'status'=>null));
    $used = array(); $fence = ''; $fence_length = 0; $removed_title = false;
    for ($i=0; $i<count($lines); $i++) {
        $line = $lines[$i]; $depth = 0; $title = ''; $raw = $line;
        if (preg_match('/^ {0,3}(`{3,}|~{3,})/', $line, $m)) {
            if ($fence === '') { $fence=$m[1][0]; $fence_length=strlen($m[1]); }
            elseif ($m[1][0] === $fence && strlen($m[1]) >= $fence_length && preg_match('/^ {0,3}[`~]+\s*$/', $line)) { $fence=''; }
        } elseif ($fence === '') {
            if (preg_match('/^ {0,3}(#{1,6})(?:\s+|$)(.*?)\s*#*\s*$/u', rtrim($line), $m)) { $depth=strlen($m[1]); $title=$m[2]; }
            elseif (trim($line) !== '' && isset($lines[$i+1]) && preg_match('/^ {0,3}(=+|-+)\s*$/', $lines[$i+1], $m)) {
                $depth=$m[1][0]==='='?1:2; $title=trim($line); $raw.=$lines[++$i];
            }
        }
        $status=null;if($depth===2 && preg_match('/\s+\{(draft|published)\}\s*$/i',$title,$m)){$status=strtolower($m[1]);$title=preg_replace('/\s+\{(draft|published)\}\s*$/i','',$title);}
        if ($depth === 1 && !$removed_title) { $removed_title=true; $sections[0]['title']=$title; }
        elseif ($depth) {
            $anchor=wac_slug($title,$used);
            if ($depth===2) { $sections[]=array('title'=>$title,'anchor'=>$anchor,'text'=>'','headings'=>array(),'status'=>$status); }
            $sections[count($sections)-1]['headings'][]=$anchor;
        }
        $sections[count($sections)-1]['text'].=$raw;
    }
    return $sections;
}
function wac_visibility() { return get_option('wac_visibility', array()); }
function wac_section_status($page,$anchor,$settings=null) {
    if ($settings===null) { $settings=wac_visibility(); }
    return $settings[$page][$anchor]['status'] ?? (($page==='home' && $anchor==='how-i-built-this-website')?'draft':'published');
}
function wac_filter_markdown($text,$page,$preview) {
    $output=''; $anchors=array();
    foreach (wac_sections($text) as $section) {
        if (!$preview && $section['status']==='draft') { continue; }
        $output.=$section['text']; $anchors=array_merge($anchors,$section['headings']);
    }
    return array('text'=>$output,'headingAnchors'=>$anchors);
}
function wac_section_catalog() {
    $catalog=array();
    foreach(wac_manifest(wac_source(),true)['files'] as $f) {
        if (basename($f['path'])!=='content.md') { continue; }
        $page=dirname($f['path']); if ($page==='.') { $page='home'; }
        foreach(wac_sections($f['text']) as $s) { if($s['anchor']) { $catalog[$page][$s['anchor']]=$s['title']; } }
    }
    return $catalog;
}
function wac_sync_visibility() {
    $settings=wac_visibility();
    foreach(wac_section_catalog() as $page=>$sections) { foreach($sections as $anchor=>$title) {
        if (!isset($settings[$page][$anchor])) { $settings[$page][$anchor]=array('status'=>wac_section_status($page,$anchor),'title'=>$title); }
    } }
    update_option('wac_visibility',$settings);
}
function wac_contact_email() {
    $email=get_option('wac_contact_email',''); if (is_email($email)) { return $email; }
    foreach(wac_manifest(wac_source(),true)['files'] as $f) { if($f['path']==='site.md' && preg_match('/^email:\s*(.+)$/m',$f['text'],$m)) { return is_email(trim($m[1]))?trim($m[1]):''; } }
    return '';
}
function wac_experience_admin() {
    echo '<h2>Contact mail</h2><label>Recipient email <input id="wac-contact-email" type="email" maxlength="254" value="'.esc_attr(wac_contact_email()).'"></label> <button id="wac-mail-save" class="button">Save contact email</button><p>Messages use WordPress wp_mail. Configure your host or SMTP mail service and verify real inbox receipt. An accepted request does not establish delivery.</p>';
}
function wac_experience_operation($operation) {
    if ($operation==='mail_settings') {
        $email=trim(wp_unslash($_POST['email']??'')); if(strlen($email)>254 || !is_email($email)) { throw new RuntimeException('Enter a valid recipient email.'); }
        update_option('wac_contact_email',$email); wp_send_json_success(array('message'=>'Contact recipient saved.'));
    }
}
function wac_contact_result($message,$status=200,$duplicate=false) { return new WP_REST_Response(array('message'=>$message,'duplicate'=>$duplicate),$status); }
function wac_contact_ip() { return hash('sha256', wp_salt('auth').($_SERVER['REMOTE_ADDR']??'')); }
function wac_contact_lock($key) {
    global $wpdb;
    // Native add_option uses an upsert; INSERT IGNORE makes the DB unique key
    // decisive even when two PHP workers arrive with different clock seconds.
    if (isset($wpdb)) { return $wpdb->query($wpdb->prepare("INSERT IGNORE INTO `$wpdb->options` (option_name, option_value, autoload) VALUES (%s, %s, 'no')", $key, (string)time())) === 1; }
    return add_option($key, time(), '', 'no'); // Local WP API stand-in only.
}
function wac_contact_challenge() {
    $ip=wac_contact_ip(); $key='wac_challenges_'.$ip; $count=(int)get_transient($key);
    if($count>=30) { return wac_contact_result('Please wait before starting another message.',429); }
    set_transient($key,$count+1,600); $token=bin2hex(random_bytes(24));
    set_transient('wac_message_'.$token,array('time'=>time(),'ip'=>$ip),3600);
    $r=new WP_REST_Response(array('token'=>$token)); $r->header('Cache-Control','no-store'); return $r;
}
function wac_contact_submit($request) {
    $p=$request->get_json_params(); if(!is_array($p)) { return wac_contact_result('Enter a message before sending.',400); }
    foreach(array('token'=>48,'name'=>100,'email'=>254,'message'=>5000,'website'=>200) as $key=>$max) {
        if(isset($p[$key]) && (!is_string($p[$key]) || strlen($p[$key])>$max)) { return wac_contact_result('One of the fields exceeds its allowed length.',400); }
    }
    $token=$p['token']??''; if(!preg_match('/^[a-f0-9]{48}$/D',$token)) { return wac_contact_result('Refresh the form and try again.',400); }
    $challenge=get_transient('wac_message_'.$token); $ip=wac_contact_ip();
    if(!$challenge || $challenge['ip']!==$ip) { return wac_contact_result('This form expired. Try sending again to refresh it.',400); }
    $success='Your message was accepted for sending. Thank you for getting in touch.';
    if(!empty($challenge['sent'])) { return wac_contact_result($success,200,true); }
    if(!empty($p['website']) || time()-$challenge['time']<2) { return wac_contact_result('Please wait a moment and try again.',400); }
    $name=sanitize_text_field($p['name']??''); $email=trim($p['email']??''); $message=trim($p['message']??''); $reply=($p['reply']??false)===true;
    if($message==='' || ($reply && !is_email($email)) || ($email!=='' && !is_email($email))) { return wac_contact_result('Enter a message and a valid email if you would like a reply.',400); }
    $rate_key='wac_contact_rate_'.$ip; $rate=(int)get_transient($rate_key); if($rate>=5) { return wac_contact_result('Please wait ten minutes before sending another message.',429); }
    $digest=hash('sha256',$ip."\n".$name."\n".$email."\n".$message."\n".($reply?'reply':''));
    if(get_transient('wac_sent_'.$digest)) { return wac_contact_result($success,200,true); }
    // Acquire one lock for the same payload across tabs and form tokens.
    $lock='wac_contact_lock_'.$digest;
    if(!wac_contact_lock($lock)) { return wac_contact_result('This message is already being processed. Please wait before retrying.',409); }
    try {
        set_transient($rate_key,$rate+1,600); $to=wac_contact_email();
        if(!$to) { return wac_contact_result('Messages are temporarily unavailable. Use the email link or try again later.',503); }
        $headers=array('Content-Type: text/plain; charset=UTF-8'); if($reply) { $headers[]='Reply-To: '.$email; }
        $body="Portfolio contact\nName: ".($name?:'(not supplied)')."\nEmail: ".($email?:'(not supplied)')."\nReply requested: ".($reply?'yes':'no')."\n\n".sanitize_textarea_field($message);
        if(!wp_mail($to,'Portfolio contact message',$body,$headers)) { return wac_contact_result('The mail service could not accept your message. Your text is preserved; try again or use the email link.',503); }
        $challenge['sent']=true; set_transient('wac_message_'.$token,$challenge,3600); set_transient('wac_sent_'.$digest,true,600);
        return wac_contact_result($success);
    } finally { delete_option($lock); }
}
add_action('rest_api_init',function(){
    register_rest_route('winding-atlas/v1','/contact',array('methods'=>'POST','permission_callback'=>'__return_true','callback'=>'wac_contact_submit'));
    register_rest_route('winding-atlas/v1','/contact-token',array('methods'=>'GET','permission_callback'=>'__return_true','callback'=>'wac_contact_challenge'));
});

require_once __DIR__.'/editor.php';
wac_migrate_markdown_visibility();
