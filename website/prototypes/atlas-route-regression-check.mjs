import assert from 'node:assert/strict';import {loadAtlasContent} from './atlas-content-loader.mjs';import {layoutAtlas} from './atlas-procedural-layout.mjs';import path from 'node:path';
const {data}=await loadAtlasContent(path.resolve('website/content'));
const seeds=[2184104258,2325947814,2847125286,2307768053,1591291414,2316172747,1715883025,1348828188,4025998966];
function crosses(a,b,r){let lo=0,hi=1;for(const [start,delta,min,max]of [[a.x,b.x-a.x,r.x1,r.x2],[a.y,b.y-a.y,r.y1,r.y2]]){if(!delta){if(start<=min||start>=max)return false;}else{let t1=(min-start)/delta,t2=(max-start)/delta;if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>=hi)return false;}}return hi>0&&lo<1;}
for(const seed of seeds){const a=layoutAtlas(data.pages,seed);assert.equal(a.routes.length,66);for(const r of a.routes)for(let i=1;i<r.points.length;i++)for(const box of a.boxes.filter(b=>{const page=a.stops[b.stop].page;return page!==a.stops[r.from].page&&page!==a.stops[r.to].page;}))assert.equal(crosses(r.points[i-1],r.points[i],box),false,seed+': '+r.id);}
console.log('PASS: nine previously failing seeds generate safely; every route segment avoids other pages\' reading banks.');
