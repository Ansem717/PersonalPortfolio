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

// Preserve the preferred prototype verbatim; derive a sibling with the same world engine.
let fragment=fs.readFileSync(path.join(here,'atlas-camera.fragment.html'),'utf8');
const replace=(before,after)=>{if(!fragment.includes(before))throw new Error('Baseline changed: '+before.slice(0,80));fragment=fragment.replace(before,after);};
replace(' const regions={', ' const data='+JSON.stringify(payload).replaceAll('<','\\u003c')+';\n const pagesById=Object.fromEntries(data.pages.map(p=>[p.id,p]));\n const regions={');
const start=fragment.indexOf(' const regions={'),end=fragment.indexOf(' const regionIds=',start);
fragment=fragment.slice(0,start)+fs.readFileSync(path.join(here,'atlas-water-runtime.js'),'utf8')+'\n'+fragment.slice(end);
replace("let current='video',focus=null,overview=false,visited=new Set(['video']);", "let current='home',focus=null,overview=false,visited=new Set(['home']);");
replace('duration:2400','duration:3600');
replace("function normalZoom(){return Math.min((W-35)/1040,(H-110)/730);}","function normalZoom(){return W<=650?Math.min(W/1600,H*.25/850):Math.min(W*.56/1150,H/1100,.64);}\n function framed(x,y){const z=normalZoom();return {x:x+(W<=650?0:W*.22/z),y:y+(H*.52-H*(W<=650?.22:.49))/z,z};}\n function stopCamera(id,i){const r=regions[id],s=r.sites[i];return framed(r.x+s[1],r.y+s[2]);}");
replace("return {x:r.x,y:r.y,z:normalZoom()};","return framed(r.x,r.y);");
replace("return {x:r.x+s[1],y:r.y+s[2],z:normalZoom()*1.6};","return stopCamera(current,i);");
replace("function mapCamera(){return {x:-100,y:-580,z:Math.min((W-100)/5300,(H-90)/5700)};}","function mapCamera(){const xs=regionIds.map(id=>regions[id].x),ys=regionIds.map(id=>regions[id].y);const minX=Math.min(...xs)-800,maxX=Math.max(...xs)+800,minY=Math.min(...ys)-650,maxY=Math.max(...ys)+650;return {x:(minX+maxX)/2,y:(minY+maxY)/2,z:Math.min((W-(W<=650?60:160))/(maxX-minX),(H-150)/(maxY-minY))};}");
replace('terrain.sort((a,b)=>a.y-b.y);',`// Reserve actual open water beside every reading stop, including the long-copy area.
 const waterStops=regionIds.flatMap(id=>{const r=regions[id];return [{x:r.x,y:r.y},...r.sites.filter(s=>!s[5]).map(s=>({x:r.x+s[1],y:r.y+s[2]}))];});
 for(let i=terrain.length-1;i>=0;i--){const t=terrain[i];if(waterStops.some(p=>t.x+t.rx>p.x+610&&t.x-t.rx<p.x+1500&&t.y+t.ry>p.y-500&&t.y-t.ry<p.y+1800))terrain.splice(i,1);}
 terrain.sort((a,b)=>a.y-b.y);`);
replace('positionMarkers();','positionMarkers();positionReading();');
replace("if(trip)drawRoute(trip.route,'#efc886',2);","const back=incoming();if(back)drawRoute(back.route,'#edc38b',2.5);\n  if(trip)drawRoute(trip.route,'#efc886',2);");
replace("'SEVEN DIFFERENT LANDSCAPES'","'THE COMPLETE CONTENT ARCHIPELAGO'");
replace("+' / 07'","+' / '+regionIds.length");
replace("const list=entries();",`const list=entries();const back=incoming();if(back){const at=sample(back.route,Math.max(0,1-330/back.route.length));list.push({label:'↑ '+back.label,key:'return',kind:'return',n:'↶',x:at.x,y:at.y});}`);
replace("${e.kind==='region'?' ↗':''}</em>","${e.kind==='region'?' ↗':''}</em>");
replace("status.textContent=overview?'Choose a landscape to follow its route.':focus===null?r.note:r.sites[focus][0]+' — a sample content stop. Back returns to the full area.';","status.textContent=overview?'All '+regionIds.length+' real pages. Choose a formation or use Go directly.':focus===null?r.note:r.sites[focus][0]+' — a heading within '+r.title+'. The bright incoming route leads back.';\n  updateReading();directory.querySelector('select').value=current;");
replace("duration:options.duration*(route.length<650?.62:1)","duration:Math.max(4500,Math.min(22000,route.length*2.2))");
replace("camera.x=p.x;camera.y=p.y;","const first=trip.route.points[0],last=trip.route.points[trip.route.points.length-1];camera.x=p.x+mix(trip.start.x-first.x,trip.end.x-last.x,u);camera.y=p.y+mix(trip.start.y-first.y,trip.end.y-last.y,u);");
replace("if(b.dataset.key!==undefined){", "if(b.dataset.key==='return'){reverseArrival();return;}if(b.dataset.key!==undefined){");
replace("if(b.dataset.action==='back')returnArea();","if(b.dataset.action==='back'){reverseArrival();}");
replace("else returnArea();","else reverseArrival();");
replace("if(id===current){returnArea();return;}","if(id===current){if(overview)returnArea();return;}");
replace('H=viewport.clientHeight||560','H=viewport.clientHeight||560');
replace('function begin(points,end,label,done,edges=[]){','function begin(points,end,label,done,edges=[]){');
replace('overview=true;focus=null;','mapFocus=focus;overview=true;');
replace("if(overview){overview=false;const points=spline([{x:camera.x,y:camera.y},{x:regions[current].x,y:regions[current].y}]);begin(points,areaCamera(current),regions[current].title,()=>{focus=null;});return;}","if(overview){overview=false;focus=mapFocus;const target=focus===null?areaCamera(current):focusCamera(focus);const points=spline([{x:camera.x,y:camera.y},{x:target.x,y:target.y}]);begin(points,target,regions[current].title,()=>{});return;}");
// The overview changes framing, never the persistent geographic path itself.
replace("if(overview)points=spline([{x:camera.x,y:camera.y},{x:regions[current].x,y:regions[current].y}]).concat(points.slice(1));",'');
fragment=fragment.replaceAll("String(e.n).padStart(2,'0')","e.kind==='return'?'':String(e.n).padStart(2,'0')");
// Full-screen chrome and constant-zoom path travel.
replace("*(1-.18*Math.sin(Math.PI*t))", "");
fragment=fragment.replace(/<header class="ac-header">[\s\S]*?<\/header>\s*<nav class="ac-breadcrumb"[^>]*><\/nav>/, `<header class="ac-header">
 <div class="ac-identity"><strong>Andy Malik</strong><h1 class="ac-page-title">Home</h1></div>
 <div class="ac-controls"><button type="button" data-action="back">↑ Parent</button><button type="button" data-region="About Me">About Me / Résumés</button><button type="button" data-action="map">View Whole Atlas</button><label class="ac-motion"><input type="checkbox" data-action="motion" checked> Camera Motion</label></div>
 <nav class="ac-breadcrumb" aria-label="Ancestor navigation"></nav>
 <div class="ac-jumps"></div>
 </header>`);
fragment=fragment.replace(/<footer class="ac-footer">[\s\S]*?<\/footer>/,'');
replace("disabled=!trip&&!overview&&focus===null&&!r.parent", "disabled=!!trip||!r.parent");
replace("overview?'Return to area':'Whole atlas'", "overview?'Return to area':'View Whole Atlas'");
replace("overview?'The whole atlas':r.title", "overview?'The whole atlas':current==='home'?'Home':r.title");
replace("function lookAt(i){if(trip)finish();", "function lookAt(i){if(trip)finish();if(i===focus)return;");
// An arrival stop is navigable independently of the parent-page action.
replace("if(b.dataset.region){", "if(b.dataset.action==='arrival'){goArrival();return;}if(b.dataset.region){");
replace(" restore(window.openai?.widgetState);",fs.readFileSync(path.join(here,'atlas-water-content.js'),'utf8')+"\n restore(window.openai?.widgetState);");
replace('Terrain study / not to scale','Continuous archipelago / placeholder copy');
replace('</style>','</style>\n<style>'+fs.readFileSync(path.join(here,'atlas-water.css'),'utf8')+'</style>');
fs.writeFileSync(path.join(here,'atlas-water.fragment.html'),fragment);
fs.writeFileSync(path.join(here,'atlas-water.html'),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Winding Atlas — words in the water</title></head><body>'+fragment+'</body></html>');
const report={pages:pages.length,stops:pages.reduce((n,p)=>n+p.sections.length,0),warnings,titleOverrides:titles};
fs.writeFileSync(path.join(here,'atlas-water-build-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({pages:report.pages,stops:report.stops,warnings:warnings.length}));

