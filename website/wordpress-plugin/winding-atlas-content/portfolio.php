<?php defined('ABSPATH') || exit; ?><!doctype html><html <?php language_attributes(); ?>><head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><?php wp_head(); ?></head><body <?php body_class(); ?>><?php wp_body_open(); ?>
<div id="wac-loading" role="status">Loading portfolio…</div>

<main id="atlas">
 <header>
  <div class="identity"><strong>Andy Malik</strong><h1 class="breadcrumbs" aria-label="Page path"></h1></div>
  <button id="mobile-menu" class="mobile-only" aria-expanded="false" aria-controls="mobile-navigation-shell">Menu</button>
  <div id="mobile-navigation-shell">
  <div class="actions" id="mobile-navigation"><button id="back" disabled>◀ Back</button><button data-page="About Me" id="about">About Me</button><button data-page="Contact Me" id="contact">Contact Me</button><button id="overview">View Whole Atlas</button><div class="jump"><button id="jump-toggle" aria-expanded="false" aria-controls="jump-panel" aria-label="Fast Travel"></button><nav id="jump-panel" aria-label="Fast Travel" inert aria-hidden="true"></nav></div>
   <div class="settings"><button id="settings-toggle" aria-expanded="false" aria-controls="settings-panel">Settings</button><div id="settings-panel" inert aria-hidden="true"><label><input type="checkbox" id="motion" checked> Camera Motion</label><label for="speed">Travel speed <output>1×</output></label><input id="speed" type="range" min="0.5" max="2" step="0.1" value="1"><small>Slower ← → Faster</small></div></div>
  </div>
  </div>
 </header>
 <p id="route-error" role="alert" hidden>This destination is unavailable. Showing the containing page; choose another destination.</p>
 <section class="world" aria-label="Interactive atlas"><canvas aria-label="Geographic page islands and labeled routes"></canvas><div class="markers"></div><div class="readings"></div><button id="skip" hidden title="Skip travel: arrive now" aria-label="Skip travel: arrive now"><span aria-hidden="true">&gt;&gt;|</span> Skip</button></section>
 <div id="mobile-reading" class="mobile-only"><button id="read-more">Scroll to read ↓</button></div>
 <button id="back-to-map" class="mobile-only" hidden>↑ Back to map</button>
 <p class="status" aria-live="polite"></p>
</main>

<script id="atlas-data" type="application/json">{}</script>
<script id="wac-config" type="application/json"><?php echo wp_json_encode(array('endpoint'=>rest_url('winding-atlas/v1/content'),'contactEndpoint'=>rest_url('winding-atlas/v1/contact'),'tokenEndpoint'=>rest_url('winding-atlas/v1/contact-token'),'authorPreview'=>isset($_GET['atlas_preview']) && current_user_can('manage_options'),'restNonce'=>current_user_can('manage_options')?wp_create_nonce('wp_rest'):''), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?></script>
<noscript><p>Enable JavaScript to use this interactive portfolio.</p></noscript>
<?php wp_footer(); ?></body></html>