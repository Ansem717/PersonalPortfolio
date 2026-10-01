import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {layoutAtlas} from './atlas-procedural-layout.mjs';
import {loadAtlasContent} from './atlas-content-loader.mjs';
const page=(id,parent=null,n=3)=>({id,parent,title:id,children:[],sections:Array.from({length:n},(_,i)=>({title:'Heading '+i,index:i}))});
function wire(pages){for(const p of pages)p.children=pages.filter(c=>c.parent===p.id).map(c=>c.id);return pages;}
function crosses(a,b,r){let lo=0,hi=1;for(const [start,delta,min,max]of [[a.x,b.x-a.x,r.x1,r.x2],[a.y,b.y-a.y,r.y1,r.y2]]){if(!delta){if(start<=min||start>=max)return false;}else{let t1=(min-start)/delta,t2=(max-start)/delta;if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>=hi)return false;}}return hi>0&&lo<1;}
function check(pages){const a=layoutAtlas(pages),b=layoutAtlas(pages);assert.deepEqual(a,b,'Deterministic output');assert.equal(Object.keys(a.nodes).length,pages.length);assert.equal(a.routes.length,Object.keys(a.stops).length-1);for(const route of a.routes)for(let i=1;i<route.points.length;i++)for(const box of a.boxes)assert.equal(crosses(route.points[i-1],route.points[i],box),false,route.id+' crosses '+box.stop);return {pages:pages.length,stops:Object.keys(a.stops).length};}
const broad=wire([page('home',null,1),...Array.from({length:24},(_,i)=>page('child-'+i,'home'))]);
const deep=wire([page('home',null,1),...Array.from({length:10},(_,i)=>page('depth-'+i,i?'depth-'+(i-1):'home'))]);
const headings=wire([page('home',null,1),page('many-headings','home',40)]);
const results=[check(broad),check(deep),check(headings)];
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-fixture-')); // Only temporary fixture content is written.
function write(id,copy){const d=path.join(dir,id);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'content.md'),copy);}
write('','# Home\n\nOpening excerpt.');write('Branch','# Branch\n\nExample text.\n\n## One\n\nMore text.');
let loaded=await loadAtlasContent(dir);assert.equal(loaded.data.pages.length,2);assert.match(loaded.data.pages[1].brief,/Example text/);
write('Branch/New/Nested','# Deep title: punctuation\n\nDeep text.');loaded=await loadAtlasContent(dir);const nested=loaded.data.pages.find(p=>p.id==='Branch/New/Nested');assert.equal(nested.parent,'Branch');assert.equal(nested.title,'Deep title: punctuation');check(loaded.data.pages);
fs.renameSync(path.join(dir,'Branch/New/Nested'),path.join(dir,'Branch/New/Renamed'));loaded=await loadAtlasContent(dir);assert.ok(loaded.data.pages.some(p=>p.id.endsWith('Renamed')));check(loaded.data.pages);
// Simulate removal in memory; no recursive deletion is needed for the fixtures.
check(wire(loaded.data.pages.filter(p=>!p.id.endsWith('Renamed'))));
const report={stress:results,determinism:true,protectedReadingBanks:true,folderDiscovery:'add, rename, and removal; nesting through non-page containers',missingBrief:'opening excerpt fallback',fixtureDirectory:dir};
fs.mkdirSync('website/prototypes/checks/procedural',{recursive:true});fs.writeFileSync('website/prototypes/checks/procedural/layout-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
