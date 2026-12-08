import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url)), website=path.resolve(here,'..'), root=path.resolve(website,'..');
const dep=async name=>process.env.ATLAS_NODE_MODULES ? import(pathToFileURL(path.join(process.env.ATLAS_NODE_MODULES,name,name==='marked'?'lib/marked.esm.js':'lib/index.js'))) : import(name);
await dep('marked');
if(!process.env.MARKED_MODULE) process.env.MARKED_MODULE=process.env.ATLAS_NODE_MODULES ? path.join(process.env.ATLAS_NODE_MODULES,'marked/lib/marked.esm.js') : path.join(here,'node_modules/marked/lib/marked.esm.js');
const {default:JSZip}=await dep('jszip');
const {buildProcedural}=await import('../prototypes/build-atlas-procedural.mjs');
const out=path.join(website,'release'), theme=path.join(out,'winding-atlas'), staticDir=path.join(out,'static');
fs.mkdirSync(path.join(theme,'assets'),{recursive:true});fs.mkdirSync(staticDir,{recursive:true});
const write=(file,content)=>fs.writeFileSync(file,content);
const result=await buildProcedural({output:path.join(staticDir,'index.html')});
if(result.warnings.length) throw new Error('Publishing warnings: '+JSON.stringify(result.warnings));
let html=fs.readFileSync(path.join(staticDir,'index.html'),'utf8');
html=html.replace('<title>Winding Atlas | procedural prototype</title>','<title>Andy Malik | Winding Atlas</title>');write(path.join(staticDir,'index.html'),html);
const css=html.match(/<style>([\s\S]*?)<\/style>/)[1], data=html.match(/<script id="atlas-data" type="application\/json">([\s\S]*?)<\/script>/)[1], js=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1], markup=html.match(/<body>([\s\S]*?)<script id="atlas-data"/)[1];
write(path.join(theme,'assets/atlas.css'),css+'\nbody.admin-bar #atlas{height:calc(100dvh - 32px)}@media(max-width:782px){body.admin-bar #atlas{height:calc(100dvh - 46px)}}');
write(path.join(theme,'assets/atlas.js'),js);write(path.join(theme,'assets/atlas-data.json'),data);
write(path.join(theme,'style.css'),`/*
Theme Name: Winding Atlas
Description: Andy Malik's interactive portfolio. Content is compiled from the source project.
Version: 1.0.0
Requires at least: 6.5
Requires PHP: 7.4
Author: Andy Malik
License: GPL-3.0-or-later
Text Domain: winding-atlas
*/
body{margin:0;background:#30251d;color:#f2e5ce;font:18px/1.7 Georgia,serif}a{color:#eac792}.wp-content-shell{max-width:900px;margin:40px auto;padding:24px}.wp-content-shell img{max-width:100%;height:auto}
`);
write(path.join(theme,'functions.php'),`<?php
defined('ABSPATH') || exit;
add_action('after_setup_theme', function () { add_theme_support('title-tag'); add_theme_support('post-thumbnails'); });
add_action('wp_enqueue_scripts', function () {
    $base = get_template_directory_uri();
    if (is_front_page()) {
        wp_enqueue_style('winding-atlas', $base . '/assets/atlas.css', array(), (string) filemtime(get_template_directory() . '/assets/atlas.css'));
        wp_enqueue_script_module('winding-atlas', $base . '/assets/atlas.js', array(), (string) filemtime(get_template_directory() . '/assets/atlas.js'));
    } else {
        wp_enqueue_style('winding-atlas-pages', get_stylesheet_uri(), array(), (string) filemtime(get_template_directory() . '/style.css'));
    }
});
`);
write(path.join(theme,'header.php'),`<?php defined('ABSPATH') || exit; ?>
<!doctype html><html <?php language_attributes(); ?>><head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><?php wp_head(); ?></head><body <?php body_class(); ?>><?php wp_body_open(); ?>
`);
write(path.join(theme,'footer.php'),`<?php defined('ABSPATH') || exit; wp_footer(); ?></body></html>\n`);
write(path.join(theme,'front-page.php'),`<?php defined('ABSPATH') || exit; get_header(); ?>
${markup}
<script id="atlas-data" type="application/json"><?php
// Build JSON escapes every '<', so authored text cannot close this script element.
readfile(get_template_directory() . '/assets/atlas-data.json');
?></script>
<noscript><p>This interactive portfolio requires JavaScript. Please enable it and reload.</p></noscript>
<?php get_footer(); ?>
`);
const fallback=`<?php defined('ABSPATH') || exit; get_header(); ?>
<main class="wp-content-shell"><nav><a href="<?php echo esc_url(home_url('/')); ?>">Andy Malik | Portfolio</a></nav>
<?php if (have_posts()) : while (have_posts()) : the_post(); ?>
<article><h1><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h1><?php the_content(); wp_link_pages(); ?></article>
<?php endwhile; the_posts_navigation(); else : ?><h1>Nothing found</h1><?php endif; ?>
</main><?php get_footer(); ?>
`;
write(path.join(theme,'index.php'),fallback);write(path.join(theme,'page.php'),fallback);
fs.copyFileSync(path.join(root,'LICENSE'),path.join(theme,'LICENSE'));
const list=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(path.join(dir,e.name)):[path.join(dir,e.name)]).sort();
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const zip=async(dir,name,prefix='')=>{const z=new JSZip();for(const f of list(dir))z.file(prefix+path.relative(dir,f).replaceAll('\\','/'),fs.readFileSync(f),{date:new Date('2026-10-01T00:00:00Z')});write(path.join(out,name),await z.generateAsync({type:'nodebuffer',compression:'DEFLATE'}));};
await zip(theme,'winding-atlas-theme.zip','winding-atlas/');await zip(staticDir,'winding-atlas-static.zip');
const revision=execFileSync('git',['-c','safe.directory='+root.replaceAll('\\','/'),'rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const sources=[...list(path.join(website,'content')),...['atlas-content-loader.mjs','build-atlas-procedural.mjs','atlas-procedural.template.html','atlas-procedural.css','atlas-procedural.js','atlas-procedural-layout.mjs'].map(n=>path.join(website,'prototypes',n)),...['build-release.mjs','check-release.mjs','package.json','package-lock.json'].map(n=>path.join(here,n)).filter(f=>fs.existsSync(f))];
write(path.join(out,'release-manifest.json'),JSON.stringify({revision,sourceIncludesWorkingTreeChanges:true,build:{pages:result.pages,stops:result.stops,routes:result.routes,warnings:result.warnings},sources:sources.map(f=>({path:path.relative(root,f).replaceAll('\\','/'),sha256:digest(f)})),runtime:list(theme).map(f=>({path:path.relative(out,f).replaceAll('\\','/'),bytes:fs.statSync(f).size,sha256:digest(f)})),archives:['winding-atlas-theme.zip','winding-atlas-static.zip'].map(n=>({path:n,bytes:fs.statSync(path.join(out,n)).size,sha256:digest(path.join(out,n))}))},null,2));
console.log(JSON.stringify({output:out,pages:result.pages,stops:result.stops,routes:result.routes,warnings:result.warnings}));

