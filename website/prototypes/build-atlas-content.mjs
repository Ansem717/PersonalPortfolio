import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url));
const source=path.resolve(here,'../content');
const {Marked}=await import(pathToFileURL(process.env.MARKED_MODULE||'C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/marked/lib/marked.esm.js'));
const titles=JSON.parse(fs.readFileSync(path.join(here,'atlas-content-titles.json'),'utf8'));
const pages=[],assets={},warnings=[];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const idFor=dir=>path.relative(source,dir).replaceAll('\\','/')||'home';
function collect(dir){if(!fs.existsSync(path.join(dir,'content.md')))return;const relative=path.relative(source,dir).replaceAll('\\','/');const raw=fs.readFileSync(path.join(dir,'content.md'),'utf8');const originalTitle=raw.match(/^#\s+(.+)$/m)?.[1]||path.basename(dir);const title=titles[relative]||originalTitle;
 pages.push({id:idFor(dir),folder:path.basename(dir),parent:relative?idFor(path.dirname(dir)):null,title,originalTitle,dir,raw,children:[],sections:[],brief:'',attachments:[]});
 for(const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)))if(entry.isDirectory()&&entry.name!=='Assets')collect(path.join(dir,entry.name));}
collect(source);
const byId=Object.fromEntries(pages.map(p=>[p.id,p]));
for(const p of pages)if(p.parent&&byId[p.parent])byId[p.parent].children.push(p.id);
// Keep the root's authored navigation order, then append actual unreferenced folders.
byId.home.children.sort((a,b)=>['About Me','Video Games','Board Games','Other Projects'].indexOf(a)-['About Me','Video Games','Board Games','Other Projects'].indexOf(b));
function localAsset(p,ref){let decoded;try{decoded=decodeURIComponent(ref);}catch{return null;}const candidates=[path.resolve(p.dir,decoded),path.resolve(p.dir,'Assets',decoded)];const found=candidates.find(f=>f.startsWith(source+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile());if(!found)return null;const ext=path.extname(found).toLowerCase();const mime={'.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.pdf':'application/pdf'}[ext];if(!mime)return null;const bytes=fs.readFileSync(found),key=createHash('sha256').update(bytes).digest('hex').slice(0,16);if(!assets[key])assets[key]={mime,gzip:gzipSync(bytes).toString('base64'),name:path.basename(found)};return {key,mime,name:path.basename(found)};}
function parserFor(p,refs){const md=new Marked({gfm:true,breaks:false});md.use({renderer:{html(token){return escape(token.text);},image(token){const asset=localAsset(p,token.href);if(!asset){warnings.push({page:p.id,type:'missing-image',target:token.href});return '';}return `<img data-asset="${asset.key}" alt="${escape(token.text)}">`;},link(token){const href=token.href;if(/^https?:\/\//i.test(href)||/^mailto:/i.test(href))return `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${this.parser.parseInline(token.tokens)}</a>`;const asset=localAsset(p,href);if(asset)return `<a data-download="${asset.key}" download="${escape(asset.name)}">${this.parser.parseInline(token.tokens)}</a>`;return this.parser.parseInline(token.tokens);}},extensions:[{name:'wikilink',level:'inline',start(src){return src.indexOf('[[');},tokenizer(src){const match=/^\[\[([^\]\n]+)\]\]/.exec(src);if(match)return {type:'wikilink',raw:match[0],target:match[1]};},renderer(token){const target=token.target;const children=p.children.map(id=>byId[id]);let child=children.find(c=>c.folder===target);if(!child){const old=children.filter(c=>c.originalTitle===target);if(old.length===1){child=old[0];warnings.push({page:p.id,type:'legacy-child-alias',target,resolved:child.id});}}if(child){refs.push(child.id);return `<span data-child="${escape(child.id)}"></span>`;}const asset=localAsset(p,target);if(asset?.mime.startsWith('image/')){warnings.push({page:p.id,type:'legacy-image-syntax',target});return `<img data-asset="${asset.key}" alt="${escape(p.title)} — placeholder artwork">`;}warnings.push({page:p.id,type:'unresolved-placeholder-link',target});return '';}}]});return md;}
for(const p of pages){const briefPath=path.join(p.dir,'brief.md');if(fs.existsSync(briefPath))p.brief=parserFor(p,[]).parse(fs.readFileSync(briefPath,'utf8'));else warnings.push({page:p.id,type:'missing-brief'});
 let previewRaw=p.raw;
 const obsoleteInstructions=[/Scroll up to walk into the tree\. Every branch below is a place you can go\./g,/Pick a direction\. Hover the arrow at the edge and scroll, or just click it\./g,/Scroll up through the shelf —\s*a branch opens beside each project as you pass it\./g,/These sit close together on the\s*trunk — their branches fan out across the edge as a cluster\./g];
 for(const rule of obsoleteInstructions)previewRaw=previewRaw.replace(rule,'');
 if(previewRaw!==p.raw)warnings.push({page:p.id,type:'obsolete-design-instructions-hidden-in-preview'});
 const md=parserFor(p,[]);const tokens=md.lexer(previewRaw);let section={title:p.title,tokens:[],refs:[]};let removedTitle=false;
 for(const token of tokens){if(token.type==='heading'&&token.depth===1&&!removedTitle){removedTitle=true;continue;}if(token.type==='heading'&&token.depth===2){p.sections.push(section);section={title:token.text,tokens:[],refs:[]};}else section.tokens.push(token);}p.sections.push(section);
 p.sections=p.sections.map((s,i)=>{const renderer=parserFor(p,s.refs);const html=renderer.parse(s.tokens.map(t=>t.raw).join(''));return {title:s.title,html,refs:[...new Set(s.refs)],index:i};});
 const assetDir=path.join(p.dir,'Assets');if(fs.existsSync(assetDir))for(const name of fs.readdirSync(assetDir))if(name.toLowerCase().endsWith('.pdf')){const a=localAsset(p,'Assets/'+name);p.attachments.push({key:a.key,name,label:name.replace(/^1Page_AndyMalik_/,'').replace(/_Summer2026\.pdf$/,'').replace('GameplaySystems','Gameplay systems').replace('FullStack','Full stack').replace('GameDesign','Game design')});}
}
// Authoring instructions in the old placeholder prose are displayed as content, never used as behavior.
const payload={pages:pages.map(({dir,raw,...p})=>p),assets};
const template=fs.readFileSync(path.join(here,'atlas-content.template.html'),'utf8');
const fragment=template.replace('@@ATLAS_DATA@@',JSON.stringify(payload).replaceAll('<','\\u003c'));
if(Buffer.byteLength(fragment)>1_000_000)throw new Error('Inline prototype exceeds 1 MB');
fs.writeFileSync(path.join(here,'atlas-content.fragment.html'),fragment);
fs.writeFileSync(path.join(here,'atlas-content.html'),'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Winding Atlas — full content study</title><style>body{margin:0;background:#2e231c;padding:16px}#full-atlas{max-width:1200px;margin:auto}button,a{cursor:pointer}</style></head><body>\n'+fragment+'\n</body></html>');
const report={pages:pages.length,contentStops:pages.reduce((n,p)=>n+p.sections.length,0),uniqueAssets:Object.keys(assets).length,images:Object.values(assets).filter(a=>a.mime.startsWith('image/')).length,pdfs:Object.values(assets).filter(a=>a.mime==='application/pdf').length,bytes:Buffer.byteLength(fragment),titleOverrides:pages.filter(p=>p.title!==p.originalTitle).map(p=>({page:p.id,source:p.originalTitle,preview:p.title})),warnings};
fs.writeFileSync(path.join(here,'atlas-content-build-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,warnings:report.warnings.length,titleOverrides:report.titleOverrides.length},null,2));
