const data=JSON.parse(document.querySelector('#data').textContent),pages=data.pages,byId=Object.fromEntries(pages.map(p=>[p.id,p]));
const map=document.querySelector('#map'),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),pins=document.querySelector('#pins'),article=document.querySelector('article'),menu=document.querySelector('#navigation'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let current=data.root,section=0,overview=false,W=1,H=1,dpr=1,trip=null,raf=0,camera={x:0,y:0,z:1},motion=!reduced.matches;const blobs={},scrolls=new Map();
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
// Cached material sprites are drawn from procedural contour geometry, never external island images.
function makeIsland(seed,index){const c=document.createElement('canvas');c.width=640;c.height=460;const g=c.getContext('2d'),rand=random(seed),phase=rand()*6.28;const outline=[];
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2,r=1+.09*Math.sin(a*3+phase)+.065*Math.sin(a*7+phase*2)+.024*Math.sin(a*15);outline.push({x:Math.cos(a)*235*r,y:Math.sin(a)*127*r});}
 function shape(cx,cy,scale,warp=0){g.beginPath();outline.forEach((p,i)=>{const x=cx+p.x*scale+Math.sin(i*.6+warp)*2,y=cy+p.y*scale;if(i)g.lineTo(x,y);else g.moveTo(x,y);});g.closePath();}
 const light=index===1,red=index===4;const top=light?['#e4d4b2','#b8a17b']:red?['#b87f56','#74452d']:['#af895a','#705137'];
 g.shadowColor='#0b0706bb';g.shadowBlur=32;g.shadowOffsetY=18;shape(320,273,1.06);g.fillStyle='#302217';g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
 for(let layer=23;layer>=0;layer--){const y=198+layer*3.15,s=1+layer*.002+Math.sin(layer*.7)*.009;shape(320,y,s,layer);g.fillStyle=`hsl(${red?24:33} ${red?34:27}% ${20+(23-layer)*.55+(layer%3)*2}%)`;g.fill();g.strokeStyle=layer%3===0?'#e6c28a4a':'#130e0c55';g.lineWidth=1.15;g.stroke();}
 shape(320,198,1);const grad=g.createLinearGradient(120,40,470,330);grad.addColorStop(0,top[0]);grad.addColorStop(1,top[1]);g.fillStyle=grad;g.fill();g.save();g.clip();
 for(let i=0;i<22000;i++){const x=rand()*640,y=rand()*380;g.fillStyle=i%2?'#fff0c815':'#26170e19';g.fillRect(x,y,rand()*1.7+.3,rand()*1.3+.2);}
 for(let contour=0;contour<5;contour++){shape(320,198,.95-contour*.075);g.strokeStyle=light?'#6c523418':'#e9c68723';g.lineWidth=.7;g.stroke();}
 for(let i=0;i<70;i++){const x=rand()*640,y=rand()*380;g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*28-14,y+rand()*5);g.strokeStyle='#251b1012';g.stroke();}g.restore();shape(320,198,1);g.strokeStyle='#f1d5a35c';g.lineWidth=1.2;g.stroke();return c;
}
const positions=[[.28,.73],[.28,.24],[.73,.22],[.74,.49],[.25,.49],[.76,.75]];
const widePositions=[[.27,.73],[.32,.23],[.77,.28],[.70,.54],[.22,.48],[.77,.78]];
const islands=pages.map((p,i)=>({id:p.id,index:i,seed:hash(p.id),sprite:makeIsland(hash(p.id),i),x:0,y:0}));
const point=n=>({x:(n.x-W/2-camera.x)*camera.z+W/2,y:(n.y-H/2-camera.y)*camera.z+H/2});
function targetCamera(id,full=false){const n=islands.find(n=>n.id===id);return full?{x:0,y:0,z:.94}:{x:(n.x-W/2)*.12,y:(n.y-H/2)*.1,z:1.04};}
function render(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 // Faint topographic contours give the water material without obstructing reading.
 for(let i=0;i<17;i++){ctx.beginPath();for(let x=-50;x<W+50;x+=10){const y=H*.55+Math.sin(x/W*4+i*.17)*H*.24+i*8;ctx.lineTo(x,y);}ctx.strokeStyle='#c2a37108';ctx.lineWidth=.6;ctx.stroke();}
 const root=point(islands[0]);for(const n of islands.slice(1)){const p=point(n);ctx.beginPath();ctx.moveTo(root.x,root.y);ctx.bezierCurveTo(root.x+W*.18,root.y-H*.2,p.x-W*.12,p.y+H*.13,p.x,p.y);ctx.strokeStyle=n.id===current?'#e6c17eb0':'#c2a06e48';ctx.lineWidth=n.id===current?1.7:1;ctx.stroke();}
 const size=Math.min(W*.57,H*.51)*camera.z;
 for(const n of [...islands].sort((a,b)=>a.y-b.y)){const p=point(n),s=size*([1.17,1.02,.83,.94,.79,.80][n.index]);ctx.drawImage(n.sprite,p.x-s/2,p.y-s*.31,s,s*460/640);}
 for(const b of pins.children){const p=point(islands[Number(b.dataset.index)]);b.style.left=p.x+'px';b.style.top=(p.y-4)+'px';b.setAttribute('aria-current',String(b.dataset.page===current&&!overview));}
}
function resize(){W=map.clientWidth;H=map.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;islands.forEach((n,i)=>{const arrangement=W>420&&H>450?widePositions:positions;n.x=arrangement[i][0]*W;n.y=arrangement[i][1]*H;});if(trip)finish();camera=targetCamera(current,overview);render();}
function href(id,anchor=''){return '#/'+id.split('/').map(encodeURIComponent).join('/')+(anchor?'?section='+encodeURIComponent(anchor):'');}
function setMenu(open){menu.hidden=!open;document.querySelector('#menu').setAttribute('aria-expanded',String(open));if(open)menu.querySelector('button').focus();else document.querySelector('#menu').focus();}
function hydrate(){article.querySelectorAll('[data-asset]').forEach(n=>{if(blobs[n.dataset.asset])n.src=blobs[n.dataset.asset];});article.querySelectorAll('[data-download]').forEach(n=>n.href=blobs[n.dataset.download]||'#');}
function showContent(anchor=''){
 const p=byId[current],s=p.sections[section];article.style.transform='';article.style.opacity='1';
 article.innerHTML=`<div class="eyebrow">${String(pages.indexOf(p)+1).padStart(2,'0')} / ${esc(p.title)}</div><h1>${esc(section?s.title:p.title)}</h1><label class="section-nav">Read <select aria-label="Section">${p.sections.map((s,i)=>`<option value="${i}" ${i===section?'selected':''}>${esc(i?s.title:'Introduction')}</option>`).join('')}</select></label>${s.html}`;
 article.querySelectorAll('[data-child]').forEach(n=>{const child=byId[n.dataset.child];if(child)n.innerHTML=`<a data-atlas-link href="${href(child.id)}">${esc(child.title)} ↗</a><span class="brief">${child.brief}</span>`;});
 article.querySelectorAll('a[data-atlas-link]').forEach(n=>{const id=n.hash.slice(2).split('?')[0].split('/').map(decodeURIComponent).join('/');if(!byId[id]){n.href='atlas-procedural.html'+n.hash;n.removeAttribute('data-atlas-link');}});
 article.querySelector('select').onchange=e=>navigate(current,Number(e.target.value));
 hydrate();article.scrollTop=scrolls.get(current+'#'+section)||0;
 if(anchor){const node=[...article.querySelectorAll('[data-heading]')].find(n=>n.dataset.heading===anchor);if(node)article.scrollTop=node.offsetTop;}
 document.querySelector('#map-title').textContent=overview?'All six destinations':p.title;document.querySelector('#overview').textContent=overview?'Return to reading':'Region overview';document.querySelector('#back').disabled=current===data.root&&!section;
 document.title=p.title+' — Winding Atlas study';document.querySelector('#status').textContent=p.title+(section?' / '+s.title:'');article.focus({preventScroll:true});
}
function finish(){if(!trip)return;cancelAnimationFrame(raf);const end=trip;trip=null;current=end.id;section=end.section;camera=end.end;document.querySelector('#skip').hidden=true;showContent(end.anchor);if(motion&&!reduced.matches)article.animate([{opacity:0},{opacity:1}],{duration:220});render();}
function navigate(id,index=0,anchor='',historyMode=true){if(!byId[id])return;scrolls.set(current+'#'+section,article.scrollTop);if(trip)cancelAnimationFrame(raf);overview=false;
 const p=byId[id];index=Math.max(0,Math.min(index,p.sections.length-1));anchor=anchor||p.sections[index].anchor;const url=href(id,anchor);if(historyMode&&location.hash!==url)history.pushState(null,'',url);
 menu.hidden=true;document.querySelector('#menu').setAttribute('aria-expanded','false');
 const start={...camera},end=targetCamera(id),old=islands.find(n=>n.id===current),next=islands.find(n=>n.id===id);trip={id,section:index,anchor,start,end,time:performance.now(),dx:(next.x-old.x),dy:(next.y-old.y)};
 if(!motion||reduced.matches||id===current||!historyMode){finish();return;}
 document.querySelector('#skip').hidden=false;
 function tick(now){if(!trip)return;const t=Math.min(1,(now-trip.time)/1100),u=t*t*(3-2*t);camera={x:start.x+(end.x-start.x)*u,y:start.y+(end.y-start.y)*u,z:start.z+(end.z-start.z)*u};
 // Departing content follows its world displacement; replacement happens at arrival.
 article.style.transform=`translate(${-(camera.x-start.x)*camera.z}px,${-(camera.y-start.y)*camera.z}px) scale(${camera.z/start.z})`;render();if(t<1)raf=requestAnimationFrame(tick);else finish();}raf=requestAnimationFrame(tick);
}
function restore(){try{const [route,query='']=location.hash.slice(2).split('?'),id=route?route.split('/').map(decodeURIComponent).join('/'):data.root,anchor=new URLSearchParams(query).get('section')||'',p=byId[id];if(!p)throw Error();navigate(id,anchor?(p.anchors[anchor]??0):0,anchor,false);}catch{navigate(data.root,0,'',false);}}
pins.innerHTML=pages.map((p,i)=>`<button class="pin" data-page="${esc(p.id)}" data-index="${i}" aria-label="${i+1}: ${esc(p.title)}"><span class="number">${String(i+1).padStart(2,'0')}</span><span class="label" aria-hidden="true">${esc(p.title)}</span></button>`).join('');
document.querySelector('#destination-list').innerHTML=pages.map((p,i)=>`<button data-page="${esc(p.id)}"><small>${String(i+1).padStart(2,'0')}</small>${esc(p.title)}</button>`).join('');
document.addEventListener('click',e=>{const p=e.target.closest('[data-page]');if(p)navigate(p.dataset.page);const a=e.target.closest('a[data-atlas-link]');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();const [route,query='']=a.hash.slice(2).split('?'),id=route.split('/').map(decodeURIComponent).join('/'),anchor=new URLSearchParams(query).get('section')||'';navigate(id,anchor?(byId[id].anchors[anchor]??0):0,anchor);}});
document.querySelector('#menu').onclick=()=>setMenu(menu.hidden);document.querySelector('#close-menu').onclick=()=>setMenu(false);document.querySelector('#back').onclick=()=>navigate(section?current:data.root);document.querySelector('#skip').onclick=finish;document.querySelector('#motion').checked=motion;document.querySelector('#motion').onchange=e=>{motion=e.target.checked;if(!motion)finish();};
document.querySelector('#overview').onclick=()=>{if(trip)finish();overview=!overview;camera=targetCamera(current,overview);document.querySelector('#map-title').textContent=overview?'All six destinations':byId[current].title;document.querySelector('#overview').textContent=overview?'Return to reading':'Region overview';render();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)setMenu(false);});addEventListener('popstate',restore);addEventListener('hashchange',restore);reduced.addEventListener('change',()=>{if(reduced.matches)finish();});new ResizeObserver(resize).observe(map);resize();restore();
(async()=>{for(const [key,a]of Object.entries(data.assets)){const bytes=Uint8Array.from(atob(a.gzip),c=>c.charCodeAt(0));blobs[key]=URL.createObjectURL(new Blob([await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()],{type:a.mime}));}hydrate();})();
if(location.search.includes('checks'))window.regionCheck={navigate,state:()=>({current,section,trip:!!trip,overview}),pages:pages.map(p=>p.id)};
