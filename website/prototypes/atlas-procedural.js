const data=JSON.parse(document.querySelector('#atlas-data').textContent);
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
const travelHelp=document.querySelector('#travel-help'),travelTip=document.querySelector('#travel-tip');let tipSeen=false;try{tipSeen=localStorage.getItem('atlas-camera-tip-seen-right')==='yes';}catch{}
function showTravelHelp(){travelHelp.hidden=false;if(!tipSeen){travelTip.hidden=false;tipSeen=true;try{localStorage.setItem('atlas-camera-tip-seen-right','yes');}catch{}}}
function closeTravelTip(){travelTip.hidden=true;if(!trip)travelHelp.hidden=true;}
document.querySelector('#dismiss-travel-tip').addEventListener('click',closeTravelTip);
const records=new Map(),assets={},planner=createRouter(layout.boxes),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const mobileMedia=matchMedia('(max-width:900px), (max-width:1100px) and (max-height:600px) and (pointer:coarse)');
const isMobile=()=>mobileMedia.matches;
const mobileReading=document.querySelector('#mobile-reading'),backToMap=document.querySelector('#back-to-map'),mobileMenu=document.querySelector('#mobile-menu');
const overviewControls=document.createElement('nav');overviewControls.id='mobile-overview-controls';overviewControls.className='mobile-only';overviewControls.setAttribute('aria-label','Atlas branches');world.append(overviewControls);
let overviewBranch=null,scrollSaveTimer=0,restoringMobileScroll=false;
history.scrollRestoration='manual';
function saveMobileScroll(){if(isMobile()&&!restoringMobileScroll)history.replaceState({...history.state,atlasScroll:scrollY},'');}
function setMobileMenu(open){document.querySelector('header').classList.toggle('mobile-expanded',open);mobileMenu.setAttribute('aria-expanded',String(open));document.querySelector('#mobile-navigation-shell').inert=isMobile()&&!open;}
mobileMenu.addEventListener('click',()=>setMobileMenu(mobileMenu.getAttribute('aria-expanded')!=='true'));
document.querySelector('#mobile-parent').addEventListener('click',parentAction);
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
mobileMedia.addEventListener('change',()=>{mobileComposition();updateMarkers();resize();});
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
let selectedAnchor='',arrivedAnchor='';
function writeAddress(stop,anchor='',overview=false){
 clearTimeout(scrollSaveTimer);saveMobileScroll();
 let hash=address(stops[stop].page,anchor);if(overview)hash+=(hash.includes('?')?'&':'?')+'view=atlas';
 if(location.hash!==hash){const trail=history.state?.atlasTrail||[];history.pushState({atlasTrail:[...trail,location.hash||'#/']},'',hash);}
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
function restoreAddress(){
 clearTimeout(scrollSaveTimer);restoringMobileScroll=true;const savedScroll=history.state?.atlasScroll;overviewBranch=null;
 const dest=readAddress();settleTravelUI();cancelAnimationFrame(raf);trip=null;
 const resolved=dest||{stop:layout.root+'#0',anchor:'',overview:false};
 current=resolved.stop;selectedAnchor=resolved.anchor;arrivedAnchor=selectedAnchor;side=layout.nodes[stops[current].page].side||1;previous={stop:current,side,anchor:selectedAnchor};view=resolved.overview?'overview':'area';
 skip.hidden=true;travelHelp.hidden=true;travelTip.hidden=true;
 showContent();if(view==='overview')for(const {node}of records.values()){node.classList.remove('active');node.inert=true;node.setAttribute('aria-hidden','true');}
 resize();updateHeader();updateMarkers();if(view==='area')focusReading(selectedAnchor);
 document.querySelector('#route-error').hidden=!!dest;
 requestAnimationFrame(()=>{if(isMobile()&&savedScroll!==undefined)scrollTo({top:savedScroll,behavior:'instant'});restoringMobileScroll=false;mobileScrollState();});
}
addEventListener('popstate',restoreAddress);
addEventListener('hashchange',restoreAddress);

const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
function rounded(points){const simple=points.filter((p,i)=>!i||i===points.length-1||(p.x-points[i-1].x)*(points[i+1].y-p.y)!==(p.y-points[i-1].y)*(points[i+1].x-p.x));if(simple.length<3)return simple;const out=[simple[0]];for(let i=1;i<simple.length-1;i++){const a=simple[i-1],b=simple[i],c=simple[i+1],r=Math.min(70,Math.hypot(a.x-b.x,a.y-b.y)/3,Math.hypot(c.x-b.x,c.y-b.y)/3),la=Math.hypot(a.x-b.x,a.y-b.y),lc=Math.hypot(c.x-b.x,c.y-b.y),u={x:b.x+(a.x-b.x)*r/la,y:b.y+(a.y-b.y)*r/la},v={x:b.x+(c.x-b.x)*r/lc,y:b.y+(c.y-b.y)*r/lc};out.push(u);for(let j=1;j<=8;j++){const t=j/8;out.push({x:(1-t)**2*u.x+2*(1-t)*t*b.x+t*t*v.x,y:(1-t)**2*u.y+2*(1-t)*t*b.y+t*t*v.y});}}out.push(simple.at(-1));return out;}
function measured(points){const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));return {points,cumulative,length:cumulative.at(-1)};}
function sample(r,t){if(!r.length)return r.points[0];const d=Math.max(0,Math.min(1,t))*r.length;let lo=1,hi=r.points.length-1;while(lo<hi){const m=(lo+hi)>>1;if(r.cumulative[m]<d)lo=m+1;else hi=m;}const u=(d-r.cumulative[lo-1])/(r.cumulative[lo]-r.cumulative[lo-1]||1),a=r.points[lo-1],b=r.points[lo];return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)};}
const routes=layout.routes.map(r=>({...r,...measured(r.points)})),graph=new Map(Object.keys(stops).map(k=>[k,[]]));routes.forEach(r=>{graph.get(r.from).push({to:r.to,route:r});graph.get(r.to).push({to:r.from,route:r});});
function routeBetween(from,to){if(from===to)return [{x:stops[from].x,y:stops[from].y}];const queue=[from],prev=new Map([[from,null]]);for(let i=0;i<queue.length&&!prev.has(to);i++)for(const edge of graph.get(queue[i]))if(!prev.has(edge.to)){prev.set(edge.to,{from:queue[i],route:edge.route});queue.push(edge.to);}const segments=[];let id=to;while(id!==from){const e=prev.get(id);segments.unshift(e.route.from===e.from?e.route.points:[...e.route.points].reverse());id=e.from;}return segments.flatMap((p,i)=>i?p.slice(1):p);}
function normalZoom(stop=stops[current]){
 if(isMobile())return Math.min(W/1600,H/2400);
 const group=Object.values(stops).filter(s=>s.page===stop.page);
 const reach=Math.max(...group.map(s=>Math.abs(s.y-stop.y)+560));
 return Math.min(W/3500,(H-96)/(2*reach),.55);
}
function framed(stop,dir){const z=normalZoom(stop),px=isMobile()?W/2:W*(dir>0?.22:.78),py=H*.5;return {x:stop.x+(W/2-px)/z,y:stop.y+(H/2-py)/z,z};}
function mapCamera(){const values=Object.values(stops).filter(s=>!isMobile()||!overviewBranch||s.page===overviewBranch||isAncestor(overviewBranch,s.page)),xs=values.map(p=>p.x),ys=values.map(p=>p.y),x1=Math.min(...xs)-1500,x2=Math.max(...xs)+1500,y1=Math.min(...ys)-1300,y2=Math.max(...ys)+1300;return {x:(x1+x2)/2,y:(y1+y2)/2,z:Math.min((W-(isMobile()?100:150))/(x2-x1),(H-(isMobile()?130:100))/(y2-y1))};}
function project(p){return {x:(p.x-camera.x)*camera.z+W/2,y:(p.y-camera.y)*camera.z+H/2};}
function chooseSide(points,target){for(let i=points.length-2;i>=0;i--)if(Math.abs(target.x-points[i].x)>100)return target.x>points[i].x?1:-1;return layout.nodes[target.page].side||1;}
function begin(points,end,destination,air=false){prepareMobileTravel();const sourcePage=trip?.destination.kind==='area'?stops[trip.destination.stop].page:stops[current].page;settleTravelUI();cancelAnimationFrame(raf);const route=measured(points);trip={sourcePage,uiAnimations:new Map(),route,start:{...camera},end,destination,air,startTime:performance.now(),duration:Math.min(4200,1400+Math.sqrt(route.length)*22)/settings.speed,position:{...points[0]}};skip.hidden=false;updateHeader();if(!settings.motion||motionMedia.matches||(route.length<.1&&Math.abs(camera.z-end.z)<.00001)){finish();return;}showTravelHelp();raf=requestAnimationFrame(tick);}
function tick(now){if(!trip)return;const t=Math.min(1,(now-trip.startTime)/trip.duration),u=smooth(t),p=sample(trip.route,u),a=trip.route.points[0],b=trip.route.points.at(-1);syncTravelUI(t);trip.position=p;player=p;camera={x:p.x+mix(trip.start.x-a.x,trip.end.x-b.x,u),y:p.y+mix(trip.start.y-a.y,trip.end.y-b.y,u),z:mix(trip.start.z,trip.end.z,u)};draw();if(t<1)raf=requestAnimationFrame(tick);else finish();}
function finish(){if(!trip)return;const ended=trip;settleTravelUI();trip=null;cancelAnimationFrame(raf);camera={...ended.end};if(ended.destination.kind==='area'){current=ended.destination.stop;side=ended.destination.side;view='area';arrivedAnchor=selectedAnchor;player={...stops[current]};showContent();focusReading(selectedAnchor);}else {view='overview';document.querySelector('#overview').focus({preventScroll:true});}skip.hidden=true;travelHelp.hidden=travelTip.hidden;updateHeader();updateMarkers();draw();}
function go(id,forcedSide,anchor){if(!stops[id])return;selectedAnchor=anchor??pages[stops[id].page].sections[stops[id].index].anchor;document.querySelector('#route-error').hidden=true;writeAddress(id,selectedAnchor);const target=stops[id],wasOverview=view==='overview'||trip?.air;
 const origin=trip?{...trip.position}:{...stops[current]};let points;
 if(wasOverview)points=[{x:camera.x,y:camera.y},{x:target.x,y:target.y}];else if(trip)points=planner(origin,target);else points=routeBetween(current,id);
 const dir=forcedSide??chooseSide(points,target);view='area';begin(points,framed(target,dir),{kind:'area',stop:id,side:dir},wasOverview);updateMarkers();}
function enterOverview(){overviewBranch=null;if(view==='overview'){go(previous.stop,previous.side,previous.anchor);return;}previous={stop:current,side,anchor:arrivedAnchor};writeAddress(current,arrivedAnchor,true);view='overview';for(const {node} of records.values()){node.classList.remove('active');node.inert=true;node.setAttribute('aria-hidden','true');}const end=mapCamera();begin([{x:camera.x,y:camera.y},{x:end.x,y:end.y}],end,{kind:'overview'},true);updateMarkers();}
function parentAction(){if(view==='overview'){go(previous.stop,previous.side,previous.anchor);return;}const stop=stops[trip?.destination.kind==='area'?trip.destination.stop:current],p=pages[stop.page];if(stop.index)go(p.id+'#0');else if(p.parent)go(p.parent+'#0');}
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
function updateHeader(){
 const crumbs=document.querySelector('.breadcrumbs'),before=crumbs.getBoundingClientRect();
 const headerStop=stops[trip?.destination.kind==='area'?trip.destination.stop:current],p=pages[headerStop.page];
 document.title=(view==='overview'?'World Atlas':p.title)+' — Winding Atlas';
 swapHeader(document.querySelector('h1'),view==='overview'?'World Atlas':p.id===layout.root?'Home':p.title);
 document.querySelector('#atlas').classList.toggle('overview',view==='overview');
 const parent=document.querySelector('#parent'),parentPage=headerStop.index?p:pages[p.parent];
 const parentText=view==='overview'?'Return to '+pages[stops[previous.stop].page].title:'↑ '+(parentPage?(parentPage.id===layout.root?'Home':parentPage.title):'Home');
 swapHeader(parent,parentText);parent.disabled=view!=='overview'&&!parentPage;parent.title=parentText;parent.setAttribute('aria-label',parentText);
 const mobileParent=document.querySelector('#mobile-parent');mobileParent.disabled=parent.disabled;mobileParent.setAttribute('aria-label',parentText);mobileParent.title=parentText;mobileScrollState();
 const back=document.querySelector('#back'),last=(history.state?.atlasTrail||[]).at(-1),destination=last===undefined?null:readAddress(last);
 const backText=destination?'← '+locationName(destination):'← Back';back.disabled=!destination;swapHeader(back,backText);back.title=backText;back.setAttribute('aria-label',backText);
 document.querySelector('#overview').textContent=view==='overview'?'Return to area':'View Whole Atlas';
 swapHeader(document.querySelector('#jump-toggle'),(p.id===layout.root?'Home':p.title)+' ▾');
 document.querySelectorAll('#jump-panel button').forEach(b=>b.setAttribute('aria-current',b.dataset.page===p.id?'page':'false'));
 const ancestry=[];let at=p;while(at){ancestry.unshift(at);at=pages[at.parent];}
 swapHeader(crumbs,ancestry.map(c=>`<button data-page="${esc(c.id)}">${esc(c.id===layout.root?'Home':c.title)}</button>`).join('<span>/</span>'),true);
 const after=crumbs.getBoundingClientRect();
 if(!isMobile()&&before.width&&Math.abs(before.x-after.x)>.5)animateHeaderText(crumbs,[{transform:`translateX(${before.x-after.x}px)`},{transform:'translateX(0)'}]);
 document.querySelector('.status').textContent=trip?'Traveling. Use Skip in the upper right to arrive now.':view==='overview'?'Full atlas. Previous area is highlighted.':p.title+' / '+stops[current].title;
}
function exploreBranch(id){
 overviewBranch=id;const end=mapCamera();
 begin([{x:camera.x,y:camera.y},{x:end.x,y:end.y}],end,{kind:'overview'},true);updateMarkers();
}

function routeLabel(route,origin){const points=route.from===origin?route.points:[...route.points].reverse();const r=measured(points);return sample(r,Math.min(.4,300/(r.length||1)));}
function updateMarkers(){const list=[];overviewControls.hidden=!isMobile()||view!=='overview';overviewControls.innerHTML=overviewBranch?`<button id="atlas-branches">← All branches</button><span>${esc(pages[overviewBranch].title)}</span>`:'<span>Choose a branch to explore</span>';if(view==='overview'){for(const p of data.pages){if(isMobile()&&p.id!==(overviewBranch||layout.root)&&p.parent!==(overviewBranch||layout.root))continue;const n=stops[p.id+'#0'],branch=isMobile()&&p.children.length&&p.id!==(overviewBranch||layout.root);list.push({x:n.x,y:n.y,stop:n.id,branch:branch?p.id:'',label:p.title ,kind:p.id===stops[previous.stop].page?'previous':'overview'});}}else if(!trip){const p=pages[stops[current].page],center=p.id+'#0';for(let i=0;i<p.sections.length;i++){const s=stops[p.id+'#'+i];if(s.id!==current)list.push({x:s.x,y:s.y,stop:s.id,label:i?s.title:p.title,kind:i?'section':'parent'});}for(const child of p.children){const edge=routes.find(r=>r.to===child+'#0'&&r.kind==='page'),q=routeLabel(edge,center);list.push({...q,stop:child+'#0',label:'→ '+pages[child].title,kind:'page',edge,origin:center});}if(p.parent&&!stops[current].index){const edge=routes.find(r=>r.to===center&&r.kind==='page'),q=routeLabel(edge,center);list.push({...q,stop:p.parent+'#0',label:'↑ '+pages[p.parent].title,kind:'parent',edge,origin:center});}}

 markers.innerHTML=list.map(m=>`<button class="marker ${m.kind}" ${m.branch?`data-branch="${esc(m.branch)}"`:''} data-stop="${esc(m.stop)}" data-x="${m.x}" data-y="${m.y}">${m.kind==='previous'?'<small>PREVIOUS AREA</small>':''}${esc(m.label)}</button>`).join('');
 spreadLabels();positionElements();}
// Measure every label, including section/parent markers, and reserve a readable gap.
function spreadLabels(){
 const used=[],gap=12;
 if(trip||view==='overview'&&!isMobile())return;
 const bounds=isMobile()?{left:12,right:W-12,top:view==='overview'?100:40,bottom:H-18}:side>0?{left:16,right:W*.46,top:38,bottom:H-20}:{left:W*.54,right:W-16,top:38,bottom:H-20};
 for(const b of markers.children){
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
// If nearest-space placement runs out of room, use measured rows without losing destinations.
function packMobileLabels(bounds){
 let x=bounds.left,y=bounds.top,rowHeight=0;
 for(const b of markers.children){b.hidden=false;const w=b.offsetWidth,h=b.offsetHeight;if(x+w>bounds.right){x=bounds.left;y+=rowHeight+12;rowHeight=0;}const origin=project({x:Number(b.dataset.x),y:Number(b.dataset.y)});b.dataset.dx=x+w/2-origin.x;b.dataset.dy=y+h/2-origin.y;x+=w+12;rowHeight=Math.max(rowHeight,h);}
 const needed=y+rowHeight+24;if(needed>H)world.style.minHeight=needed+'px';
}
function labelLeaders(){if(trip||view==='overview'&&!isMobile())return;ctx.strokeStyle='#c9ab7259';ctx.lineWidth=.8;for(const b of markers.children){if(b.hidden)continue;const dx=Number(b.dataset.dx)||0,dy=Number(b.dataset.dy)||0;if(Math.hypot(dx,dy)<12)continue;const p=project({x:Number(b.dataset.x),y:Number(b.dataset.y)});ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+dx,p.y+dy);ctx.stroke();}}

function positionElements(){for(const b of markers.children){const p=project({x:Number(b.dataset.x),y:Number(b.dataset.y)});p.x+=Number(b.dataset.dx)||0;p.y+=Number(b.dataset.dy)||0;b.style.left=p.x+'px';b.style.top=p.y+'px';b.hidden=!!trip||(!isMobile()&&(p.x<20||p.x>W-20||p.y<28||p.y>H-24));}
 if(isMobile())return;
 for(const {node,anchor,side:dir} of records.values()){const z=normalZoom(stops[node.dataset.stop]);const q=project({x:anchor.x+W*(dir>0?.25:-.75)/z,y:anchor.y+(35-H*.5)/z});node.style.left=q.x+'px';node.style.top=q.y+'px';node.style.transform=`scale(${camera.z/z})`;}

}
function showContent(){for(const [id,{node}]of records){const active=id===current;node.classList.toggle('active',active);node.inert=!active;node.setAttribute('aria-hidden',String(!active));}
 let r=records.get(current);if(!r){const s=stops[current],p=pages[s.page],node=document.createElement('article');node.tabIndex=0;node.dataset.stop=current;node.setAttribute('aria-label',p.title+' / '+s.title);node.innerHTML=`<small>${esc(p.title)} / ${s.index?'SECTION':'ARRIVAL'}</small><h2 id="${esc(p.id+':'+p.sections[s.index].anchor)}" data-heading="${esc(p.sections[s.index].anchor)}" tabindex="-1">${esc(s.title)}</h2>${p.sections[s.index].html}`;node.querySelectorAll('[data-child]').forEach(el=>{const child=pages[el.dataset.child];el.innerHTML=`<a href="${esc(address(child.id))}" data-atlas-link>${esc(child.title)} ↗</a><span class="brief">${child.brief}</span>`;});if(!s.index&&p.attachments.length)node.insertAdjacentHTML('afterbegin','<div class="attachments">'+p.attachments.map(a=>`<a data-download="${a.key}" download="${esc(a.name)}">${esc(a.label)} ↓</a>`).join('')+'</div>');readings.append(node);r={node,anchor:{x:s.x,y:s.y},side};records.set(current,r);hydrate();}r.side=side;r.node.inert=false;r.node.setAttribute('aria-hidden','false');positionElements();void r.node.offsetWidth;r.node.classList.add('active');}
function hydrate(){readings.querySelectorAll('[data-asset]').forEach(img=>{if(assets[img.dataset.asset])img.src=assets[img.dataset.asset];});readings.querySelectorAll('[data-download]').forEach(a=>{a.href=assets[a.dataset.download]||'#';});}
async function unpack(){for(const [key,a]of Object.entries(data.assets)){const bytes=Uint8Array.from(atob(a.gzip),c=>c.charCodeAt(0)),stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));assets[key]=URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type:a.mime}));}hydrate();}
// Each section gets one island; child-page connections add routes, never proxy islands.
const terrain=[];
for(const stop of Object.values(stops)){
 let seed=stop.seed;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function land(dx,dy,rx,ry,height,tone){dx*=1.2;rx*=1.1;const x=stop.x+dx,y=stop.y+dy;if(layout.boxes.some(b=>x+rx>b.x1&&x-rx<b.x2&&y+ry>b.y1&&y-ry<b.y2))return;const pts=[];for(let k=0;k<16;k++){const a=k/16*Math.PI*2,f=.78+rand()*.32;pts.push({x:x+Math.cos(a)*rx*f,y:y+Math.sin(a)*ry*f});}terrain.push({page:stop.page,x,y,pts,height,tone,rx,ry});}
 const shape=seed%5;land(0,0,85+rand()*40,55+rand()*25,20+rand()*15,1);
 for(let j=0;j<7;j++){const a=.6+j*.58+shape*.8,rad=140+j*17;let x=Math.cos(a)*rad,y=Math.sin(a)*rad*.8;
  if(shape===1){x=(j%2?1:-1)*(160+rand()*35);y=-230+j*70;}
  if(shape===2){x=-230+j*70;y=110-j*34+Math.sin(j)*40;}
  land(x,y,60+rand()*70,35+rand()*45,20+rand()*65,j%3===0?1:0);
 }
 for(let j=0;j<10;j++){const a=rand()*Math.PI*2,rad=270+rand()*100;land(Math.cos(a)*rad,Math.sin(a)*rad,14+rand()*25,10+rand()*16,7+rand()*15,0);}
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
function draw(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#1d343b';ctx.fillRect(0,0,W,H);const space=200*camera.z;if(space>14){ctx.fillStyle='#90b4b31a';for(let x=((W/2-camera.x*camera.z)%space+space)%space;x<W;x+=space)for(let y=((H/2-camera.y*camera.z)%space+space)%space;y<H;y+=space)ctx.fillRect(x,y,1,1);}
 for(const t of terrain){const p=project(t);if(p.x<-250||p.x>W+250||p.y<-250||p.y>H+250)continue;shoreline(t);const colors=t.tone?['#63482d','#8b6844','#b08b59']:['#593c29','#805637','#ad7d50'];for(let layer=3;layer>=0;layer--){ctx.beginPath();t.pts.forEach((v,i)=>{const q=project({x:t.x+(v.x-t.x)*(1+layer*.03),y:t.y+(v.y-t.y)*(1+layer*.03)+layer*t.height/3});if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});ctx.closePath();ctx.fillStyle=colors[layer===0?2:layer===1?1:0];ctx.fill();ctx.strokeStyle='#e6c08828';ctx.lineWidth=.6;ctx.stroke();}for(const scale of [.8,.58]){ctx.beginPath();t.pts.forEach((v,i)=>{const q=project({x:t.x+(v.x-t.x)*scale,y:t.y+(v.y-t.y)*scale});if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});ctx.closePath();ctx.strokeStyle='#e6c08830';ctx.stroke();}staticCottages(t);}
 staticBoats();
 ctx.save();routes.forEach(r=>{const stop=stops[current],area=view==='area'&&!trip,parentEdge=r.to===current;if(area&&stop.index&&r.kind==='page'&&r.to===stop.page+'#0')return;drawRoute(r,area&&parentEdge?'#df8b73':r.kind==='page'?'#c79d665f':'#cfa97088',area&&parentEdge?2.6:1.2);});if(trip&&!trip.air)drawRoute(trip.route,'#f1ce91',2);ctx.restore();
 if(view!=='overview'&&!trip?.air){const q=project(trip?trip.position:stops[current]);ctx.beginPath();ctx.arc(q.x,q.y,6,0,Math.PI*2);ctx.fillStyle='#ffe0a5';ctx.fill();ctx.beginPath();ctx.arc(q.x,q.y,12,0,Math.PI*2);ctx.strokeStyle='#edc38b';ctx.stroke();}positionElements();labelLeaders();}
function resize(){if(W!==world.clientWidth)world.style.minHeight='';W=world.clientWidth;H=world.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;if(trip){trip.end=trip.destination.kind==='overview'?mapCamera():framed(stops[trip.destination.stop],trip.destination.side);}else camera=view==='overview'?mapCamera():framed(stops[current],side);spreadLabels();draw();}
const jumpToggle=document.querySelector('#jump-toggle'),jumpPanel=document.querySelector('#jump-panel');
function optionsFor(id,depth=0){const p=pages[id];return `<button data-page="${esc(id)}" style="padding-left:${10+depth*16}px">${esc(id===layout.root?'Home':p.title)}</button>`+p.children.map(c=>optionsFor(c,depth+1)).join('');}
jumpPanel.innerHTML=optionsFor(layout.root);
function setJumpOpen(open){jumpToggle.setAttribute('aria-expanded',String(open));jumpPanel.inert=!open;jumpPanel.setAttribute('aria-hidden',String(!open));jumpPanel.classList.toggle('is-open',open);if(!open&&jumpPanel.contains(document.activeElement))jumpToggle.focus();}
jumpToggle.addEventListener('click',()=>setJumpOpen(jumpToggle.getAttribute('aria-expanded')!=='true'));
jumpPanel.addEventListener('click',e=>{if(e.target.closest('button'))setJumpOpen(false);});
document.addEventListener('click',e=>{if(!e.target.closest('.jump'))setJumpOpen(false);});
document.querySelector('.jump').addEventListener('keydown',e=>{const buttons=[...jumpPanel.querySelectorAll('button')],index=buttons.indexOf(document.activeElement);if(e.key==='Escape'){setJumpOpen(false);e.preventDefault();}if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();setJumpOpen(true);const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:e.key==='ArrowDown'?(index+1)%buttons.length:(index<=0?buttons.length:index)-1;buttons[next].focus();}});
document.querySelector('#about').hidden=!pages['About Me'];document.querySelector('#atlas').addEventListener('click',e=>{const link=e.target.closest('a[data-atlas-link]');if(link){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();const dest=readAddress(new URL(link.href).hash);if(dest)go(dest.stop,undefined,dest.anchor);else restoreAddress();return;}const b=e.target.closest('button');if(!b)return;if(b.dataset.branch||b.id==='atlas-branches'){exploreBranch(b.dataset.branch||null);return;}if(b===skip){finish();return;}if(b.id==='overview'){enterOverview();return;}if(b.id==='parent'){parentAction();return;}if(b.id==='back'){history.back();return;}if(b.dataset.page){go(b.dataset.page+'#0');return;}if(b.dataset.stop)go(b.dataset.stop);});
const motion=document.querySelector('#motion'),speed=document.querySelector('#speed');motion.checked=settings.motion;speed.value=settings.speed;document.querySelector('output').textContent=settings.speed+'×';function persist(){try{localStorage.setItem('atlas-procedural-settings',JSON.stringify(settings));}catch{}}motion.addEventListener('change',()=>{settings.motion=motion.checked;persist();if(!settings.motion)finish();});speed.addEventListener('input',()=>{const prior=settings.speed;settings.speed=Number(speed.value);if(trip){const now=performance.now(),progress=(now-trip.startTime)/trip.duration;trip.duration*=prior/settings.speed;trip.startTime=now-progress*trip.duration;}document.querySelector('output').textContent=settings.speed+'×';persist();});motionMedia.addEventListener('change',()=>{if(motionMedia.matches){settings.motion=false;motion.checked=false;finish();}});document.addEventListener('keydown',e=>{if(e.key==='Escape')setSettingsOpen(false);});
let pointerStart=null,ignoreDragClick=false;canvas.addEventListener('pointerdown',e=>{pointerStart={x:e.clientX,y:e.clientY};ignoreDragClick=false;});canvas.addEventListener('pointerup',e=>{ignoreDragClick=!!pointerStart&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>6;pointerStart=null;});
canvas.addEventListener('click',e=>{if(ignoreDragClick){ignoreDragClick=false;return;}if(trip||view==='overview')return;const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,center=stops[current].index?current:stops[current].page+'#0';for(const edge of graph.get(center)){if(!stops[current].index&&edge.route.kind!=='page')continue;if(edge.route.points.some(p=>{const q=project(p);return Math.hypot(x-q.x,y-q.y)<18;})){go(edge.to);break;}}});
canvas.setAttribute('aria-label','Atlas. Use labeled islands and routes to travel.');
new ResizeObserver(resize).observe(world);restoreAddress();unpack();
if(new URLSearchParams(location.search).has('checks'))window.atlasCheck={worldSeed,state:()=>({current,view,side,previous,camera:{...camera},trip:trip?{air:trip.air,duration:trip.duration,position:{...trip.position},destination:trip.destination}:null}),layout,go,enterOverview,terrainBounds:()=>terrain.filter(t=>t.page===stops[current].page).flatMap(t=>t.pts.flatMap(v=>[project({x:t.x+(v.x-t.x)*1.13,y:t.y+(v.y-t.y)*1.13}),project({x:t.x+(v.x-t.x)*1.13,y:t.y+(v.y-t.y)*1.13+t.height+3})]))};

const settingsToggle=document.querySelector('#settings-toggle'),settingsPanel=document.querySelector('#settings-panel');
function setSettingsOpen(open){settingsToggle.setAttribute('aria-expanded',String(open));settingsPanel.inert=!open;settingsPanel.setAttribute('aria-hidden',String(!open));settingsPanel.classList.toggle('is-open',open);if(!open&&settingsPanel.contains(document.activeElement))settingsToggle.focus();}
settingsToggle.addEventListener('click',()=>setSettingsOpen(settingsToggle.getAttribute('aria-expanded')!=='true'));



