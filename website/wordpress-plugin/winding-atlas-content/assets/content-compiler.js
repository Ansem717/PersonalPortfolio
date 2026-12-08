import {Marked} from './marked.js';
export function atlasHref(id, anchor='') {
 return '#/'+(id==='home'?'':id.split('/').map(encodeURIComponent).join('/'))+(anchor?'?section='+encodeURIComponent(anchor):'');
}
export async function compileContent(manifest){
 const options={includeDrafts:true};
 const source='/content', records=new Map(manifest.files.map(f=>[source+'/'+f.path,f])), directories=new Set([source]);
 for(const filename of records.keys()){let dir=filename.slice(0,filename.lastIndexOf('/'));while(dir&&dir!=='/'){directories.add(dir);dir=dir.slice(0,dir.lastIndexOf('/'));}}
 const normalize=input=>{const parts=[];for(const part of input.split('/')){if(!part||part==='.')continue;if(part==='..')parts.pop();else parts.push(part);}return '/'+parts.join('/');};
 const path={sep:'/',resolve(...parts){let value='';for(const part of parts)value=part.startsWith('/')?part:value+'/'+part;return normalize(value);},join(...parts){return normalize(parts.join('/'));},relative(base,file){if(file===base)return '';return file.startsWith(base+'/')?file.slice(base.length+1):'../'+file.slice(1);},isAbsolute:p=>p.startsWith('/'),basename:p=>p.slice(p.lastIndexOf('/')+1),dirname:p=>p.slice(0,p.lastIndexOf('/'))||'/',extname:p=>p.includes('.')?p.slice(p.lastIndexOf('.')):''};
 const fs={headingAnchors:p=>records.get(p)?.headingAnchors,existsSync:p=>records.has(p)||directories.has(p),readFileSync(p){if(!records.has(p))throw new Error('Missing source: '+p);return records.get(p).text;},statSync:p=>({isFile:()=>records.has(p)}),readdirSync(dir){const children=new Map();for(const candidate of [...directories,...records.keys()]){if(!candidate.startsWith(dir+'/'))continue;const tail=candidate.slice(dir.length+1);if(tail&&!tail.includes('/'))children.set(tail,{name:tail,isDirectory:()=>directories.has(candidate)});}return [...children.values()];}};
 const pages=[],assets={},warnings=[];
 const wiki={name:'wikilink',level:'inline',start(src){return src.indexOf('[[');},tokenizer(src){const match=/^\[\[([^\]\n]+)\]\]/.exec(src);if(match)return {type:'wikilink',raw:match[0],target:match[1]};}};
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const inside=f=>{const rel=path.relative(source,f);return !rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel);};
 const idFor=dir=>path.relative(source,dir).replaceAll('\\','/')||'home';
 function collect(dir,parent=null){
  if(fs.existsSync(path.join(dir,'content.md'))){
   const raw=fs.readFileSync(path.join(dir,'content.md'),'utf8'),tokens=new Marked({gfm:true}, {extensions:[wiki]}).lexer(raw);
   const title=tokens.find(t=>t.type==='heading'&&t.depth===1)?.text||path.basename(dir);
   const id=idFor(dir);if(pages.some(p=>p.id===id))throw new Error('Reserved or duplicate page identity: '+id);
   pages.push({id,folder:path.basename(dir),parent,title,dir,raw,tokens,headingAnchors:fs.headingAnchors?.(path.join(dir,'content.md')),children:[],sections:[],anchors:{},brief:'',attachments:[]});parent=id;
  }
  for(const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)))if(entry.isDirectory()&&entry.name!=='Assets')collect(path.join(dir,entry.name),parent);
 }
 collect(source);
 const byId=Object.fromEntries(pages.map(p=>[p.id,p]));if(!byId.home)throw new Error('The content root needs a content.md Home page.');
 for(const p of pages)if(p.parent)byId[p.parent].children.push(p.id);
 // Discover all section and heading addresses before resolving any links.
 for(const p of pages){
  let section={title:p.title,tokens:[],refs:[],anchor:''},removedTitle=false,offset=0,headingIndex=0,viewport=null;
  const used=new Set();
  for(const token of p.tokens){
   token.sourceLine=p.raw.slice(0,offset).split('\n').length;offset+=token.raw.length;
   const condition=token.type==='html'&&/^<!--\s*atlas:(desktop|mobile|end)\s*-->$/.exec(token.text.trim());
   if(condition){
    if(condition[1]==='end'){if(!viewport)throw new Error('Responsive block end without a start in '+p.id);viewport=null;}
    else{if(viewport)throw new Error('Nested responsive block in '+p.id);viewport=condition[1];p.responsive=true;}
    continue;
   }
   if(viewport){if(token.type==='heading'&&token.depth<=2)throw new Error('Keep page/section headings outside responsive blocks in '+p.id);token.viewport=viewport;}
   if(token.type==='heading'&&token.depth===1&&!removedTitle){removedTitle=true;continue;}
   if(token.type==='heading'){
    const status=token.depth===2&&/\s+\{(draft|published)\}\s*$/i.exec(token.text);
    if(status)token.text=token.text.slice(0,status.index).trim();
    const base=token.text.toLowerCase().replace(/<[^>]*>/g,'').replace(/[^\p{L}\p{N}\s-]/gu,'').trim().replace(/\s+/g,'-')||'section';
    let anchor=base,n=2;while(used.has(anchor))anchor=base+'-'+n++;used.add(anchor);anchor=p.headingAnchors?.[headingIndex++]||anchor;token.atlasAnchor=anchor;
    if(token.depth===2){p.sections.push(section);section={title:token.text,tokens:[],refs:[],anchor,draft:status?.[1].toLowerCase()==='draft'};}
    p.anchors[anchor]=p.sections.length;
    if(token.depth===2)continue;
   }
   section.tokens.push(token);
  }
  if(viewport)throw new Error('Unclosed responsive block in '+p.id);
  p.sections.push(section);
  if(!options.includeDrafts){
   p.sections=p.sections.filter(s=>!s.draft);
   p.anchors={};p.sections.forEach((s,index)=>{if(s.anchor)p.anchors[s.anchor]=index;for(const t of s.tokens)if(t.atlasAnchor)p.anchors[t.atlasAnchor]=index;});
  }
 }
 function localAsset(p,ref){
  let decoded;try{decoded=decodeURIComponent(ref);}catch{return null;}
  const found=path.resolve(p.dir,decoded);if(!inside(found)||!fs.existsSync(found)||!fs.statSync(found).isFile())return null;
  const mime={'.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.pdf':'application/pdf'}[path.extname(found).toLowerCase()];if(!mime)return null;
  const key=path.relative(source,found),url=records.get(found).url;if(!url)return null;
  if(!assets[key])assets[key]={mime,url,name:path.basename(found)};
  return {key,mime,name:path.basename(found)};
 }
 function parserFor(p,refs,file,raw,lineOffset=0,images={index:0,document:p.id}){
  const warn=(type,target,token)=>warnings.push({page:p.id,file:path.relative(source,file).replaceAll('\\','/'),line:lineOffset+raw.slice(0,Math.max(0,raw.indexOf(token.raw))).split('\n').length,type,target});
  const md=new Marked({gfm:true,breaks:false});
  md.use({renderer:{
   html(token){return escape(token.text);},
   heading(token){if(!token.atlasAnchor)return `<h${token.depth}>${this.parser.parseInline(token.tokens)}</h${token.depth}>`;return `<h${token.depth} id="${escape(p.id+':'+(token.atlasAnchor||''))}" data-heading="${escape(token.atlasAnchor||'')}" tabindex="-1">${this.parser.parseInline(token.tokens)}</h${token.depth}>`;},
   image(token){const asset=localAsset(p,token.href);if(!asset||!asset.mime.startsWith('image/')){warn('missing-image',token.href,token);return `<span class="broken-link">${escape(token.text)} (image unavailable)</span>`;}const alignment=token.title==='atlas:center'?'data-image-align="center"':`data-image-document="${escape(images.document)}" data-image-index="${images.index++}"`;return `<img data-asset="${asset.key}" alt="${escape(token.text)}" ${alignment}>`;},
   link(token){
    const href=token.href,label=this.parser.parseInline(token.tokens);
    if(/^(https?:|mailto:|tel:)/i.test(href))return `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer" data-new-tab>${label}</a>`;
    if(/^[a-z][a-z\d+.-]*:/i.test(href)||href.startsWith('//')){warn('unsupported-link',href,token);return label;}
    const asset=localAsset(p,href);if(asset)return `<a data-download="${asset.key}" target="_blank" rel="noopener noreferrer" data-new-tab>${label}</a>`;
    let ref,anchor;try{const hash=href.indexOf('#');ref=decodeURIComponent(hash<0?href:href.slice(0,hash));anchor=hash<0?'':decodeURIComponent(href.slice(hash+1));}catch{warn('invalid-link',href,token);return label;}
    let dest=ref?(ref.startsWith('/')?path.resolve(source,'.'+ref):path.resolve(p.dir,ref)):p.dir;
    if(path.basename(dest)==='content.md')dest=path.dirname(dest);
    const target=inside(dest)&&byId[idFor(dest)];
    if(!target){warn('missing-page-or-asset',href,token);return `<span class="broken-link">${label}</span>`;}
    if(anchor&&!Object.hasOwn(target.anchors,anchor)){warn('missing-heading',href,token);return `<span class="broken-link">${label}</span>`;}
    return `<a href="${escape(atlasHref(target.id,anchor))}" data-atlas-link ${target.id===p.id?'data-section-link':'data-page-travel'}>${label}</a>`;
   }
  },extensions:[{name:'wikilink',level:'inline',start(src){return src.indexOf('[[');},tokenizer(src){const match=/^\[\[([^\]\n]+)\]\]/.exec(src);if(match)return {type:'wikilink',raw:match[0],target:match[1]};},renderer(token){
   const child=pages.find(c=>path.dirname(c.dir)===p.dir&&c.folder===token.target);
   if(!child){warn('missing-child',token.target,token);return `<span class="broken-link">${escape(token.target)}</span>`;}
   refs.push(child.id);return `<span data-child="${escape(child.id)}"></span>`;
  }}]});return md;
 }
 for(const p of pages){
  const briefPath=path.join(p.dir,'brief.md');
  const briefRaw=fs.existsSync(briefPath)?fs.readFileSync(briefPath,'utf8'):p.tokens.find(t=>t.type==='paragraph'&&!t.raw.includes('[['))?.raw||'';
  p.brief=parserFor(p,[],briefPath,briefRaw,0,{index:0,document:p.id+':brief'}).parse(briefRaw);
  const images={index:0,document:p.id},variantImages=Object.fromEntries(['desktop','mobile'].map(v=>[v,{index:0,document:p.id+':'+v}]));
  p.sections=p.sections.map((s,index)=>{
   const compile=(tokens,counter)=>{const raw=tokens.map(t=>t.raw).join(''),md=parserFor(p,s.refs,path.join(p.dir,'content.md'),raw,(tokens[0]?.sourceLine||1)-1,counter);tokens.links=p.tokens.links;return md.parser(tokens);};
   const variants=p.responsive?Object.fromEntries(['desktop','mobile'].map(v=>[v,compile(s.tokens.filter(t=>!t.viewport||t.viewport===v),variantImages[v])])):null;
   const html=variants?variants.desktop:compile(s.tokens,images);
   return {title:s.title,anchor:s.anchor,draft:!!s.draft,html,...(variants?{variants}:{}),refs:[...new Set(s.refs)],index};
  });
 }
 return {data:{pages:pages.map(({dir,raw,tokens,headingAnchors,...p})=>p),assets},warnings};
}
