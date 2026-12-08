<?php
/*
Plugin Name: Winding Atlas Content
Description: Upload a portfolio content folder from the dashboard and show the live Markdown portfolio without rebuilding.
Version: 3.1.3
Requires at least: 6.5
Requires PHP: 7.4
Author: Andy Malik
License: GPL-3.0-or-later
*/
defined('ABSPATH') || exit;

function wac_storage() {
    $u = wp_upload_dir();
    if (!empty($u['error'])) { throw new RuntimeException($u['error']); }
    return array('path' => $u['basedir'] . '/winding-atlas-content', 'url' => $u['baseurl'] . '/winding-atlas-content');
}
function wac_source($revision = null) {
    if ($revision === null) { $revision = get_option('wac_revision', 'bundled'); }
    if ($revision === 'bundled') { return array('path' => __DIR__ . '/initial-content', 'url' => plugins_url('initial-content', __FILE__)); }
    if (!preg_match('/^[a-f0-9]{32}$/D', $revision)) { throw new RuntimeException('Invalid content revision.'); }
    $s = wac_storage();
    return array('path' => $s['path'] . '/revisions/' . $revision, 'url' => $s['url'] . '/revisions/' . $revision);
}
function wac_manifest($source, $preview = false) {
    wac_protect_tree($source['path']);
    $files = array(); $total = 0;
    if (!is_dir($source['path'])) { throw new RuntimeException('Content folder is missing. Upload your content folder again.'); }
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($source['path'], FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $f) {
        if (!$f->isFile() || $f->isLink()) { continue; }
        $relative = str_replace('\\', '/', substr($f->getPathname(), strlen($source['path']) + 1));
        if (preg_match('/(^|\/)\./', $relative)) { continue; }
        $guarded = substr($relative, -7) === '.md.php';
        if ($guarded) { $relative = substr($relative, 0, -4); }
        $ext = strtolower(pathinfo($relative, PATHINFO_EXTENSION));
        if (!in_array($ext, array('md','svg','png','jpg','jpeg','webp','gif','pdf'), true)) { continue; }
        $total += $f->getSize();
        if (count($files) >= 2000 || $total > 100 * 1024 * 1024) { throw new RuntimeException('Content exceeds 2,000 files or 100 MB.'); }
        $record = array('path' => $relative, 'size' => $f->getSize());
        if ($ext === 'md') {
            if ($f->getSize() > 2 * 1024 * 1024) { throw new RuntimeException('Markdown file exceeds 2 MB: ' . $relative); }
            $raw = file_get_contents($f->getPathname());
            $raw = $guarded ? base64_decode(substr($raw, strlen("<?php exit; ?>\n")), true) : $raw;
            if ($raw === false) { throw new RuntimeException('Invalid protected Markdown source.'); }
            if (basename($relative) === 'content.md') {
                $page = dirname($relative); if ($page === '.') { $page = 'home'; }
                $record = array_merge($record, wac_filter_markdown($raw, $page, $preview));
            } else { $record['text'] = $raw; }
        } else { $record['url'] = $source['url'] . '/' . implode('/', array_map('rawurlencode', explode('/', $relative))); }
        $files[] = $record;
    }
    usort($files, function($a, $b) { return strcmp($a['path'], $b['path']); });
    if (!is_file($source['path'] . '/content.md.php')) { throw new RuntimeException('Select the content folder containing the root content.md.'); }
    return array('files' => $files);
}
add_action('rest_api_init', function() {
    register_rest_route('winding-atlas/v1', '/content', array('methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => function() {
        try { wac_migrate_sources(); $preview = isset($_GET['atlas_drafts']) && current_user_can('manage_options'); $r = new WP_REST_Response(wac_manifest(wac_source(), $preview)); $r->header('Cache-Control', 'no-store, no-cache, must-revalidate'); return $r; }
        catch (Throwable $e) { return new WP_Error('atlas_content', $e->getMessage(), array('status' => 500)); }
    }));
});

function wac_is_portfolio() {
    return is_front_page() && (get_option('wac_enabled', false) || (isset($_GET['atlas_preview']) && current_user_can('manage_options')));
}
add_filter('template_include', function($template) { return wac_is_portfolio() ? __DIR__ . '/portfolio.php' : $template; }, 99);
add_action('wp_enqueue_scripts', function() {
    if (!wac_is_portfolio()) { return; }
    if (isset($_GET['atlas_preview']) && current_user_can('manage_options')) { nocache_headers(); }
    // The plugin owns the entire front-page document; avoid the old packed theme runtime.
    wp_dequeue_style('winding-atlas'); wp_dequeue_script_module('winding-atlas');
    wp_enqueue_style('wac-atlas', plugins_url('assets/atlas.css', __FILE__), array(), substr(hash_file('sha256', __DIR__ . '/assets/atlas.css'), 0, 12));
    wp_enqueue_script_module('wac-atlas', plugins_url('assets/live-atlas.js', __FILE__), array(), substr(hash_file('sha256', __DIR__ . '/assets/live-atlas.js'), 0, 12));
});
add_filter('pre_get_document_title', function($title) { return wac_is_portfolio() ? 'Andy Malik | Winding Atlas' : $title; });

add_action('admin_menu', function() { add_menu_page('Portfolio Content', 'Portfolio Content', 'manage_options', 'winding-atlas-content', 'wac_admin_page', 'dashicons-admin-site-alt3'); });
function wac_admin_page() {
    if (!current_user_can('manage_options')) { return; }
    ?>
    <link rel="stylesheet" href="<?php echo esc_url(plugins_url('assets/admin.css', __FILE__)); ?>?ver=3.1.3">
    <div class="wrap wac-admin"><h1>Portfolio Content</h1>
    <?php wac_editor_admin(); ?>
    <details class="wac-import"><summary>Import a complete content folder</summary>
    <p>Choose your local <strong>content</strong> folder. Upload the complete folder whenever you change text, images, or downloads. No website rebuild or ZIP is needed.</p>
    <p>The selected folder must contain <code>content.md</code> at its top level. Uploading replaces the previous content snapshot, including removing files no longer in the selected folder.</p>
    <input id="wac-folder" type="file" webkitdirectory multiple aria-label="Choose content folder">
    <button id="wac-upload" class="button button-primary">Upload content folder</button>
    <p id="wac-status" role="status" aria-live="polite"></p><pre id="wac-details" style="white-space:pre-wrap"></pre>
    </details>
    <section class="wac-site-tools"><h2>Portfolio settings</h2><p><a class="button" target="_blank" rel="noopener" href="<?php echo esc_url(add_query_arg('atlas_preview', '1', home_url('/'))); ?>">Preview portfolio</a>
    <button class="button button-primary" id="wac-enable">Show portfolio on homepage</button>
    <button class="button" id="wac-disable">Restore theme homepage</button>
    <button class="button" id="wac-rollback">Restore previous content</button></p>
    <p id="wac-enabled">Homepage: <?php echo get_option('wac_enabled', false) ? 'portfolio enabled' : 'current theme (preview the portfolio first)'; ?></p>
    <p>Content is stored separately from the theme and plugin. Visitors see changes on their next reload. If your host caches the homepage, clear its cache after changing the homepage mode.</p>
    <?php wac_experience_admin(); ?></section>
    </div>
    <script id="wac-admin-config" type="application/json"><?php echo wp_json_encode(array('ajax' => admin_url('admin-ajax.php'), 'nonce' => wp_create_nonce('wac_upload'), 'home' => home_url('/')), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?></script>
    <script type="module" src="<?php echo esc_url(plugins_url('assets/admin.js', __FILE__)); ?>"></script>
    <?php
}
function wac_relative_path($input) {
    if (!is_string($input) || strlen($input) > 1000 || preg_match('/[\\\\\x00-\x1f<>:"|?*]/', $input)) { throw new RuntimeException('Invalid filename.'); }
    if (preg_match('/\.(php[0-9]*|phtml|phar|cgi|pl|asp|aspx|jsp|shtml|html?|js|mjs|css)(\.|\/|$)/i', $input)) { throw new RuntimeException('Executable file names are not allowed.'); }
    $parts = explode('/', $input);
    foreach ($parts as $p) { if ($p === '' || $p[0] === '.' || trim($p) !== $p || preg_match('/[. ]$/', $p)) { throw new RuntimeException('Invalid relative path.'); } }
    $ext = strtolower(pathinfo($input, PATHINFO_EXTENSION));
    if (!in_array($ext, array('md','svg','png','jpg','jpeg','webp','gif','pdf'), true)) { throw new RuntimeException('Unsupported file type: ' . $input); }
    return $input;
}
function wac_validate_file($tmp, $relative) {
    $ext = strtolower(pathinfo($relative, PATHINFO_EXTENSION)); $size = filesize($tmp);
    if ($size > 20 * 1024 * 1024 || ($ext === 'md' && $size > 2 * 1024 * 1024)) { throw new RuntimeException('File is too large: ' . $relative); }
    if ($ext === 'md') { $text = file_get_contents($tmp); if (strpos($text, "\0") !== false || !preg_match('//u', $text)) { throw new RuntimeException('Markdown must be UTF-8 text: ' . $relative); } return; }
    if ($ext === 'pdf') { $h = fopen($tmp, 'rb'); $magic = fread($h, 5); fclose($h); if ($magic !== '%PDF-') { throw new RuntimeException('Invalid PDF: ' . $relative); } return; }
    if ($ext === 'svg') {
        if (!class_exists('DOMDocument')) { throw new RuntimeException('SVG uploads require the PHP XML/DOM extension.'); }
        $text = file_get_contents($tmp);
        if (stripos($text, '<!DOCTYPE') !== false || stripos($text, '<!ENTITY') !== false || strpos(preg_replace('/^\s*<\?xml[^?]*\?>/i', '', $text), '<?') !== false) { throw new RuntimeException('SVG entities and processing instructions are not supported.'); }
        $doc = new DOMDocument(); $old = libxml_use_internal_errors(true); $valid = $doc->loadXML($text, LIBXML_NONET); libxml_clear_errors(); libxml_use_internal_errors($old);
        if (!$valid || !$doc->documentElement || $doc->documentElement->localName !== 'svg') { throw new RuntimeException('Invalid SVG: ' . $relative); }
        $allowed = array('svg','g','defs','path','rect','circle','ellipse','line','polyline','polygon','text','tspan','title','desc','linearGradient','radialGradient','stop','clipPath','mask','pattern');
        foreach ($doc->getElementsByTagName('*') as $node) {
            if (!in_array($node->localName, $allowed, true) || $node->namespaceURI !== 'http://www.w3.org/2000/svg') { throw new RuntimeException('Unsupported SVG element: ' . $relative); }
            foreach ($node->attributes as $a) {
                if (preg_match('/^on/i', $a->name) || in_array(strtolower($a->localName), array('href','src','style'), true) || preg_match('/javascript:|data:|https?:|url\(\s*[\x22\x27]?(?!#)/i', $a->value) && strpos($a->name, 'xmlns') !== 0) { throw new RuntimeException('Unsupported active SVG content: ' . $relative); }
            }
        }
        return;
    }
    $info = getimagesize($tmp); $types = array('png'=>'image/png','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','gif'=>'image/gif','webp'=>'image/webp');
    if (!$info || $info['mime'] !== $types[$ext]) { throw new RuntimeException('Invalid image: ' . $relative); }
}
add_action('wp_ajax_wac_content', function() {
    if (!current_user_can('manage_options')) { wp_send_json_error(array('message'=>'Administrator access required.'), 403); }
    check_ajax_referer('wac_upload', 'nonce');
    try {
        $operation = isset($_POST['operation']) ? sanitize_key($_POST['operation']) : '';
        wac_editor_operation($operation);
        wac_experience_operation($operation);
        if ($operation === 'enable' || $operation === 'disable') { update_option('wac_enabled', $operation === 'enable'); wp_send_json_success(array('enabled'=>$operation === 'enable')); }
        if ($operation === 'rollback') { $prev = get_option('wac_previous'); if (!$prev) { throw new RuntimeException('No previous content snapshot is available.'); } wac_manifest(wac_source($prev)); $now = get_option('wac_revision','bundled'); update_option('wac_revision',$prev); update_option('wac_previous',$now); wp_send_json_success(array('message'=>'Previous content restored. Reload the portfolio.')); }
        $storage = wac_storage();
        if ($operation === 'begin') {
            $id = bin2hex(random_bytes(16)); $dir = $storage['path'] . '/revisions/' . $id;
            if (!wp_mkdir_p($dir)) { throw new RuntimeException('Could not create the content folder.'); }
            set_transient('wac_upload_' . $id, array('user'=>get_current_user_id(), 'files'=>array(), 'bytes'=>0), DAY_IN_SECONDS);
            wp_send_json_success(array('session'=>$id));
        }
        $id = isset($_POST['session']) ? wp_unslash($_POST['session']) : '';
        if (!preg_match('/^[a-f0-9]{32}$/D', $id)) { throw new RuntimeException('Invalid upload session.'); }
        $session = get_transient('wac_upload_' . $id);
        if (!$session || $session['user'] !== get_current_user_id()) { throw new RuntimeException('Upload session expired. Select and upload the folder again.'); }
        $source = wac_source($id);
        if ($operation === 'file') {
            $relative = wac_relative_path(isset($_POST['relative']) ? wp_unslash($_POST['relative']) : '');
            if (isset($session['files'][$relative])) { throw new RuntimeException('Duplicate path: ' . $relative); }
            if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($_FILES['file']['tmp_name'])) { throw new RuntimeException('File upload failed. Check your hosting upload limit.'); }
            $tmp = $_FILES['file']['tmp_name']; $size = filesize($tmp);
            if (count($session['files']) >= 2000 || $session['bytes'] + $size > 100 * 1024 * 1024) { throw new RuntimeException('Folder exceeds 2,000 files or 100 MB.'); }
            wac_validate_file($tmp, $relative);
            $dest = $source['path'] . '/' . $relative;
            if (!wp_mkdir_p(dirname($dest))) { throw new RuntimeException('Could not save ' . $relative); }
            if (strtolower(pathinfo($relative, PATHINFO_EXTENSION)) === 'md') { wac_guarded_write($dest, file_get_contents($tmp)); }
            elseif (!move_uploaded_file($tmp, $dest)) { throw new RuntimeException('Could not save ' . $relative); }
            $session['files'][$relative] = true; $session['bytes'] += $size; set_transient('wac_upload_' . $id, $session, DAY_IN_SECONDS);
            wp_send_json_success(array('count'=>count($session['files'])));
        }
        if ($operation === 'review') { wp_send_json_success(wac_manifest($source, true)); }
        if ($operation === 'publish') {
            $expected = isset($_POST['count']) ? absint($_POST['count']) : 0;
            if (!$expected || $expected !== count($session['files'])) { throw new RuntimeException('Incomplete upload. Your existing content has not changed.'); }
            wac_manifest($source);
            update_option('wac_previous', get_option('wac_revision','bundled')); update_option('wac_revision', $id); delete_transient('wac_upload_' . $id);
            wp_send_json_success(array('message'=>'Content updated. Reload the portfolio to see your changes.'));
        }
        throw new RuntimeException('Unknown operation.');
    } catch (Throwable $e) { wp_send_json_error(array('message'=>$e->getMessage()), 400); }
});
require __DIR__ . '/experience.php';
