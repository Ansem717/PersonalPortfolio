<?php
// Local integration harness: real PHP, uploads, templates and endpoints; minimal WP API stand-ins.
// This is test tooling, never included in the plugin ZIP.
define('ABSPATH', __DIR__ . '/.test-runtime/'); define('DAY_IN_SECONDS',86400);
$hooks=array(); $styles=array(); $modules=array();
function add_action($hook,$callback,$priority=10){global $hooks;$hooks[$hook][]=$callback;}
function add_filter($hook,$callback,$priority=10){add_action($hook,$callback,$priority);}
function run_hooks($hook){global $hooks;foreach($hooks[$hook]??array() as $cb)$cb();}
function state_file(){return __DIR__.'/.test-runtime/test-state.json';}
function get_option($key,$default=false){$s=is_file(state_file())?json_decode(file_get_contents(state_file()),true):array();return $s[$key]??$default;}
function update_option($key,$value){$s=is_file(state_file())?json_decode(file_get_contents(state_file()),true):array();$s[$key]=$value;file_put_contents(state_file(),json_encode($s));return true;}
function set_transient($key,$value,$ttl){update_option('transient_'.$key,array('expires'=>time()+$ttl,'value'=>$value));}
function get_transient($key){$item=get_option('transient_'.$key);return is_array($item)&&isset($item['expires'])&&$item['expires']>=time()?$item['value']:false;}
function delete_transient($key){update_option('transient_'.$key,false);}
function current_user_can($cap){if(strpos($_SERVER['REQUEST_URI'],'/wp-json/')===0 && ($_SERVER['HTTP_X_WP_NONCE']??'')!=='test-nonce')return false;return ($_COOKIE['test-admin']??'')==='yes';}
function get_current_user_id(){return 1;}
function wp_create_nonce($action){return 'test-nonce';}
function check_ajax_referer($action,$field){if(($_POST[$field]??'')!=='test-nonce'){http_response_code(403);exit('-1');}}
function wp_send_json_success($data){header('Content-Type: application/json');echo json_encode(array('success'=>true,'data'=>$data));exit;}
function wp_send_json_error($data,$code=400){http_response_code($code);header('Content-Type: application/json');echo json_encode(array('success'=>false,'data'=>$data));exit;}
function wp_upload_dir(){return array('basedir'=>__DIR__.'/.test-runtime/uploads','baseurl'=>base_url().'/publishing/.test-runtime/uploads');}
function wp_mkdir_p($dir){return is_dir($dir)||mkdir($dir,0777,true);}
function base_url(){return 'http://'.$_SERVER['HTTP_HOST'];}
function plugins_url($part,$file){return base_url().'/wordpress-plugin/winding-atlas-content/'.$part;}
function rest_url($part){return base_url().'/wp-json/'.$part;}
function home_url($part){return base_url().$part;}
function admin_url($part){return base_url().'/'.$part;}
function is_front_page(){return parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH)==='/';}
function wp_unslash($v){return $v;} // Native PHP test requests have no WordPress magic quoting.
function sanitize_key($v){return preg_replace('/[^a-z0-9_-]/','',strtolower($v));}
function absint($v){return abs((int)$v);}
function esc_html($v){return htmlspecialchars($v,ENT_QUOTES);}
function esc_attr($v){return htmlspecialchars($v,ENT_QUOTES);}
function is_email($v){return filter_var($v,FILTER_VALIDATE_EMAIL)?$v:false;}
function sanitize_text_field($v){return trim(preg_replace('/[\r\n]+/',' ',strip_tags($v)));}
function sanitize_textarea_field($v){return strip_tags($v);}
function wp_salt($v){return 'local-harness-only-salt';}
function add_option($key,$value,$deprecated='',$autoload='no'){if(get_option($key)!==false)return false;return update_option($key,$value);}
function delete_option($key){$s=json_decode(file_get_contents(state_file()),true);unset($s[$key]);file_put_contents(state_file(),json_encode($s));}
function wp_mail($to,$subject,$body,$headers){
 if(($_COOKIE['test-mail-mode']??'')==='fail')return false;
 $file=__DIR__.'/.test-runtime/mail.json';$mail=is_file($file)?json_decode(file_get_contents($file),true):array();$mail[]=array('to'=>$to,'subject'=>$subject,'body'=>$body,'headers'=>$headers,'capturedAt'=>gmdate('c'));file_put_contents($file,json_encode($mail,JSON_PRETTY_PRINT));return true;
}
function nocache_headers(){header('Cache-Control: no-store, no-cache, must-revalidate');}
function wp_json_encode($value,$flags=0){return json_encode($value,$flags);}
function esc_url($url){return htmlspecialchars($url,ENT_QUOTES);}
function add_query_arg($key,$value,$url){return $url.'?'.$key.'='.$value;}
function language_attributes(){echo 'lang="en"';}
function bloginfo($key){echo 'UTF-8';}
function body_class(){echo 'class="'.(current_user_can('manage_options')?'admin-bar':'').'"';}
function wp_body_open(){}
function add_theme_support($value){}
function add_menu_page(...$args){}
function wp_dequeue_style($id){global $styles;unset($styles[$id]);}
function wp_dequeue_script_module($id){global $modules;unset($modules[$id]);}
function wp_enqueue_style($id,$url,$deps,$version){global $styles;$styles[$id]=add_query_arg('ver',$version,$url);}
function wp_enqueue_script_module($id,$url,$deps,$version){global $modules;$modules[$id]=add_query_arg('ver',$version,$url);}
function wp_head(){global $styles;echo '<title>Test portfolio</title>';foreach($styles as $u)echo '<link rel="stylesheet" href="'.esc_url($u).'">';}
function wp_footer(){global $modules;foreach($modules as $u)echo '<script type="module" src="'.esc_url($u).'"></script>';}
class WP_Error {public $message;function __construct($code,$message,$data){$this->message=$message;}}
class WP_REST_Response {public $data;public $status;function __construct($data,$status=200){$this->data=$data;$this->status=$status;}function header($key,$value){header($key.': '.$value);}}
class WAC_Test_Request {function get_json_params(){return json_decode(file_get_contents('php://input'),true);}}
function register_rest_route($namespace,$route,$options){global $rest;$rest[$namespace.$route]=$options['callback'];}
require __DIR__.'/../wordpress-plugin/winding-atlas-content/winding-atlas-content.php';
$request_path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
// Local authoring uses the repository files on every refresh. Production and
// integration checks retain the plugin's uploaded-snapshot workflow.
function local_source_manifest($preview) {
    $root=realpath(__DIR__.'/../content'); $files=array();
    foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS)) as $file) {
        if(!$file->isFile() || $file->isLink())continue;
        $relative=str_replace('\\','/',substr($file->getPathname(),strlen($root)+1));
        if(preg_match('~(^|/)\.~',$relative))continue;
        $ext=strtolower($file->getExtension());
        if(!in_array($ext,array('md','svg','png','jpg','jpeg','webp','gif','pdf'),true))continue;
        $record=array('path'=>$relative,'size'=>$file->getSize());
        if($ext==='md'){
            $text=file_get_contents($file->getPathname());
            if(basename($relative)==='content.md'){$page=dirname($relative);$record=array_merge($record,wac_filter_markdown($text,$page==='.'?'home':$page,$preview));}
            else $record['text']=$text;
        }else $record['url']=base_url().'/source-assets/'.implode('/',array_map('rawurlencode',explode('/',$relative)));
        $files[]=$record;
    }
    usort($files,function($a,$b){return strcmp($a['path'],$b['path']);});
    return array('files'=>$files);
}
if($request_path==='/wp-json/winding-atlas/v1/source-content'){
    nocache_headers();header('Content-Type: application/json');
    echo wp_json_encode(local_source_manifest(isset($_GET['atlas_drafts'])&&current_user_can('manage_options')));exit;
}
if(strpos($request_path,'/source-assets/')===0){
    $root=realpath(__DIR__.'/../content');$file=realpath($root.'/'.rawurldecode(substr($request_path,15)));
    $types=array('svg'=>'image/svg+xml','png'=>'image/png','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','webp'=>'image/webp','gif'=>'image/gif','pdf'=>'application/pdf');
    $ext=$file?strtolower(pathinfo($file,PATHINFO_EXTENSION)):'';
    if(!$file||!is_file($file)||strncmp($file,$root.DIRECTORY_SEPARATOR,strlen($root)+1)!==0||!isset($types[$ext])){http_response_code(403);exit('Source access unavailable.');}
    nocache_headers();header('Content-Type: '.$types[$ext]);readfile($file);exit;
}
if($request_path==='/reset-test'){file_put_contents(state_file(),'{}');file_put_contents(__DIR__.'/.test-runtime/mail.json','[]');echo 'reset';exit;}
if($request_path==='/test-login'){setcookie('test-admin','yes',0,'/');header('Location: /admin');exit;}
if($request_path==='/test-logout'){setcookie('test-admin','',time()-3600,'/');header('Location: /');exit;}
if($request_path==='/test-mail'){
 if(isset($_GET['mode']))setcookie('test-mail-mode',$_GET['mode']==='fail'?'fail':'capture',0,'/');
 header('Content-Type: text/html; charset=utf-8');echo '<h1>Local mail capture</h1><p>This harness never sends real email.</p><p><a href="/test-mail?mode=capture">Capture mode</a> | <a href="/test-mail?mode=fail">Simulate mail failure in this browser</a> | <a href="/#/Contact%20Me">Contact form</a></p><pre>'.esc_html(is_file(__DIR__.'/.test-runtime/mail.json')?file_get_contents(__DIR__.'/.test-runtime/mail.json'):'[]').'</pre>';exit;
}
if($request_path==='/admin-ajax.php'){run_hooks('wp_ajax_wac_content');exit;}
if(strpos($request_path,'/wp-json/')===0){global $rest;run_hooks('rest_api_init');header('Content-Type: application/json');$key=substr($request_path,9);if(!isset($rest[$key])){http_response_code(404);exit('{}');}$r=$rest[$key](new WAC_Test_Request());if($r instanceof WP_Error){http_response_code(500);echo json_encode(array('message'=>$r->message));}else {http_response_code($r->status);echo json_encode($r->data);}exit;}
if($request_path==='/admin'){ob_start();echo '<!doctype html><html><head><meta charset="utf-8"></head><body>';wac_admin_page();echo '</body></html>';$html=ob_get_clean();$html=preg_replace_callback('~(<script id="wac-admin-config" type="application/json">)(.*?)(</script>)~s',function($m){$c=json_decode($m[2],true);$c['preview']=base_url().'/?atlas_content=uploaded';return $m[1].wp_json_encode($c).$m[3];},$html);echo $html;exit;}
if($request_path==='/'){
    if(wac_is_portfolio()){
        run_hooks('wp_enqueue_scripts');ob_start();require __DIR__.'/../wordpress-plugin/winding-atlas-content/portfolio.php';$html=ob_get_clean();
        if(($_GET['atlas_content']??(isset($_GET['checks'])?'uploaded':'source'))==='source'){
            $html=preg_replace_callback('~(<script id="wac-config" type="application/json">)(.*?)(</script>)~s',function($match){$config=json_decode($match[2],true);$config['endpoint']=rest_url('winding-atlas/v1/source-content');return $match[1].wp_json_encode($config,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT).$match[3];},$html);
        }
        nocache_headers();echo $html;
    }else echo 'Original theme homepage';exit;
}
if(strpos($request_path,'/content/')===0 || preg_match('~\.md$|/\.test-runtime/(?!uploads/)~i',$request_path)){http_response_code(403);exit('Source access unavailable.');}
return false;
