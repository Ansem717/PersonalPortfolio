const readingNodes=new Map(),assetURLs={};let contentKey='',mapFocus=null;
async function unpack(){await Promise.all(Object.entries(data.assets).map(async([key,a])=>{const bytes=Uint8Array.from(atob(a.gzip),c=>c.charCodeAt(0));const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));assetURLs[key]=URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type:a.mime}));}));hydrate();}
function hydrate(){root.querySelectorAll('[data-asset]').forEach(img=>{if(assetURLs[img.dataset.asset])img.src=assetURLs[img.dataset.asset];});root.querySelectorAll('[data-download]').forEach(a=>{a.href=assetURLs[a.dataset.download]||'#';});}
function positionReading(){
 const z=normalZoom(),mobile=W<=650;
 for(const {node,anchor} of readingNodes.values()){
  // The anchor belongs to the island, never to the moving camera.
  const q=project(anchor.x+(mobile?(24-W/2)/z:W*.33/z),anchor.y+(mobile?H*.24:36-H*.49)/z);
  node.style.left=q.x+'px';node.style.top=q.y+'px';node.style.transform=`scale(${camera.z/z})`;
 }
}
function makeReading(p,index){
 const r=regions[p.id],site=index?r.sites.find(s=>s[6]===index&&!s[5]):null,section=p.sections[index];
 const node=document.createElement('article');node.className='ac-reading';node.dataset.stop=p.id+':'+index;node.tabIndex=0;node.setAttribute('aria-label',p.title+' / '+section.title);
 node.innerHTML=`<small>${esc(p.title)} / ${index===0?'ARRIVAL':'SECTION '+index}</small><h2>${esc(section.title)}</h2><div>${section.html}</div>`;
 node.querySelectorAll('[data-child]').forEach(el=>{const c=pagesById[el.dataset.child];el.innerHTML=`<button type="button" data-region="${esc(c.id)}">${esc(c.title)} ↗</button><span class="child-brief">${c.brief}</span>`;});
 if(index===0&&p.attachments.length)node.insertAdjacentHTML('afterbegin','<div class="attachments" aria-label="Résumé downloads">'+p.attachments.map(a=>`<a data-download="${a.key}" download="${esc(a.name)}">${esc(a.label)} ↓</a>`).join('')+'</div>');
 viewport.append(node);hydrate();const entry={node,anchor:{x:r.x+(site?site[1]:0),y:r.y+(site?site[2]:0)}};readingNodes.set(node.dataset.stop,entry);return entry;
}
function updateReading(){
 root.classList.toggle('is-overview',overview);root.classList.toggle('is-traveling',!!trip);
 if(trip)return; // Departing content stays opaque and anchored until arrival.
 const p=pagesById[current],index=focus===null?0:regions[current].sites[focus][6],key=current+':'+index;
 contentKey=key;
 for(const [id,{node}] of readingNodes){const active=!overview&&id===key;node.classList.toggle('is-active',active);node.inert=!active;node.setAttribute('aria-hidden',String(!active));}
 if(!overview){const {node}=readingNodes.get(key)||makeReading(p,index);node.inert=false;node.setAttribute('aria-hidden','false');positionReading();void node.offsetWidth;node.classList.add('is-active');}
 sectionSelect.innerHTML=p.sections.map((s,i)=>`<option value="${i}">${i===0?'Arrival':i+'.'} · ${esc(s.title)}</option>`).join('');sectionSelect.value=String(index);sectionSelect.disabled=overview;
 positionReading();
}
const directory=document.createElement('label');directory.className='ac-directory';
const option=id=>`<option value="${esc(id)}">${esc(id==='home'?'Home':pagesById[id].title)}</option>`;
directory.innerHTML='<span>Pages</span><select aria-label="Go directly to a page">'+option('home')+data.pages.filter(p=>p.parent==='home').map(p=>p.children.length?`<optgroup label="${esc(p.title)}">${option(p.id)}${p.children.map(id=>`<option value="${esc(id)}">　↳ ${esc(pagesById[id].title)}</option>`).join('')}</optgroup>`:option(p.id)).join('')+'</select>';
root.querySelector('.ac-jumps').append(directory);directory.querySelector('select').addEventListener('change',e=>travelTo(e.target.value));
const sectionLabel=document.createElement('label');sectionLabel.className='ac-directory';sectionLabel.innerHTML='<span>Stop</span><select aria-label="Section within this page"></select>';root.querySelector('.ac-jumps').append(sectionLabel);const sectionSelect=sectionLabel.querySelector('select');sectionSelect.addEventListener('change',e=>{const i=Number(e.target.value);if(i===0)goArrival();else lookAt(regions[current].sites.findIndex(s=>s[6]===i&&!s[5]));});
function goArrival(){if(trip)finish();if(overview){returnArea();return;}if(focus===null)return;const points=[...localRoutes.get(current+':'+focus).points].reverse();begin(points,areaCamera(current),regions[current].title,()=>{focus=null;});}
function incoming(){
 if(overview||trip)return null;const r=regions[current];if(!r.parent)return null;
 const edge=routes.find(e=>e.to===current);let points=edge.points;
 if(focus!==null)points=points.concat(localRoutes.get(current+':'+focus).points.slice(1));
 return {route:measured(points),label:regions[r.parent].title,target:{id:r.parent,focus:null}};
}
function reverseArrival(){if(trip)finish();const parent=regions[current].parent;if(parent)travelTo(parent);}
canvas.addEventListener('click',event=>{const entry=incoming();if(!entry)return;const bounds=canvas.getBoundingClientRect(),x=event.clientX-bounds.left,y=event.clientY-bounds.top;if(entry.route.points.some(p=>{const q=project(p.x,p.y);return Math.hypot(x-q.x,y-q.y)<22;}))reverseArrival();});
// Keep focus from remaining on an off-screen departing content control.
root.addEventListener('click',()=>{if(trip&&document.activeElement?.closest('.ac-reading'))root.querySelector('[data-action="skip"]').focus({preventScroll:true});});
unpack();
if(new URLSearchParams(location.search).has('checks'))window.atlasCheck=()=>({camera:{...camera},current,focus,overview,trip:trip?{duration:trip.duration,length:trip.route.length}:null});
