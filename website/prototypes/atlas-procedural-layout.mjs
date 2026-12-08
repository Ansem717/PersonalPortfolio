// Pure, deterministic layout. No page names or authored coordinates.
export function hash(text){let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function layoutAtlas(pages,worldSeed=0){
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
