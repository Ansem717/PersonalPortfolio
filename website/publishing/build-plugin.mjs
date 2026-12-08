import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url)),website=path.resolve(here,'..'),plugin=path.join(website,'wordpress-plugin/winding-atlas-content'),out=path.join(website,'release');
const modules=process.env.ATLAS_NODE_MODULES||path.join(here,'node_modules');
const {default:JSZip}=await import(pathToFileURL(path.join(modules,'jszip/lib/index.js')));
const read=name=>fs.readFileSync(path.join(website,'prototypes',name),'utf8').replaceAll('\r\n','\n');
let compiler=read('atlas-content-loader.mjs');
compiler=compiler.slice(compiler.indexOf('export function atlasHref'));
compiler=compiler.replace('export async function loadAtlasContent(source, options={}){\n source=path.resolve(source);',`export async function compileContent(manifest){
 const options={includeDrafts:true};
 const source='/content', records=new Map(manifest.files.map(f=>[source+'/'+f.path,f])), directories=new Set([source]);
 for(const filename of records.keys()){let dir=filename.slice(0,filename.lastIndexOf('/'));while(dir&&dir!=='/'){directories.add(dir);dir=dir.slice(0,dir.lastIndexOf('/'));}}
 const normalize=input=>{const parts=[];for(const part of input.split('/')){if(!part||part==='.')continue;if(part==='..')parts.pop();else parts.push(part);}return '/'+parts.join('/');};
 const path={sep:'/',resolve(...parts){let value='';for(const part of parts)value=part.startsWith('/')?part:value+'/'+part;return normalize(value);},join(...parts){return normalize(parts.join('/'));},relative(base,file){if(file===base)return '';return file.startsWith(base+'/')?file.slice(base.length+1):'../'+file.slice(1);},isAbsolute:p=>p.startsWith('/'),basename:p=>p.slice(p.lastIndexOf('/')+1),dirname:p=>p.slice(0,p.lastIndexOf('/'))||'/',extname:p=>p.includes('.')?p.slice(p.lastIndexOf('.')):''};
 const fs={headingAnchors:p=>records.get(p)?.headingAnchors,existsSync:p=>records.has(p)||directories.has(p),readFileSync(p){if(!records.has(p))throw new Error('Missing source: '+p);return records.get(p).text;},statSync:p=>({isFile:()=>records.has(p)}),readdirSync(dir){const children=new Map();for(const candidate of [...directories,...records.keys()]){if(!candidate.startsWith(dir+'/'))continue;const tail=candidate.slice(dir.length+1);if(tail&&!tail.includes('/'))children.set(tail,{name:tail,isDirectory:()=>directories.has(candidate)});}return [...children.values()];}};`);
compiler=compiler.replace(/ const \{Marked\}=await import\([^\n]+\);\n/,'');
compiler=compiler.replace("const bytes=fs.readFileSync(found),key=createHash('sha256').update(bytes).digest('hex').slice(0,16);", "const key=path.relative(source,found),url=records.get(found).url;if(!url)return null;");
compiler=compiler.replace("if(!assets[key])assets[key]={mime,gzip:gzipSync(bytes).toString('base64'),name:path.basename(found)};", "if(!assets[key])assets[key]={mime,url,name:path.basename(found)};");
if(/createHash|gzipSync|process\.env|loadAtlasContent/.test(compiler))throw new Error('Browser compiler transformation did not complete.');
fs.writeFileSync(path.join(plugin,'assets/content-compiler.js'),"import {Marked} from './marked.js';\n"+compiler);
fs.copyFileSync(path.join(modules,'marked/lib/marked.esm.js'),path.join(plugin,'assets/marked.js'));
fs.copyFileSync(path.join(modules,'marked/LICENSE.md'),path.join(plugin,'MARKED-LICENSE.md'));
const layout=read('atlas-procedural-layout.mjs').replaceAll('export function','function');
let runtime=read('atlas-procedural.js').replace("const data=JSON.parse(document.querySelector('#atlas-data').textContent);",'');
runtime=runtime.replace("for(const [key,a]of Object.entries(data.assets)){const bytes=", "for(const [key,a]of Object.entries(data.assets)){if(a.url){assets[key]=a.url;continue;}const bytes=");
const bootstrap=`import {compileContent} from './content-compiler.js';
const config=JSON.parse(document.querySelector('#wac-config').textContent);
let data;
try{
 const endpoint=new URL(config.endpoint);endpoint.searchParams.set('_atlas_refresh',Date.now().toString());if(config.authorPreview)endpoint.searchParams.set('atlas_drafts','1');
 const response=await fetch(endpoint,{cache:'no-store',credentials:'same-origin',headers:config.authorPreview?{'X-WP-Nonce':config.restNonce}:{}});if(!response.ok)throw new Error('Could not load portfolio content ('+response.status+').');
 const compiled=await compileContent(await response.json());data=compiled.data;data.layout=layoutAtlas(data.pages);
 if(compiled.warnings.length)console.warn('Portfolio content references',compiled.warnings);
 document.querySelector('#atlas-data').textContent=JSON.stringify(data);document.querySelector('#wac-loading').remove();if(config.authorPreview){const banner=document.createElement('p');banner.className='author-preview';banner.textContent='Administrator preview: includes Draft sections. Public visitors see only Published sections.';document.querySelector('#atlas').prepend(banner);}
}catch(error){const notice=document.querySelector('#wac-loading');notice.textContent='Portfolio content could not be loaded. Please try reloading.';notice.setAttribute('role','alert');console.error(error);throw error;}
`;
fs.writeFileSync(path.join(plugin,'assets/live-atlas.js'),bootstrap+'\n'+layout+'\n'+runtime);
fs.writeFileSync(path.join(plugin,'assets/atlas.css'),read('atlas-procedural.css')+'\nbody.admin-bar #atlas{height:calc(100dvh - 32px)}@media(max-width:782px){body.admin-bar #atlas{height:calc(100dvh - 46px)}}#wac-loading{position:fixed;z-index:999;inset:0;display:grid;place-items:center;background:#30251d;color:#f2e5ce;padding:24px;text-align:center}');
const markup=read('atlas-procedural.template.html').match(/<body>([\s\S]*?)<script id="atlas-data"/)[1];
fs.writeFileSync(path.join(plugin,'portfolio.php'),`<?php defined('ABSPATH') || exit; ?><!doctype html><html <?php language_attributes(); ?>><head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><?php wp_head(); ?></head><body <?php body_class(); ?>><?php wp_body_open(); ?>
<div id="wac-loading" role="status">Loading portfolio…</div>
${markup}
<script id="atlas-data" type="application/json">{}</script>
<script id="wac-config" type="application/json"><?php echo wp_json_encode(array('endpoint'=>rest_url('winding-atlas/v1/content'),'contactEndpoint'=>rest_url('winding-atlas/v1/contact'),'tokenEndpoint'=>rest_url('winding-atlas/v1/contact-token'),'authorPreview'=>isset($_GET['atlas_preview']) && current_user_can('manage_options'),'restNonce'=>current_user_can('manage_options')?wp_create_nonce('wp_rest'):''), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?></script>
<noscript><p>Enable JavaScript to use this interactive portfolio.</p></noscript>
<?php wp_footer(); ?></body></html>`);
const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]).sort();
// Replace only the generated bundled snapshot, so removed content cannot linger in releases.
fs.rmSync(path.join(plugin,'initial-content'),{recursive:true,force:true});
for(const f of files(path.join(website,'content'))){if(path.basename(f).startsWith('.'))continue;const dest=path.join(plugin,'initial-content',path.relative(path.join(website,'content'),f));fs.mkdirSync(path.dirname(dest),{recursive:true});if(f.endsWith('.md'))fs.writeFileSync(dest+'.php','<?php exit; ?>\n'+fs.readFileSync(f).toString('base64'));else fs.copyFileSync(f,dest);}
fs.copyFileSync(path.resolve(website,'../LICENSE'),path.join(plugin,'LICENSE'));
fs.mkdirSync(out,{recursive:true});const zip=new JSZip();for(const f of files(plugin))zip.file('winding-atlas-content/'+path.relative(plugin,f).replaceAll('\\','/'),fs.readFileSync(f),{date:new Date('2026-10-01T00:00:00Z')});const bytes=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'});fs.writeFileSync(path.join(out,'winding-atlas-content-plugin.zip'),bytes);
fs.writeFileSync(path.join(out,'plugin-manifest.json'),JSON.stringify({version:'3.1.3',architecture:'live uploaded Markdown; protected sources; server-side section visibility and contact mail',archiveBytes:bytes.length,archiveSha256:createHash('sha256').update(bytes).digest('hex'),files:files(plugin).map(f=>({path:path.relative(plugin,f).replaceAll('\\','/'),sha256:createHash('sha256').update(fs.readFileSync(f)).digest('hex')}))},null,2));
console.log('Built '+path.join(out,'winding-atlas-content-plugin.zip')+' ('+bytes.length+' bytes)');
