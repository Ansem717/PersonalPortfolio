import {compileContent} from './content-compiler.js';
const config=JSON.parse(document.querySelector('#wac-config').textContent);
let data;
try{
 const endpoint=new URL(config.endpoint);endpoint.searchParams.set('_atlas_refresh',Date.now().toString());if(config.authorPreview)endpoint.searchParams.set('atlas_drafts','1');
 const response=await fetch(endpoint,{cache:'no-store',credentials:'same-origin',headers:config.authorPreview?{'X-WP-Nonce':config.restNonce}:{}});if(!response.ok)throw new Error('Could not load portfolio content ('+response.status+').');
 const compiled=await compileContent(await response.json());data=compiled.data;data.layout=layoutAtlas(data.pages);
 if(compiled.warnings.length)console.warn('Portfolio content references',compiled.warnings);
 document.querySelector('#atlas-data').textContent=JSON.stringify(data);document.querySelector('#wac-loading').remove();if(config.authorPreview){const banner=document.createElement('p');banner.className='author-preview';banner.textContent='Administrator preview: includes Draft sections. Public visitors see only Published sections.';document.querySelector('#atlas').prepend(banner);}
}catch(error){const notice=document.querySelector('#wac-loading');notice.textContent='Portfolio content could not be loaded. Please try reloading.';notice.setAttribute('role','alert');console.error(error);throw error;}

// Pure, deterministic layout. No page names or authored coordinates.
function hash(text){let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
function layoutAtlas(pages,worldSeed=0){
 const seeded=id=>hash(worldSeed?worldSeed+':'+id:id);
 const byId=Object.fromEntries(pages.map(p=>[p.id,p])),nodes={},stops={},boxes=[];
 const root=pages.find(p=>!p.parent);if(!root)throw new Error('Atlas needs a root page');
 // Seeded angular growth with collision-tested island-group envelopes.
 const occupied=[];
 function dimensions(p){return {rx:4500,ry:Math.max(2500,Math.ceil((p.sections.length-1)/2)*780+1500)};}
 function place(p,parent){const seed=seeded(p.id),size=dimensions(p);let x=0,y=0,angle=0;
  if(parent){const base=parent.parent?parent.angle:((seed%6283)/1000);let found=false;
   const clearance=Math.hypot(size.rx+parent.rx+450,size.ry+parent.ry+450)+500;
   for(let k=0;k<2000;k++){angle=base+((seed%997)/997-.5)*2.4+Math.sin(k*2.399963)*1.8;const distance=clearance+Math.floor(k/14)*1300+(seed%1200);x=parent.x+Math.cos(angle)*distance;y=parent.y+Math.sin(angle)*distance;
    if(occupied.every(o=>Math.abs(x-o.x)>size.rx+o.rx+450||Math.abs(y-o.y)>size.ry+o.ry+450)){found=true;break;}}
   if(!found)throw new Error('Could not place island group '+p.id);
  }
  const node={id:p.id,x,y,angle,side:parent?(x>=parent.x?1:-1):1,seed,parent:p.parent,children:p.children,...size};nodes[p.id]=node;occupied.push(node);
  let placementSeed=seeded(p.id+':sections');const random=()=>{placementSeed=(Math.imul(placementSeed,1664525)+1013904223)>>>0;return placementSeed/4294967296;};
  const sectionPositions=[{x:0,y:0}],stretch=.9+random()*.2,rotation=random()*Math.PI*2;
  p.sections.forEach((section,i)=>{
   const sh=seeded(p.id+'#'+i);let dx=0,dy=0;
   if(i){
    for(let attempt=0;attempt<2000;attempt++){
     const a=random()*Math.PI*2,r=600+random()*(60+Math.sqrt(p.sections.length-1)*50+Math.floor(attempt/200)*40);
     const px=Math.cos(a)*r*stretch,py=Math.sin(a)*r/stretch;
     dx=px*Math.cos(rotation)-py*Math.sin(rotation);dy=px*Math.sin(rotation)+py*Math.cos(rotation);
     if(sectionPositions.every(q=>Math.hypot(dx-q.x,dy-q.y)>600))break;
    }
    sectionPositions.push({x:dx,y:dy});
   }
   const stop={id:p.id+'#'+i,page:p.id,index:i,title:section.title,x:x+dx,y:y+dy,seed:sh};stops[stop.id]=stop;
   for(const dir of [-1,1])boxes.push({stop:stop.id,side:dir,x1:stop.x+(dir<0?-3400:850),x2:stop.x+(dir<0?-850:3400),y1:stop.y-1150,y2:stop.y+1150});
  });
 }
 const queue=[root];for(let i=0;i<queue.length;i++){const p=queue[i];place(p,nodes[p.parent]);queue.push(...p.children.map(id=>byId[id]));}
 const router=createRouter(boxes),routes=[];
 for(const p of pages){if(p.parent)routes.push({id:p.parent+'>'+p.id,from:p.parent+'#0',to:p.id+'#0',kind:'page',points:router(stops[p.parent+'#0'],stops[p.id+'#0'])});for(let i=1;i<p.sections.length;i++)routes.push({id:p.id+'#'+i,from:p.id+'#0',to:p.id+'#'+i,kind:'section',points:router(stops[p.id+'#0'],stops[p.id+'#'+i])});}
 return {nodes,stops,boxes,routes,root:root.id};
}

// Reading backdrops permit departure/arrival through their own banks in any direction.
// Inflated raster cells protect continuous line segments as well as vertices.
function createRouter(boxes){
 const unit=100,key=(x,y)=>x+','+y;
 return (a,b)=>{
  const activeBoxes=boxes.filter(box=>{const page=box.stop.slice(0,box.stop.lastIndexOf('#'));return page!==a.page&&page!==b.page;}),blocked=new Set();
  for(const box of activeBoxes)for(let x=Math.floor((box.x1-45)/unit);x<=Math.ceil((box.x2+45)/unit);x++)for(let y=Math.floor((box.y1-45)/unit);y<=Math.ceil((box.y2+45)/unit);y++)blocked.add(key(x,y));
  // A real stop can be clear while its rounded, inflated raster cell is blocked.
  // Connect it to the nearest free cell through a segment that clears every bank.
  function clearConnector(a,b){for(const r of activeBoxes){let lo=0,hi=1;for(const [v,d,min,max]of [[a.x,b.x-a.x,r.x1,r.x2],[a.y,b.y-a.y,r.y1,r.y2]]){if(!d){if(v<=min||v>=max){hi=-1;break;}}else{let u=(min-v)/d,w=(max-v)/d;if(u>w)[u,w]=[w,u];lo=Math.max(lo,u);hi=Math.min(hi,w);}}if(lo<hi&&hi>0&&lo<1)return false;}return true;}
  function snap(p){const cx=Math.round(p.x/unit),cy=Math.round(p.y/unit),choices=[];for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++){const x=cx+dx,y=cy+dy;if(!blocked.has(key(x,y)))choices.push({x,y,d:(x*unit-p.x)**2+(y*unit-p.y)**2});}choices.sort((a,b)=>a.d-b.d);const cell=choices.find(c=>clearConnector(p,{x:c.x*unit,y:c.y*unit}));if(!cell)throw new Error('No safe grid connector for '+p.id);return cell;}
  const start=snap(a),end=snap(b),sx=start.x,sy=start.y,tx=end.x,ty=end.y,goal=key(tx,ty);
  const heap=[],push=n=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;},pop=()=>{const n=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=last.f)break;heap[i]=heap[j];i=j;}heap[i]=last;}return n;};
  const scores=new Map([[key(sx,sy),0]]),previous=new Map();push({x:sx,y:sy,g:0,f:0});let found=false,iterations=0;
  while(heap.length&&iterations++<500000){const n=pop(),k=key(n.x,n.y);if(n.g!==scores.get(k))continue;if(k===goal){found=true;break;}for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const x=n.x+dx,y=n.y+dy,nk=key(x,y),g=n.g+Math.hypot(dx,dy);if(blocked.has(nk)||(dx&&dy&&(blocked.has(key(n.x+dx,n.y))||blocked.has(key(n.x,n.y+dy))))||g>=(scores.get(nk)??Infinity))continue;scores.set(nk,g);previous.set(nk,k);push({x,y,g,f:g+Math.hypot(tx-x,ty-y)});}}
  if(!found)throw new Error('No clear route from '+a.id+' to '+b.id+' '+JSON.stringify({start:[sx,sy],end:[tx,ty],blockedStart:blocked.has(key(sx,sy)),blockedEnd:blocked.has(goal),iterations}));
  const points=[];let k=goal;while(k){const [x,y]=k.split(',').map(Number);points.unshift({x:x*unit,y:y*unit});k=previous.get(k);}points.unshift({x:a.x,y:a.y});points.push({x:b.x,y:b.y});
  return windRoute(points.filter((p,i)=>!i||p.x!==points[i-1].x||p.y!==points[i-1].y),activeBoxes);
 };
}

// Smooth the navigable corridor itself, so camera motion and drawn paths agree.
function windRoute(points,boxes){
 function clear(a,b,pad=12){for(const r of boxes){let lo=0,hi=1;for(const [v,d,min,max]of [[a.x,b.x-a.x,r.x1-pad,r.x2+pad],[a.y,b.y-a.y,r.y1-pad,r.y2+pad]]){if(!d){if(v<=min||v>=max){hi=-1;break;}}else{let u=(min-v)/d,w=(max-v)/d;if(u>w)[u,w]=[w,u];lo=Math.max(lo,u);hi=Math.min(hi,w);}}if(lo<hi&&hi>0&&lo<1)return false;}return true;}
 const controls=[points[0]];let i=0;while(i<points.length-1){let j=points.length-1;while(j>i+1&&!clear(points[i],points[j],90))j--;controls.push(points[j]);i=j;}
 // Preserve the original broad winding geometry; only fully straight routes need a new bow.
 function softenStraight(route){
  const a=route[0],b=route[route.length-1],dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
  if(!length||route.some(p=>Math.abs(dx*(p.y-a.y)-dy*(p.x-a.x))/length>1))return route;
  for(const amount of [.07,-.07,.035,-.035,.015,-.015,.005,-.005]){
   const arc=Array.from({length:65},(_,i)=>{const t=i/64,bow=4*t*(1-t)*amount;return {x:a.x+dx*t-dy*bow,y:a.y+dy*t+dx*bow};});
   if(arc.every((p,i)=>!i||clear(arc[i-1],p,0)))return arc;
  }
  return route;
 }
 const bends=[controls[0]];for(let k=1;k<controls.length;k++){const a=controls[k-1],b=controls[k],dx=b.x-a.x,dy=b.y-a.y;if(Math.hypot(dx,dy)>1600)for(const amount of [.14,-.14,.07,-.07,.025,-.025,.005,-.005]){const m={x:(a.x+b.x)/2-dy*amount,y:(a.y+b.y)/2+dx*amount};if(clear(a,m,3)&&clear(m,b,3)){bends.push(m);break;}}bends.push(b);}
 for(const tension of [.8,.5,.25,0]){const result=[bends[0]];for(let k=0;k<bends.length-1;k++){const p0=bends[Math.max(0,k-1)],a=bends[k],b=bends[k+1],p3=bends[Math.min(bends.length-1,k+2)];for(let j=1;j<=32;j++){const t=j/32,u=t*t,v=u*t;result.push({x:(2*v-3*u+1)*a.x+(v-2*u+t)*(b.x-p0.x)*tension+(-2*v+3*u)*b.x+(v-u)*(p3.x-a.x)*tension,y:(2*v-3*u+1)*a.y+(v-2*u+t)*(b.y-p0.y)*tension+(-2*v+3*u)*b.y+(v-u)*(p3.y-a.y)*tension});}}if(result.every((p,k)=>!k||clear(result[k-1],p,3)))return softenStraight(result);}
 return softenStraight(points);
}

const imageSides=new Map();
let settingsCloseTimer=0;

// A fresh world per document load; history navigation retains this in-memory world.
let worldSeed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
let layout;
for(let attempt=0;attempt<3&&!layout;attempt++){
 try{layout=layoutAtlas(data.pages,worldSeed);}catch(error){console.warn('Atlas generation retry',worldSeed,error);worldSeed=crypto.getRandomValues(new Uint32Array(1))[0]||1;}
}
// The validated build layout guarantees usable content even if generation fails.
if(!layout){layout=data.layout;worldSeed=0;console.warn('Using validated atlas layout after generation failures.');}
const pages=Object.fromEntries(data.pages.map(p=>[p.id,p])),stops=layout.stops,world=document.querySelector('.world'),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),markers=document.querySelector('.markers'),readings=document.querySelector('.readings'),skip=document.querySelector('#skip');
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)'),settings={motion:!motionMedia.matches,speed:1};
try{Object.assign(settings,JSON.parse(localStorage.getItem('atlas-procedural-settings')||'{}'));}catch{}
settings.speed=Math.max(.5,Math.min(2,Number(settings.speed)||1));settings.motion=!!settings.motion&&!motionMedia.matches;
let W=1,H=1,dpr=1,current=layout.root+'#0',view='area',side=1,previous={stop:current,side:1},camera={x:0,y:0,z:1},trip=null,raf=0,player={...stops[current]};
const records=new Map(),assets={},planner=createRouter(layout.boxes),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Boat arrivals decorate the original controls without changing their shape.
function decorateButtons(root=document){
 root.querySelectorAll('button:not(.breadcrumbs button):not(#jump-panel button)').forEach(button=>button.classList.add('island-button'));
}
function decorateReading(node){
 const instrument=document.createElement('div');instrument.className='depth-scroll';instrument.setAttribute('aria-hidden','true');
 instrument.innerHTML='<span class="depth-line"></span><span class="depth-ticks"></span><div class="depth-numbers"><span>0</span><span>10</span><span>20</span><span>30</span><span>40</span></div><span class="depth-weight"></span><span class="depth-reading">0 fm</span><input type="range" min="0" max="100" value="0" aria-label="Reading position">';
 instrument.removeAttribute('aria-hidden');instrument.querySelectorAll('span,.depth-numbers').forEach(el=>el.setAttribute('aria-hidden','true'));
 const range=instrument.querySelector('input');
 range.setAttribute('aria-controls',node.id);node.after(instrument);
 const sync=()=>{const travel=Math.max(0,node.scrollHeight-node.clientHeight),progress=travel?node.scrollTop/travel:0;range.value=String(progress*100);range.setAttribute('aria-valuetext',Math.round(progress*100)+'% read');instrument.style.setProperty('--weight-top',(12+progress*Math.max(0,node.clientHeight-60))+'px');instrument.querySelector('.depth-reading').textContent=Math.round(progress*40)+' fm';instrument.classList.toggle('has-scroll',travel>1);};
 node.addEventListener('scroll',sync,{passive:true});range.addEventListener('input',()=>{node.scrollTop=Number(range.value)/100*Math.max(0,node.scrollHeight-node.clientHeight);sync();});new ResizeObserver(sync).observe(node);sync();
 return instrument;
}

const mobileMedia=matchMedia('(max-width:900px), (max-width:1100px) and (max-height:600px) and (pointer:coarse)');
const isMobile=()=>mobileMedia.matches;
const mobileReading=document.querySelector('#mobile-reading'),backToMap=document.querySelector('#back-to-map'),mobileMenu=document.querySelector('#mobile-menu');
const overviewControls=document.createElement('nav');overviewControls.id='mobile-overview-controls';overviewControls.className='mobile-only';overviewControls.setAttribute('aria-label','Atlas branches');world.append(overviewControls);
let overviewBranch=null,scrollSaveTimer=0,restoringMobileScroll=false;
history.scrollRestoration='manual';
function saveMobileScroll(){if(isMobile()&&!restoringMobileScroll)history.replaceState({...history.state,atlasScroll:scrollY},'');}
function setMobileMenu(open){document.querySelector('header').classList.toggle('mobile-expanded',open);mobileMenu.setAttribute('aria-expanded',String(open));document.querySelector('#mobile-navigation-shell').inert=isMobile()&&!open;}
mobileMenu.addEventListener('click',()=>setMobileMenu(mobileMenu.getAttribute('aria-expanded')!=='true'));

function mobileScrollState(){
 const reading=isMobile()&&view==='area',progress=Math.min(1,scrollY/80);
 mobileReading.style.setProperty('--reading-fade',String(1-progress));
 backToMap.hidden=!reading||scrollY<100;
}
addEventListener('scroll',mobileScrollState,{passive:true});
addEventListener('scroll',()=>{clearTimeout(scrollSaveTimer);scrollSaveTimer=setTimeout(saveMobileScroll,120);},{passive:true});
backToMap.addEventListener('click',()=>{scrollTo({top:0,behavior:motionMedia.matches?'instant':'smooth'});world.focus({preventScroll:true});});
document.querySelector('#read-more').addEventListener('click',()=>{const node=records.get(current)?.node;if(node){scrollTo({top:node.getBoundingClientRect().top+scrollY-16,behavior:motionMedia.matches?'instant':'smooth'});node.focus({preventScroll:true});}});
world.tabIndex=-1;
function prepareMobileTravel(){if(!isMobile())return;setMobileMenu(false);setJumpOpen(false);setSettingsOpen(false);scrollTo({top:0,behavior:'instant'});mobileScrollState();}
function mobileComposition(){
 (isMobile()?mobileReading:world).append(readings);
 world.style.minHeight='';
 if(!isMobile()){setMobileMenu(false);backToMap.hidden=true;}
 else setMobileMenu(mobileMenu.getAttribute('aria-expanded')==='true');
 mobileScrollState();
}
mobileComposition();
// Refresh viewport measurements before desktop labels use the map bank.
mobileMedia.addEventListener('change',()=>{mobileComposition();resize();updateMarkers();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileMenu.getAttribute('aria-expanded')==='true'){setMobileMenu(false);mobileMenu.focus();}});

// Fragment URLs work on a static host and in standalone files.
function address(id,anchor=''){return '#/'+(id==='home'?'':id.split('/').map(encodeURIComponent).join('/'))+(anchor?'?section='+encodeURIComponent(anchor):'');}
function readAddress(hash=location.hash){
 try{
  if(!hash||hash==='#')return {stop:layout.root+'#0',anchor:'',overview:false};
  if(!hash.startsWith('#/'))return null;
  const [route,query='']=hash.slice(2).split('?'),id=route?route.split('/').map(decodeURIComponent).join('/'):layout.root;
  const p=pages[id],params=new URLSearchParams(query),anchor=params.get('section')||'';
  if(!p||(anchor&&!Object.hasOwn(p.anchors,anchor)))return null;
  return {stop:id+'#'+(anchor?p.anchors[anchor]:0),anchor,overview:params.get('view')==='atlas'};
 }catch{return null;}
}
let selectedAnchor='',arrivedAnchor='',handledAddress=location.href;
function writeAddress(stop,anchor='',overview=false){
 clearTimeout(scrollSaveTimer);saveMobileScroll();
 let hash=address(stops[stop].page,anchor);if(overview)hash+=(hash.includes('?')?'&':'?')+'view=atlas';
 if(location.hash!==hash){const trail=history.state?.atlasTrail||[];history.pushState({atlasTrail:[...trail,location.hash||'#/']},'',hash);}handledAddress=location.href;
}
function focusReading(anchor=''){
 const node=records.get(current)?.node;if(!node)return;
 const target=anchor?Array.from(node.querySelectorAll('[data-heading]')).find(n=>n.dataset.heading===anchor):null;
 if(isMobile()){
  if(target&&target.tagName!=='H2')requestAnimationFrame(()=>{scrollTo({top:target.getBoundingClientRect().top+scrollY-16,behavior:'instant'});target.focus({preventScroll:true});});
  else world.focus({preventScroll:true});
  return;
 }
 if(target){if(!isMobile())node.scrollTop=target.offsetTop;target.focus({preventScroll:true});}else node.focus({preventScroll:true});
}
function restoreAddress({initial=false}={}){
 clearTimeout(scrollSaveTimer);restoringMobileScroll=true;const savedScroll=history.state?.atlasScroll;overviewBranch=null;
 const dest=readAddress();handledAddress=location.href;
 if(!initial&&dest){
  document.querySelector('#route-error').hidden=true;
  if(dest.overview){selectedAnchor=dest.anchor;previous={stop:dest.stop,side:layout.nodes[stops[dest.stop].page].side||1,anchor:dest.anchor};view='overview';for(const {node}of records.values()){node.classList.remove('active');node.inert=true;node.setAttribute('aria-hidden','true');}const end=mapCamera();begin([{x:camera.x,y:camera.y},{x:end.x,y:end.y}],end,{kind:'overview'},true);updateMarkers();}
  else go(dest.stop,undefined,dest.anchor,false);
  const restoreScroll=()=>{if(isMobile()&&savedScroll!==undefined)scrollTo({top:savedScroll,behavior:'instant'});restoringMobileScroll=false;mobileScrollState();};if(trip)trip.restoreScroll=restoreScroll;else requestAnimationFrame(restoreScroll);return;
 }
 settleTravelUI();cancelAnimationFrame(raf);trip=null;
 let resolved=dest;
 if(!resolved){let pageId=layout.root;try{const route=location.hash.slice(2).split('?')[0],id=route?route.split('/').map(decodeURIComponent).join('/'):layout.root;if(pages[id])pageId=id;}catch{}resolved={stop:pageId+'#0',anchor:'',overview:false};history.replaceState(history.state,'',address(pageId));handledAddress=location.href;}

 current=resolved.stop;selectedAnchor=resolved.anchor;arrivedAnchor=selectedAnchor;side=layout.nodes[stops[current].page].side||1;previous={stop:current,side,anchor:selectedAnchor};view=resolved.overview?'overview':'area';
 skip.hidden=true;
 showContent();if(view==='overview')for(const {node}of records.values()){node.classList.remove('active');node.inert=true;node.setAttribute('aria-hidden','true');}
 resize();updateHeader();updateMarkers();if(view==='area'&&(!initial||selectedAnchor))focusReading(selectedAnchor);
 document.querySelector('#route-error').hidden=!!dest;
 requestAnimationFrame(()=>{if(isMobile()&&savedScroll!==undefined)scrollTo({top:savedScroll,behavior:'instant'});restoringMobileScroll=false;mobileScrollState();});
}
addEventListener('popstate',restoreAddress);
addEventListener('hashchange',()=>{if(location.href!==handledAddress)restoreAddress();});

const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
function rounded(points){const simple=points.filter((p,i)=>!i||i===points.length-1||(p.x-points[i-1].x)*(points[i+1].y-p.y)!==(p.y-points[i-1].y)*(points[i+1].x-p.x));if(simple.length<3)return simple;const out=[simple[0]];for(let i=1;i<simple.length-1;i++){const a=simple[i-1],b=simple[i],c=simple[i+1],r=Math.min(70,Math.hypot(a.x-b.x,a.y-b.y)/3,Math.hypot(c.x-b.x,c.y-b.y)/3),la=Math.hypot(a.x-b.x,a.y-b.y),lc=Math.hypot(c.x-b.x,c.y-b.y),u={x:b.x+(a.x-b.x)*r/la,y:b.y+(a.y-b.y)*r/la},v={x:b.x+(c.x-b.x)*r/lc,y:b.y+(c.y-b.y)*r/lc};out.push(u);for(let j=1;j<=8;j++){const t=j/8;out.push({x:(1-t)**2*u.x+2*(1-t)*t*b.x+t*t*v.x,y:(1-t)**2*u.y+2*(1-t)*t*b.y+t*t*v.y});}}out.push(simple.at(-1));return out;}
function measured(points){const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));return {points,cumulative,length:cumulative.at(-1)};}
function sample(r,t){if(!r.length)return r.points[0];const d=Math.max(0,Math.min(1,t))*r.length;let lo=1,hi=r.points.length-1;while(lo<hi){const m=(lo+hi)>>1;if(r.cumulative[m]<d)lo=m+1;else hi=m;}const u=(d-r.cumulative[lo-1])/(r.cumulative[lo]-r.cumulative[lo-1]||1),a=r.points[lo-1],b=r.points[lo];return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)};}
const routes=layout.routes.map(r=>({...r,...measured(r.points)})),graph=new Map(Object.keys(stops).map(k=>[k,[]]));routes.forEach(r=>{graph.get(r.from).push({to:r.to,route:r});graph.get(r.to).push({to:r.from,route:r});});
function routeBetween(from,to){if(from===to)return [{x:stops[from].x,y:stops[from].y}];const queue=[from],prev=new Map([[from,null]]);for(let i=0;i<queue.length&&!prev.has(to);i++)for(const edge of graph.get(queue[i]))if(!prev.has(edge.to)){prev.set(edge.to,{from:queue[i],route:edge.route});queue.push(edge.to);}const segments=[];let id=to;while(id!==from){const e=prev.get(id);segments.unshift(e.route.from===e.from?e.route.points:[...e.route.points].reverse());id=e.from;}const points=segments.flatMap((p,i)=>i?p.slice(1):p);points.edgeCount=segments.length;return points;}
function cameraSample(route,u,multiEdge){
 if(!multiEdge)return sample(route,u);
 const radius=Math.min(120,route.length/12),center=u*route.length,span=Math.min(radius,center,route.length-center);
 if(span<.001)return sample(route,u);
 // Integrate the quartic kernel times each linear route segment exactly.
 // Three-point Gauss quadrature is exact through degree five, so crossing a
 // vertex does not retain the velocity jumps of a finite sample average.
 const left=center-span,right=center+span;let lo=1,hi=route.points.length-1;
 while(lo<hi){const m=(lo+hi)>>1;if(route.cumulative[m]<left)lo=m+1;else hi=m;}
 let x=0,y=0,total=0;
 for(let i=lo;i<route.points.length&&route.cumulative[i-1]<right;i++){
  const start=route.cumulative[i-1],length=route.cumulative[i]-start;
  if(!length)continue;
  const low=Math.max(left,start),high=Math.min(right,route.cumulative[i]),mid=(low+high)/2,half=(high-low)/2,a=route.points[i-1],b=route.points[i];
  for(const [node,weight]of [[-Math.sqrt(3/5),5/9],[0,8/9],[Math.sqrt(3/5),5/9]]){const d=mid+node*half,v=(d-center)/span,w=weight*half*(1-v*v)**2,t=(d-start)/length;x+=mix(a.x,b.x,t)*w;y+=mix(a.y,b.y,t)*w;total+=w;}
 }
 return {x:x/total,y:y/total};
}
function groupBounds(page){
 const points=terrain.filter(t=>t.page===page).flatMap(t=>t.pts.flatMap(v=>[{x:t.x+(v.x-t.x)*1.13,y:t.y+(v.y-t.y)*1.13},{x:t.x+(v.x-t.x)*1.13,y:t.y+(v.y-t.y)*1.13+t.height+3}]));
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);return {left:Math.min(...xs)-60,right:Math.max(...xs)+60,top:Math.min(...ys)-60,bottom:Math.max(...ys)+60};
}
function mapBank(dir){return isMobile()?{left:16,right:W-16,top:100,bottom:H-32}:dir>0?{left:16,right:W*.47-64,top:38,bottom:H-20}:{left:W*.53+64,right:W-16,top:38,bottom:H-20};}
function normalZoom(stop=stops[current],dir=side){const b=groupBounds(stop.page),bank=mapBank(dir);return Math.min((bank.right-bank.left)/(b.right-b.left),(bank.bottom-bank.top)/(b.bottom-b.top),.55);}
function framed(stop,dir){const b=groupBounds(stop.page),bank=mapBank(dir),z=normalZoom(stop,dir),px=(bank.left+bank.right)/2,py=(bank.top+bank.bottom)/2;return {x:(b.left+b.right)/2+(W/2-px)/z,y:(b.top+b.bottom)/2+(H/2-py)/z,z};}
function mapCamera(){const values=Object.values(stops).filter(s=>!isMobile()||!overviewBranch||s.page===overviewBranch||isAncestor(overviewBranch,s.page)),xs=values.map(p=>p.x),ys=values.map(p=>p.y),x1=Math.min(...xs)-1500,x2=Math.max(...xs)+1500,y1=Math.min(...ys)-1300,y2=Math.max(...ys)+1300;return {x:(x1+x2)/2,y:(y1+y2)/2,z:Math.min((W-(isMobile()?100:150))/(x2-x1),(H-(isMobile()?130:100))/(y2-y1))};}
function project(p){return {x:(p.x-camera.x)*camera.z+W/2,y:(p.y-camera.y)*camera.z+H/2};}
function chooseSide(points,target){for(let i=points.length-2;i>=0;i--)if(Math.abs(target.x-points[i].x)>100)return target.x>points[i].x?1:-1;return layout.nodes[target.page].side||1;}
function begin(points,end,destination,air=false){prepareMobileTravel();const sourcePage=trip?.destination.kind==='area'?stops[trip.destination.stop].page:stops[current].page;settleTravelUI();cancelAnimationFrame(raf);const route=measured(points);trip={sourcePage,uiAnimations:new Map(),multiEdge:points.edgeCount>1,route,start:{...camera},end,destination,air,startTime:performance.now(),duration:Math.min(4200,1400+Math.sqrt(route.length)*22)/settings.speed,position:{...points[0]}};skip.hidden=false;updateHeader();if(!settings.motion||motionMedia.matches||(route.length<.1&&Math.abs(camera.z-end.z)<.00001)){finish();return;}raf=requestAnimationFrame(tick);}
function tick(now){if(!trip)return;const t=Math.min(1,(now-trip.startTime)/trip.duration),u=smooth(t),p=sample(trip.route,u),a=trip.route.points[0],b=trip.route.points.at(-1);const tracking=cameraSample(trip.route,u,trip.multiEdge);syncTravelUI(t);trip.position=p;player=p;camera={x:tracking.x+mix(trip.start.x-a.x,trip.end.x-b.x,u),y:tracking.y+mix(trip.start.y-a.y,trip.end.y-b.y,u),z:mix(trip.start.z,trip.end.z,u)};draw();if(t<1)raf=requestAnimationFrame(tick);else finish();}
function finish(){if(!trip)return;const ended=trip;settleTravelUI();trip=null;cancelAnimationFrame(raf);camera={...ended.end};if(ended.destination.kind==='area'){current=ended.destination.stop;side=ended.destination.side;view='area';arrivedAnchor=selectedAnchor;player={...stops[current]};showContent();focusReading(selectedAnchor);}else {view='overview';document.querySelector('#overview').focus({preventScroll:true});}skip.hidden=true;updateHeader();updateMarkers();draw();ended.restoreScroll?.();}
function go(id,forcedSide,anchor,recordHistory=true){if(!stops[id])return;selectedAnchor=anchor??pages[stops[id].page].sections[stops[id].index].anchor;document.querySelector('#route-error').hidden=true;if(recordHistory)writeAddress(id,selectedAnchor);const target=stops[id],wasOverview=view==='overview'||trip?.air;
 const origin=trip?{...trip.position}:{...stops[current]};let points;
 if(wasOverview)points=[{x:camera.x,y:camera.y},{x:target.x,y:target.y}];else if(trip)points=planner({...origin,page:stops[current].page},target);else points=routeBetween(current,id);
 const dir=forcedSide??chooseSide(points,target);view='area';begin(points,framed(target,dir),{kind:'area',stop:id,side:dir},wasOverview);updateMarkers();}
function enterOverview(){overviewBranch=null;if(view==='overview'){go(previous.stop,previous.side,previous.anchor);return;}previous={stop:current,side,anchor:arrivedAnchor};writeAddress(current,arrivedAnchor,true);view='overview';for(const {node} of records.values()){node.classList.remove('active');node.inert=true;node.setAttribute('aria-hidden','true');}const end=mapCamera();begin([{x:camera.x,y:camera.y},{x:end.x,y:end.y}],end,{kind:'overview'},true);updateMarkers();}
function locationName(destination){if(destination.overview)return 'World Atlas';const stop=stops[destination.stop],page=pages[stop.page],name=page.id===layout.root?'Home':page.title;return stop.index?name+' / '+stop.title:name;}
// Drive UI animation progress with the camera rather than a separate wall clock.
function syncTravelUI(progress){if(!trip)return;for(const [animation,start] of trip.uiAnimations){const duration=Number(animation.effect?.getTiming().duration)||0;animation.currentTime=duration*Math.max(0,Math.min(1,(progress-start)/(1-start||1)));}}
function settleTravelUI(){if(!trip)return;for(const animation of trip.uiAnimations.keys()){try{animation.finish();}catch{animation.cancel();}}}
function isAncestor(ancestor,id){for(let page=pages[id]?.parent;page;page=pages[page]?.parent)if(page===ancestor)return true;return false;}
function animateHeaderText(node,frames,cleanup=()=>{}){
 if(motionMedia.matches||!settings.motion){cleanup();return;}
 const animation=node.animate(frames,{duration:trip?1000:180,easing:'ease-in-out'});
 if(trip){animation.pause();trip.uiAnimations.set(animation,Math.min(1,(performance.now()-trip.startTime)/trip.duration));}
 animation.finished.then(()=>{cleanup();animation.cancel();},cleanup);
}
function swapHeader(node,value,html=false){
 if(node.dataset.headerValue===value)return;
 const old=node.querySelector(':scope > .header-copy:not(.header-outgoing)');
 const oldWidth=old?.getBoundingClientRect().width;
 node.querySelectorAll('.header-outgoing').forEach(n=>n.remove());
 const incoming=document.createElement('span');incoming.className='header-copy';incoming[html?'innerHTML':'textContent']=value;
 if(old){old.classList.add('header-outgoing');if(node.matches('h1'))old.style.width=oldWidth+'px';old.inert=true;old.setAttribute('aria-hidden','true');}else node.replaceChildren();
 node.append(incoming);node.dataset.headerValue=value;
 if(!node.getBoundingClientRect().width||motionMedia.matches||!settings.motion){old?.remove();return;}
 const title=node.matches('h1'),target=trip?.destination.kind==='area'?stops[trip.destination.stop].page:null,source=trip?.sourcePage;
 const direction=title&&target&&source?(isAncestor(source,target)?-1:isAncestor(target,source)?1:0):0;
 if(old)animateHeaderText(old,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:`translateY(${direction*14}px)`,offset:.5},{opacity:0,transform:`translateY(${direction*14}px)`}],()=>old.remove());
 animateHeaderText(incoming,[{opacity:0,transform:`translateY(${-direction*14}px)`},{opacity:0,transform:`translateY(${-direction*14}px)`,offset:.5},{opacity:1,transform:'translateY(0)'}]);
}
// Reserve each control's longest reachable label, independently of the current route.
function measureNavigationWidths(){
 const backLabels=['◀ Back','◀ World Atlas'];
 for(const p of data.pages){
  const name=p.id===layout.root?'Home':p.title;
  backLabels.push('◀ '+name);
  p.sections.forEach((s,index)=>{if(index)backLabels.push('◀ '+name+' / '+s.title);});
 }
 for(const [id,labels] of [['back',backLabels],['overview',['View Whole Atlas','Return to area']]]){
  const button=document.querySelector('#'+id),style=getComputedStyle(button),probe=document.createElement('span');
  probe.style.cssText='position:absolute;visibility:hidden;white-space:pre;pointer-events:none';probe.style.font=style.font;probe.style.letterSpacing=style.letterSpacing;
  document.body.append(probe);let width=0;
  for(const label of labels){probe.textContent=label;width=Math.max(width,probe.getBoundingClientRect().width);}
  probe.remove();width+=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+parseFloat(style.borderLeftWidth)+parseFloat(style.borderRightWidth);
  button.style.setProperty('--navigation-width',Math.ceil(width)+'px');
 }
}
function updateBreadcrumbs(crumbs,ancestry){
 const ids=ancestry.map(c=>c.id),oldIds=crumbs._path||[];
 const context=String(!!stops[trip?.destination.kind==='area'?trip.destination.stop:current].index)+view;if(ids.join('\0')===oldIds.join('\0')&&crumbs._context===context)return;crumbs._context=context;
 crumbs.querySelectorAll('.crumb-outgoing').forEach(n=>n.remove());
 let shared=0;while(shared<ids.length&&shared<oldIds.length&&ids[shared]===oldIds[shared])shared++;
 const crumbLabel=(c,final)=>final&&!stops[trip?.destination.kind==='area'?trip.destination.stop:current].index&&view!=='overview'?`<span aria-current="page">${esc(c.id===layout.root?'Home':c.title)}</span>`:`<button data-page="${esc(c.id)}">${esc(c.id===layout.root?'Home':c.title)}</button>`;
 const styleChanges=[];
 [...crumbs.children].slice(0,shared).forEach((n,i)=>{const label=n.querySelector('button,[aria-current="page"]');const final=i===ids.length-1;const isCurrent=final&&!stops[trip?.destination.kind==='area'?trip.destination.stop:current].index&&view!=='overview';if(isCurrent!==label.hasAttribute('aria-current')){
  const holder=document.createElement('span');holder.innerHTML=crumbLabel(ancestry[i],final);const replacement=holder.firstChild;
  if(final)styleChanges.push({node:replacement,from:1,to:0});
  else styleChanges.push({node:replacement,from:0,to:1});
  label.replaceWith(replacement);
 }});
 const old=[...crumbs.children].slice(shared);
 const outgoingLeft=old[0]?.offsetLeft||0;
 const outgoing=document.createElement('span');outgoing.className='crumb-outgoing';outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');
 outgoing.style.left=outgoingLeft+'px';outgoing.style.right='auto';
 old.forEach(n=>outgoing.append(n));
 const incoming=[];
 ancestry.slice(shared).forEach((c,j)=>{const i=shared+j,n=document.createElement('span');n.className='crumb-segment';n.innerHTML=(i?'<span class="crumb-divider">/</span>':'')+crumbLabel(c,i===ids.length-1);crumbs.append(n);incoming.push(n);});
 if(old.length){crumbs.append(outgoing);animateHeaderText(outgoing,[{opacity:1},{opacity:0,offset:.5},{opacity:0}],()=>outgoing.remove());}
 if(oldIds.length)incoming.forEach(n=>animateHeaderText(n,[{opacity:0},{opacity:0,offset:.5},{opacity:1}]));
 crumbs._path=ids;
 styleChanges.forEach(({node,from,to,cleanup})=>animateHeaderText(node,[{'--crumb-link-opacity':String(from)},{'--crumb-link-opacity':String(to)}],cleanup));
}
function updateHeader(){
 const crumbs=document.querySelector('.breadcrumbs');
 const headerStop=stops[trip?.destination.kind==='area'?trip.destination.stop:current],p=pages[headerStop.page];
 document.title=(view==='overview'?'World Atlas':p.title)+' | Winding Atlas';
 document.querySelector('#atlas').classList.toggle('overview',view==='overview');
 mobileScrollState();
 const back=document.querySelector('#back'),last=(history.state?.atlasTrail||[]).at(-1),destination=last===undefined?null:readAddress(last);
 const backText=destination?'◀ '+locationName(destination):'◀ Back';back.disabled=!destination;swapHeader(back,backText);back.title=backText;back.setAttribute('aria-label',backText);
 document.querySelector('#overview').textContent=view==='overview'?'Return to area':'View Whole Atlas';
 swapHeader(document.querySelector('#jump-toggle'),'Fast Travel ▾');
 document.querySelectorAll('#jump-panel button').forEach(b=>b.setAttribute('aria-current',b.dataset.page===p.id?'page':'false'));
 const ancestry=[];let at=p;while(at){ancestry.unshift(at);at=pages[at.parent];}
 updateBreadcrumbs(crumbs,ancestry);
 document.querySelector('.status').textContent=trip?'Traveling. Use Skip in the upper right to arrive now.':view==='overview'?'Full atlas. Previous area is highlighted.':p.title+' / '+stops[current].title;
 decorateButtons();
}
function exploreBranch(id){
 overviewBranch=id;const end=mapCamera();
 begin([{x:camera.x,y:camera.y},{x:end.x,y:end.y}],end,{kind:'overview'},true);updateMarkers();
}

function routeLabel(route,origin){const points=route.from===origin?route.points:[...route.points].reverse();const r=measured(points);return sample(r,Math.min(.4,300/(r.length||1)));}
function updateMarkers(){const list=[];overviewControls.hidden=!isMobile()||view!=='overview';overviewControls.innerHTML=overviewBranch?`<button id="atlas-branches">← All branches</button><span>${esc(pages[overviewBranch].title)}</span>`:'<span>Choose a branch to explore</span>';if(view==='overview'){for(const p of data.pages){if(isMobile()&&p.id!==(overviewBranch||layout.root)&&p.parent!==(overviewBranch||layout.root))continue;const n=stops[p.id+'#0'],branch=isMobile()&&p.children.length&&p.id!==(overviewBranch||layout.root);list.push({x:n.x,y:n.y,stop:n.id,branch:branch?p.id:'',label:p.title ,kind:p.id===stops[previous.stop].page?'previous':'overview'});}}else if(!trip){const p=pages[stops[current].page],center=p.id+'#0';for(let i=0;i<p.sections.length;i++){const s=stops[p.id+'#'+i];if(s.id!==current)list.push({x:s.x,y:s.y,stop:s.id,label:i?s.title:p.title,kind:i?'section':'parent'});}for(const child of p.children){const edge=routes.find(r=>r.to===child+'#0'&&r.kind==='page'),q=routeLabel(edge,center);list.push({...q,stop:child+'#0',label:pages[child].title,kind:'page',edge,origin:center});}if(p.parent){const edge=routes.find(r=>r.to===center&&r.kind==='page'),q=routeLabel(edge,center);list.push({...q,stop:p.parent+'#0',label:pages[p.parent].title,kind:'parent',edge,origin:center});}}

 markers.innerHTML=list.map(m=>`<button class="marker ${m.kind}" ${stops[m.stop].page!==stops[current].page?'data-page-travel':''} ${m.branch?`data-branch="${esc(m.branch)}"`:''} data-stop="${esc(m.stop)}" data-x="${m.x}" data-y="${m.y}">${m.kind==='previous'?'<small>PREVIOUS AREA</small>':''}${esc(m.label)}</button>`).join('');
 decorateButtons(markers);spreadLabels();positionElements();}
// Measure every label, including section/parent markers, and reserve a readable gap.
function spreadLabels(){
 const used=[],gap=12;
 if(trip||view==='overview'&&!isMobile())return;
 // Reading starts at 47%/ends at 53%; reserve a real 64px quiet-water gutter.
 const bounds=isMobile()?{left:12,right:W-12,top:view==='overview'?100:40,bottom:H-18}:side>0?{left:16,right:W*.47-64,top:38,bottom:H-20}:{left:W*.53+64,right:W-16,top:38,bottom:H-20};
 if(!isMobile())placeEdgeChildren(used,bounds);
 for(const b of markers.children){
  if(!isMobile()&&b.classList.contains('page'))continue;
  b.hidden=false;const w=b.offsetWidth,h=b.offsetHeight,origin=project({x:Number(b.dataset.x),y:Number(b.dataset.y)});
  const candidates=[];
  // Search nearest open space in two dimensions instead of stacking route labels.
  if(isMobile()){
   for(let y=bounds.top+h/2;y<=bounds.bottom-h/2;y+=16)for(let x=bounds.left+w/2;x<=bounds.right-w/2;x+=16)candidates.push({x,y,cost:(x-origin.x)**2+(y-origin.y)**2});
  }else{
   for(let dy=-H;dy<=H;dy+=24)for(let dx=-W*.46;dx<=W*.46;dx+=32){const x=origin.x+dx,y=origin.y+dy;if(x-w/2<bounds.left||x+w/2>bounds.right||y-h/2<bounds.top||y+h/2>bounds.bottom)continue;candidates.push({x,y,cost:dx*dx+dy*dy});}
  }
  candidates.push({x:origin.x,y:origin.y,cost:0});candidates.sort((a,b)=>a.cost-b.cost);
  let chosen=candidates.find(p=>p.x-w/2>=bounds.left&&p.x+w/2<=bounds.right&&p.y-h/2>=bounds.top&&p.y+h/2<=bounds.bottom&&!used.some(r=>p.x+w/2+gap>r.left&&p.x-w/2-gap<r.right&&p.y+h/2+gap>r.top&&p.y-h/2-gap<r.bottom));
  if(!chosen&&isMobile()){packMobileLabels(bounds);return;}
  if(!chosen)chosen=origin;
  b.dataset.dx=chosen.x-origin.x;b.dataset.dy=chosen.y-origin.y;
  used.push({left:chosen.x-w/2,right:chosen.x+w/2,top:chosen.y-h/2,bottom:chosen.y+h/2});
 }
}
// Anchor each child label at its own route's first exit from the visible map bank.
function placeEdgeChildren(used,bounds){
 for(const button of markers.querySelectorAll('.page')){
  const route=routes.find(r=>r.to===button.dataset.stop&&r.kind==='page'),points=route.points.map(project),w=button.offsetWidth,h=button.offsetHeight;
  let anchor=points.at(-1),exit=null;
  for(let i=1;i<points.length&&!exit;i++){
   const a=points[i-1],b=points[i],hits=[];
   for(const [axis,value,edge] of [['x',bounds.left,'left'],['x',bounds.right,'right'],['y',bounds.top,'top'],['y',bounds.bottom,'bottom']]){
    const delta=b[axis]-a[axis];if(!delta)continue;
    const t=(value-a[axis])/delta;if(t<0||t>1)continue;
    const q={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
    const outward=edge==='left'?delta<0:edge==='right'?delta>0:edge==='top'?delta<0:delta>0;
    if(outward&&q.x>=bounds.left-.1&&q.x<=bounds.right+.1&&q.y>=bounds.top-.1&&q.y<=bounds.bottom+.1)hits.push({...q,t,edge});
   }
   if(hits.length){exit=hits.sort((a,b)=>a.t-b.t)[0];anchor=exit;}
  }
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const base={x:clamp(anchor.x,bounds.left+w/2+8,bounds.right-w/2-8),y:clamp(anchor.y,bounds.top+h/2+8,bounds.bottom-h/2-8)};
  const candidates=[base];
  for(let y=bounds.top+h/2+8;y<=bounds.bottom-h/2-8;y+=12)for(let x=bounds.left+w/2+8;x<=bounds.right-w/2-8;x+=12)candidates.push({x,y});
  candidates.sort((a,b)=>((a.x-base.x)**2+(a.y-base.y)**2)-((b.x-base.x)**2+(b.y-base.y)**2));
  const chosen=candidates.find(p=>!used.some(r=>p.x+w/2+12>r.left&&p.x-w/2-12<r.right&&p.y+h/2+12>r.top&&p.y-h/2-12<r.bottom));
  if(!chosen)throw new Error('No collision-free route label placement for '+button.dataset.stop);
  button.dataset.x=(anchor.x-W/2)/camera.z+camera.x;button.dataset.y=(anchor.y-H/2)/camera.z+camera.y;
  button.dataset.dx=chosen.x-anchor.x;button.dataset.dy=chosen.y-anchor.y;button.hidden=false;
  used.push({left:chosen.x-w/2,right:chosen.x+w/2,top:chosen.y-h/2,bottom:chosen.y+h/2});
 }
}
// If nearest-space placement runs out of room, use measured rows without losing destinations.
function packMobileLabels(bounds){
 let x=bounds.left,y=bounds.top,rowHeight=0;
 for(const b of markers.children){b.hidden=false;const w=b.offsetWidth,h=b.offsetHeight;if(x+w>bounds.right){x=bounds.left;y+=rowHeight+12;rowHeight=0;}const origin=project({x:Number(b.dataset.x),y:Number(b.dataset.y)});b.dataset.dx=x+w/2-origin.x;b.dataset.dy=y+h/2-origin.y;x+=w+12;rowHeight=Math.max(rowHeight,h);}
 const needed=y+rowHeight+24;if(needed>H)world.style.minHeight=needed+'px';
}
function labelLeaders(){if(trip||view==='overview'&&!isMobile())return;ctx.strokeStyle='#c9ab7259';ctx.lineWidth=.8;for(const b of markers.children){if(b.hidden)continue;const dx=Number(b.dataset.dx)||0,dy=Number(b.dataset.dy)||0;if(Math.hypot(dx,dy)<12)continue;const p=project({x:Number(b.dataset.x),y:Number(b.dataset.y)});ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+dx,p.y+dy);ctx.stroke();}}

function positionElements(){for(const b of markers.children){const p=project({x:Number(b.dataset.x),y:Number(b.dataset.y)});p.x+=Number(b.dataset.dx)||0;p.y+=Number(b.dataset.dy)||0;b.style.left=p.x+'px';b.style.top=p.y+'px';b.hidden=!!trip||(!isMobile()&&(p.x<20||p.x>W-20||p.y<28||p.y>H-24));}
 if(isMobile())return;
 for(const {node,instrument,anchor,side:dir} of records.values()){const z=normalZoom(stops[node.dataset.stop],dir),frame=framed(stops[node.dataset.stop],dir);const q=project({x:frame.x+((dir>0?W*.5:W*.03)-W/2)/z,y:frame.y+(35-H*.5)/z});if(!trip&&node.dataset.stop===current&&!isMobile()){q.x=dir>0?W*.5:W*.03;q.y=35;}node.style.left=q.x+'px';node.style.top=q.y+'px';node.style.transform=`scale(${camera.z/z})`;const backdrop=node.previousElementSibling;backdrop.style.left=node.style.left;backdrop.style.top=node.style.top;backdrop.style.transform=node.style.transform;instrument.style.left=(q.x+(node.offsetWidth-58)*camera.z/z)+'px';instrument.style.top=node.style.top;instrument.style.transform=node.style.transform;}

}
function showContent(){for(const [id,{node}]of records){const active=id===current;node.classList.toggle('active',active);node.inert=!active;node.setAttribute('aria-hidden',String(!active));}
 let r=records.get(current);if(!r){const s=stops[current],p=pages[s.page],node=document.createElement('article');node.tabIndex=0;node.id='reading-'+records.size;node.dataset.stop=current;node.setAttribute('aria-label',p.title+' / '+s.title);node.innerHTML=`<small>${esc(p.title)} / ${s.index?'SECTION':'ARRIVAL'}</small><h2 id="${esc(p.id+':'+p.sections[s.index].anchor)}" data-heading="${esc(p.sections[s.index].anchor)}" tabindex="-1">${esc(s.title)}</h2>${p.sections[s.index].variants?.[isMobile()?'mobile':'desktop']??p.sections[s.index].html}`;expandChildLinks(node);if(!s.index&&p.attachments.length)node.insertAdjacentHTML('afterbegin','<div class="attachments">'+p.attachments.map(a=>`<a data-download="${a.key}" target="_blank" rel="noopener noreferrer" data-new-tab>${esc(a.label)}</a>`).join('')+'</div>');const backdrop=document.createElement('div');backdrop.className='reading-backdrop';backdrop.setAttribute('aria-hidden','true');readings.append(backdrop,node);if(p.id==='Contact Me'&&!s.index)mountContactForm(node);const instrument=decorateReading(node);r={node,instrument,anchor:{x:s.x,y:s.y},side};r.variantMobile=isMobile();records.set(current,r);hydrate();}r.side=side;r.node.inert=false;r.node.setAttribute('aria-hidden','false');positionElements();void r.node.offsetWidth;r.node.classList.add('active');}

function expandChildLinks(node){node.querySelectorAll('[data-child]').forEach(el=>{const child=pages[el.dataset.child];el.innerHTML=`<a href="${esc(address(child.id))}" data-atlas-link data-page-travel>${esc(child.title)}</a><span class="brief">${child.brief}</span>`;});}
function alignImages(root){root.querySelectorAll('[data-image-document]').forEach(img=>{const id=img.dataset.imageDocument;if(!imageSides.has(id))imageSides.set(id,crypto.getRandomValues(new Uint8Array(1))[0]%2);img.dataset.imageSide=(imageSides.get(id)+Number(img.dataset.imageIndex))%2?'right':'left';});}
function refreshResponsiveContent(){for(const [id,r]of records){const stop=stops[id],section=pages[stop.page].sections[stop.index];if(!section.variants||section.variants.desktop===section.variants.mobile)continue;const mobile=isMobile();if(r.variantMobile===mobile)continue;const title=r.node.querySelector('h2'),small=r.node.querySelector('small'),form=r.node.querySelector('.contact-form'),scroll=r.node.scrollTop;r.node.replaceChildren(small,title);r.node.insertAdjacentHTML('beforeend',section.variants[mobile?'mobile':'desktop']);expandChildLinks(r.node);if(form)r.node.append(form);r.node.scrollTop=scroll;r.variantMobile=mobile;}hydrate();}
mobileMedia.addEventListener('change',()=>{refreshResponsiveContent();setSettingsOpen(false);});
function hydrate(){alignImages(readings);readings.querySelectorAll('a').forEach(a=>{if(!a.hasAttribute('data-atlas-link')){a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('data-new-tab','');a.removeAttribute('download');if(!a.querySelector('.external-link-symbol'))a.insertAdjacentHTML('beforeend',`<svg class="external-link-symbol" aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16"><path d="M6 3H2v11h11v-4M9 2h5v5M7 9l7-7" fill="none" stroke="#f2e5ce" stroke-width="2"/></svg>`);}});readings.querySelectorAll('[data-asset]').forEach(img=>{if(assets[img.dataset.asset])img.src=assets[img.dataset.asset];});readings.querySelectorAll('[data-download]').forEach(a=>{a.href=assets[a.dataset.download]||'#';});}
function mountContactForm(node){
 const contactConfig=JSON.parse(document.querySelector('#wac-config')?.textContent||'{}');
 const form=document.createElement('form');form.className='contact-form';form.innerHTML=`<label>Name (optional)<input name="name" autocomplete="name" maxlength="100"></label><label><input name="reply" type="checkbox"> I’d like a reply</label><label>Email <span class="email-hint">(optional)</span><input name="email" type="email" autocomplete="email" maxlength="254"></label><label>Message (required)<textarea name="message" required maxlength="5000" rows="6"></textarea></label><div class="contact-trap" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div><p class="contact-result" role="status" aria-live="polite" tabindex="-1"></p><button type="submit">Send message</button> <button type="button" class="contact-another" hidden>Write another message</button>`;
 node.append(form);const reply=form.elements.reply,email=form.elements.email,result=form.querySelector('.contact-result'),send=form.querySelector('[type=submit]'),another=form.querySelector('.contact-another');let pending=false,sent=false,token=null,tokenTime=0;
 reply.addEventListener('change',()=>{email.required=reply.checked;form.querySelector('.email-hint').textContent=reply.checked?'(required for a reply)':'(optional)';});
 async function request(url,options={}){const response=await fetch(url,{cache:'no-store',credentials:'same-origin',...options,signal:AbortSignal.timeout(15000)});let body;try{body=await response.json();}catch{throw new Error('The website did not return a response. Your text is preserved. Please try again.');}if(!response.ok)throw new Error(body.message||'Your message could not be accepted. Please try again.');return body;}
 async function getToken(){if(!token){const body=await request(contactConfig.tokenEndpoint);token=body.token;tokenTime=Date.now();}return token;}
 form.addEventListener('submit',async e=>{e.preventDefault();if(pending||sent||!form.reportValidity())return;if(!form.elements.message.value.trim()){form.elements.message.setCustomValidity('Enter a message.');form.elements.message.reportValidity();return;}pending=true;send.disabled=true;result.setAttribute('role','status');result.textContent='Sending your message…';try{
  if(!contactConfig.contactEndpoint)throw new Error('This static preview has no mail endpoint. Use the email link, or open the local WordPress preview to test the form.');
  await getToken();const wait=Math.max(0,2100-(Date.now()-tokenTime));if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
  const body=await request(contactConfig.contactEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,name:form.elements.name.value,email:email.value,reply:reply.checked,message:form.elements.message.value,website:form.elements.website.value})});
  result.textContent=body.message;sent=true;another.hidden=false;result.focus({preventScroll:true});
 }catch(error){token=null;result.setAttribute('role','alert');result.textContent=error.name==='TimeoutError'?'The request timed out. Your text is preserved. Retry this message; duplicate submissions are checked by the server.':error.message;result.focus({preventScroll:true});}finally{pending=false;send.disabled=sent;}});
 form.elements.message.addEventListener('input',()=>form.elements.message.setCustomValidity(''));
 another.addEventListener('click',()=>{form.reset();email.required=false;form.querySelector('.email-hint').textContent='(optional)';sent=false;token=null;send.disabled=false;another.hidden=true;result.textContent='';form.elements.name.focus();});
}
async function unpack(){for(const [key,a]of Object.entries(data.assets)){if(a.url){assets[key]=a.url;continue;}const bytes=Uint8Array.from(atob(a.gzip),c=>c.charCodeAt(0)),stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));assets[key]=URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type:a.mime}));}hydrate();}
// Each section gets one island; child-page connections add routes, never proxy islands.
const terrain=[];
// Merge geological lobes into one coastline before rendering shared terraces.
function joinedCoast(lobes){
 const step=10,min=-520,count=105,values=new Float32Array(count*count),level=.55;
 for(let y=0;y<count;y++)for(let x=0;x<count;x++){const px=min+x*step,py=min+y*step;values[y*count+x]=lobes.reduce((v,l)=>v+Math.exp(-((px-l.x)**2+(py-l.y)**2)/(l.r*l.r*.65)),0);}
 const edges=new Map(),coords=new Map(),key=p=>p.x.toFixed(4)+','+p.y.toFixed(4);
 function connect(a,b){const ka=key(a),kb=key(b);coords.set(ka,a);coords.set(kb,b);if(!edges.has(ka))edges.set(ka,[]);if(!edges.has(kb))edges.set(kb,[]);edges.get(ka).push(kb);edges.get(kb).push(ka);}
 for(let y=0;y<count-1;y++)for(let x=0;x<count-1;x++){
  const cs=[{x:min+x*step,y:min+y*step,v:values[y*count+x]},{x:min+(x+1)*step,y:min+y*step,v:values[y*count+x+1]},{x:min+(x+1)*step,y:min+(y+1)*step,v:values[(y+1)*count+x+1]},{x:min+x*step,y:min+(y+1)*step,v:values[(y+1)*count+x]}],hits=[];
  for(let i=0;i<4;i++){const a=cs[i],b=cs[(i+1)%4];if((a.v>=level)!==(b.v>=level)){const t=(level-a.v)/(b.v-a.v);hits.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}}
  for(let i=0;i+1<hits.length;i+=2)connect(hits[i],hits[i+1]);
 }
 const visited=new Set(),loops=[];
 for(const start of edges.keys()){
  if(visited.has(start))continue;const points=[];let at=start,previous=null;
  while(at&&!visited.has(at)){visited.add(at);points.push(coords.get(at));const next=edges.get(at).find(k=>k!==previous);previous=at;at=next;}
  if(points.length>8)loops.push(points);
 }
 const area=pts=>Math.abs(pts.reduce((v,p,i)=>{const q=pts[(i+1)%pts.length];return v+p.x*q.y-q.x*p.y;},0));
 return loops.sort((a,b)=>area(b)-area(a))[0];
}
for(const stop of Object.values(stops)){
 let seed=hash(stop.seed+':joined-mainland');const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const lobes=[{x:0,y:0,r:130+rand()*40}],count=3+Math.floor(rand()*5);
 for(let i=0;i<count;i++){
  for(let attempt=0;attempt<100;attempt++){
   const parent=lobes[Math.floor(rand()*lobes.length)],angle=rand()*Math.PI*2,r=90+rand()*55,d=parent.r*.75+rand()*35;
   const x=parent.x+Math.cos(angle)*d,y=parent.y+Math.sin(angle)*d;
   if(Math.hypot(x,y)>240)continue;lobes.push({x,y,r});break;
  }
 }
 const coast=joinedCoast(lobes);if(!coast)throw new Error('Unable to contour mainland '+stop.id);
 function addLand(points,kind,height,tone){
  const pts=points.map(p=>({x:stop.x+p.x,y:stop.y+p.y})),rx=Math.max(...points.map(p=>Math.abs(p.x))),ry=Math.max(...points.map(p=>Math.abs(p.y)));
  terrain.push({page:stop.page,stop:stop.id,x:stop.x,y:stop.y,pts,height,tone,rx,ry,kind});
 }
 addLand(coast,'mainland',24+rand()*25,1);
 const reach=Math.max(...coast.map(p=>Math.hypot(p.x,p.y))),islets=[],isletCount=2+Math.floor(rand()*3);
 for(let i=0;i<isletCount;i++){
  const radius=32+rand()*28,phase=Array.from({length:3},()=>rand()*Math.PI*2),aspect=.88+rand()*.24,turn=rand()*Math.PI*2;
  const local=Array.from({length:48},(_,j)=>{const a=j/48*Math.PI*2,f=1+.12*Math.sin(2*a+phase[0])+.07*Math.sin(3*a+phase[1])+.04*Math.sin(5*a+phase[2]),x=Math.cos(a)*radius*f*aspect,y=Math.sin(a)*radius*f/aspect;return {x:x*Math.cos(turn)-y*Math.sin(turn),y:x*Math.sin(turn)+y*Math.cos(turn)};});
  const bound=Math.max(...local.map(p=>Math.hypot(p.x,p.y)));
  for(let attempt=0;attempt<120;attempt++){
   const a=rand()*Math.PI*2,d=reach*1.13+bound*1.13+90+rand()*90,x=Math.cos(a)*d,y=Math.sin(a)*d;
   if(islets.some(p=>Math.hypot(x-p.x,y-p.y)<bound+p.r+60))continue;
   if(Object.values(stops).some(s=>s.id!==stop.id&&Math.hypot(stop.x+x-s.x,stop.y+y-s.y)<bound+380))continue;
   const pts=local.map(p=>({x:stop.x+x+p.x,y:stop.y+y+p.y}));
   terrain.push({page:stop.page,stop:stop.id,x:stop.x+x,y:stop.y+y,pts,height:8+rand()*12,tone:0,rx:Math.max(...local.map(p=>Math.abs(p.x))),ry:Math.max(...local.map(p=>Math.abs(p.y))),kind:'islet'});
   islets.push({x,y,r:bound});break;
  }
 }
}
terrain.sort((a,b)=>a.y-b.y);
// Static decoration is seeded once, independent of the terrain RNG and navigation.
const cottages=new Map(),boats=[];
for(const t of terrain){const seed=hash(t.x+','+t.y);if(t.rx<95||t.ry<48||seed%3)continue;cottages.set(t,Array.from({length:2+seed%2},(_,i)=>({x:t.x+(i-1)*27,y:t.y-6+(i%2)*12})));}
for(const node of Object.values(layout.nodes)){
 for(let attempt=0;attempt<18;attempt++){const seed=hash(worldSeed+':'+node.id+':boat:'+attempt),a=(seed%6283)/1000,r=420+seed%210,x=node.x+Math.cos(a)*r,y=node.y+Math.sin(a)*r;
  if(layout.boxes.some(b=>x+45>b.x1&&x-45<b.x2&&y+45>b.y1&&y-45<b.y2))continue;
  if(terrain.some(t=>Math.abs(x-t.x)<t.rx*1.15+45&&y>t.y-t.ry*1.15-45&&y<t.y+t.ry*1.15+t.height+45))continue;
  if(routes.some(route=>route.points.some(p=>Math.hypot(x-p.x,y-p.y)<45)))continue;
  boats.push({x,y,angle:(seed%5-2)*.12});break;
 }
}
const cottageWall=new Path2D('M -11 0 L 11 0 L 11 -18 L -11 -18 Z'),cottageRoof=new Path2D('M -15 -18 L 0 -31 L 15 -18 Z');
const boatHull=new Path2D('M -24 0 Q 0 20 24 0 Z'),boatSail=new Path2D('M 0 -30 L 0 -3 L 18 -3 Z');
function staticCottages(t){if(camera.z<.16)return;for(const c of cottages.get(t)||[]){const q=project(c);ctx.save();ctx.translate(q.x,q.y);ctx.scale(camera.z,camera.z);ctx.fillStyle='#dfc89e';ctx.fill(cottageWall);ctx.fillStyle='#794b36';ctx.fill(cottageRoof);ctx.fillStyle='#44382a';ctx.fillRect(-2,-10,5,10);ctx.restore();}}
function staticBoats(){if(camera.z<.16)return;for(const b of boats){const q=project(b);if(q.x< -30||q.x>W+30||q.y< -30||q.y>H+30)continue;ctx.save();ctx.translate(q.x,q.y);ctx.scale(camera.z,camera.z);ctx.rotate(b.angle);ctx.fillStyle='#ae8052';ctx.fill(boatHull);ctx.fillStyle='#ddccb0';ctx.fill(boatSail);ctx.strokeStyle='#b4a17b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(0,-34);ctx.stroke();ctx.restore();}}
function shoreline(t){if(camera.z<.12)return;ctx.beginPath();t.pts.forEach((v,i)=>{const q=project({x:t.x+(v.x-t.x)*1.13,y:t.y+(v.y-t.y)*1.13+t.height+3});if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);});ctx.closePath();ctx.strokeStyle='#365960';ctx.lineWidth=Math.max(1,9*camera.z);ctx.stroke();ctx.strokeStyle='#92aaa37a';ctx.lineWidth=Math.max(.7,2.5*camera.z);ctx.stroke();}
function drawRoute(r,color,width){ctx.beginPath();r.points.forEach((p,i)=>{const q=project(p);if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke();}
function draw(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--reading-background').trim()||'#172b31';ctx.fillRect(0,0,W,H);const space=200*camera.z;if(space>14){ctx.fillStyle='#90b4b31a';for(let x=((W/2-camera.x*camera.z)%space+space)%space;x<W;x+=space)for(let y=((H/2-camera.y*camera.z)%space+space)%space;y<H;y+=space)ctx.fillRect(x,y,1,1);}
 for(const t of terrain){const p=project(t);if(p.x+t.rx*camera.z*1.13<0||p.x-t.rx*camera.z*1.13>W||p.y+(t.ry*1.13+t.height+3)*camera.z<0||p.y-t.ry*camera.z*1.13>H)continue;shoreline(t);const colors=t.tone?['#63482d','#8b6844','#b08b59']:['#593c29','#805637','#ad7d50'];for(let layer=3;layer>=0;layer--){ctx.beginPath();t.pts.forEach((v,i)=>{const q=project({x:t.x+(v.x-t.x)*(1+layer*.03),y:t.y+(v.y-t.y)*(1+layer*.03)+layer*t.height/3});if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});ctx.closePath();ctx.fillStyle=colors[layer===0?2:layer===1?1:0];ctx.fill();ctx.strokeStyle='#e6c08828';ctx.lineWidth=.6;ctx.stroke();}for(const scale of [.8,.58]){ctx.beginPath();t.pts.forEach((v,i)=>{const q=project({x:t.x+(v.x-t.x)*scale,y:t.y+(v.y-t.y)*scale});if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});ctx.closePath();ctx.strokeStyle='#e6c08830';ctx.stroke();}staticCottages(t);}
 staticBoats();
 ctx.save();routes.forEach(r=>{const stop=stops[current],area=view==='area'&&!trip,parentEdge=r.to===current;drawRoute(r,area&&parentEdge?'#df8b73':r.kind==='page'?'#c79d665f':'#cfa97088',area&&parentEdge?2.6:1.2);});if(trip&&!trip.air)drawRoute(trip.route,'#f1ce91',2);ctx.restore();
 if(view!=='overview'&&!trip?.air){const q=project(trip?trip.position:stops[current]);ctx.beginPath();ctx.arc(q.x,q.y,6,0,Math.PI*2);ctx.fillStyle='#ffe0a5';ctx.fill();ctx.beginPath();ctx.arc(q.x,q.y,12,0,Math.PI*2);ctx.strokeStyle='#edc38b';ctx.stroke();}positionElements();labelLeaders();}
function resize(){clearTimeout(settingsCloseTimer);if(W!==world.clientWidth)world.style.minHeight='';W=world.clientWidth;H=world.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;if(trip){trip.end=trip.destination.kind==='overview'?mapCamera():framed(stops[trip.destination.stop],trip.destination.side);}else camera=view==='overview'?mapCamera():framed(stops[current],side);spreadLabels();draw();}
const jumpToggle=document.querySelector('#jump-toggle'),jumpPanel=document.querySelector('#jump-panel');
function optionsFor(id,depth=0){const p=pages[id];return `<button data-page="${esc(id)}" style="padding-left:${10+depth*16}px">${esc(id===layout.root?'Home':p.title)}</button>`+p.children.map(c=>optionsFor(c,depth+1)).join('');}
jumpPanel.innerHTML=optionsFor(layout.root);
function setJumpOpen(open){jumpToggle.setAttribute('aria-expanded',String(open));jumpPanel.inert=!open;jumpPanel.setAttribute('aria-hidden',String(!open));jumpPanel.classList.toggle('is-open',open);if(!open&&jumpPanel.contains(document.activeElement))jumpToggle.focus();}
jumpToggle.addEventListener('click',()=>setJumpOpen(jumpToggle.getAttribute('aria-expanded')!=='true'));
jumpPanel.addEventListener('click',e=>{if(e.target.closest('button'))setJumpOpen(false);});
document.addEventListener('click',e=>{if(!e.target.closest('.jump'))setJumpOpen(false);});
document.querySelector('.jump').addEventListener('keydown',e=>{const buttons=[...jumpPanel.querySelectorAll('button')],index=buttons.indexOf(document.activeElement);if(e.key==='Escape'){setJumpOpen(false);e.preventDefault();}if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();setJumpOpen(true);const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:e.key==='ArrowDown'?(index+1)%buttons.length:(index<=0?buttons.length:index)-1;buttons[next].focus();}});
document.querySelector('#about').hidden=!pages['About Me'];document.querySelector('#atlas').addEventListener('click',e=>{const link=e.target.closest('a[data-atlas-link]');if(link){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();const dest=readAddress(new URL(link.href).hash);if(dest)go(dest.stop,undefined,dest.anchor);else restoreAddress();return;}const b=e.target.closest('button');if(!b)return;if(b.dataset.branch||b.id==='atlas-branches'){exploreBranch(b.dataset.branch||null);return;}if(b===skip){finish();return;}if(b.id==='overview'){enterOverview();return;}if(b.id==='back'){history.back();return;}if(b.dataset.page){go(b.dataset.page+'#0');return;}if(b.dataset.stop)go(b.dataset.stop);});
const motion=document.querySelector('#motion'),speed=document.querySelector('#speed');motion.checked=settings.motion;speed.value=settings.speed;document.querySelector('output').textContent=settings.speed+'×';function persist(){try{localStorage.setItem('atlas-procedural-settings',JSON.stringify(settings));}catch{}}motion.addEventListener('change',()=>{settings.motion=motion.checked;persist();if(!settings.motion)finish();});speed.addEventListener('input',()=>{const prior=settings.speed;settings.speed=Number(speed.value);if(trip){const now=performance.now(),progress=(now-trip.startTime)/trip.duration;trip.duration*=prior/settings.speed;trip.startTime=now-progress*trip.duration;}document.querySelector('output').textContent=settings.speed+'×';persist();});motionMedia.addEventListener('change',()=>{if(motionMedia.matches){settings.motion=false;motion.checked=false;finish();}});document.addEventListener('keydown',e=>{if(e.key==='Escape')setSettingsOpen(false);});
let pointerStart=null,ignoreDragClick=false;canvas.addEventListener('pointerdown',e=>{pointerStart={x:e.clientX,y:e.clientY};ignoreDragClick=false;});canvas.addEventListener('pointerup',e=>{ignoreDragClick=!!pointerStart&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>6;pointerStart=null;});
canvas.addEventListener('click',e=>{if(ignoreDragClick){ignoreDragClick=false;return;}if(trip||view==='overview')return;const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,center=stops[current].page+'#0';for(const edge of graph.get(center)){if(edge.route.kind!=='page'&&edge.to===current)continue;if(edge.route.points.some(p=>{const q=project(p);return Math.hypot(x-q.x,y-q.y)<18;})){go(edge.to);break;}}});
canvas.setAttribute('aria-label','Atlas. Use labeled islands and routes to travel.');
measureNavigationWidths();document.fonts.ready.then(measureNavigationWidths);
addEventListener('resize',measureNavigationWidths);
new ResizeObserver(resize).observe(world);restoreAddress({initial:true});unpack();
if(new URLSearchParams(location.search).has('checks'))window.atlasCheck={worldSeed,terrainGeometry:()=>terrain.map(t=>({stop:t.stop,kind:t.kind,x:t.x,y:t.y,rx:t.rx,ry:t.ry,points:t.pts})),state:()=>({current,view,side,previous,camera:{...camera},trip:trip?{air:trip.air,multiEdge:trip.multiEdge,duration:trip.duration,position:{...trip.position},destination:trip.destination}:null}),layout,go,enterOverview,routeBetween,measured,sample,cameraSample,framed,terrainBounds:()=>terrain.filter(t=>t.page===stops[current].page).flatMap(t=>t.pts.flatMap(v=>[project({x:t.x+(v.x-t.x)*1.13,y:t.y+(v.y-t.y)*1.13}),project({x:t.x+(v.x-t.x)*1.13,y:t.y+(v.y-t.y)*1.13+t.height+3})]))};

const settingsToggle=document.querySelector('#settings-toggle'),settingsPanel=document.querySelector('#settings-panel');
function setSettingsOpen(open){clearTimeout(settingsCloseTimer);settingsToggle.setAttribute('aria-expanded',String(open));settingsPanel.inert=!open;settingsPanel.setAttribute('aria-hidden',String(!open));settingsPanel.classList.toggle('is-open',open);if(!open&&settingsPanel.contains(document.activeElement))settingsToggle.focus();}
settingsToggle.addEventListener('click',()=>setSettingsOpen(settingsToggle.getAttribute('aria-expanded')!=='true'));




const settingsBox=settingsToggle.closest('.settings');
document.addEventListener('click',e=>{if(!settingsBox.contains(e.target))setSettingsOpen(false);});
settingsBox.addEventListener('pointerenter',()=>clearTimeout(settingsCloseTimer));
settingsBox.addEventListener('pointerleave',e=>{clearTimeout(settingsCloseTimer);if(e.pointerType==='mouse'&&settingsToggle.getAttribute('aria-expanded')==='true')settingsCloseTimer=setTimeout(()=>setSettingsOpen(false),2000);});
settingsBox.addEventListener('keydown',()=>clearTimeout(settingsCloseTimer));
settingsBox.addEventListener('focusin',()=>clearTimeout(settingsCloseTimer));
