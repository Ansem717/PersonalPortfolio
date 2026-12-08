import assert from 'node:assert/strict';
import {layoutAtlas,hash} from './atlas-procedural-layout.mjs';
const pages=[{id:'root',parent:null,children:['child'],sections:[{title:'Arrival'}]},{id:'child',parent:'root',children:[],sections:[{title:'Arrival'}]}],quadrants=new Set();let lateral=0;
for(let seed=1;seed<=24;seed++){
 const layout=layoutAtlas(pages,hash('direction-'+seed)),route=layout.routes[0],origin=route.points[0],exit=route.points.find(p=>Math.hypot(p.x-origin.x,p.y-origin.y)>=1000);
 assert.ok(exit);const dx=exit.x-origin.x,dy=exit.y-origin.y;quadrants.add((dx>=0?'east':'west')+'-'+(dy>=0?'south':'north'));if(Math.abs(dx)>Math.abs(dy))lateral++;
 assert.deepEqual(route.points[0],{x:layout.stops['root#0'].x,y:layout.stops['root#0'].y});
 assert.deepEqual(route.points.at(-1),{x:layout.stops['child#0'].x,y:layout.stops['child#0'].y});
}
assert.equal(quadrants.size,4);assert.ok(lateral>=4,'east/west departures must remain available');
console.log('PASS: departure angles span all four quadrants, include lateral routes, and retain exact navigation endpoints.');
