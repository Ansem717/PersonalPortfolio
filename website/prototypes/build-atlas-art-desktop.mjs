import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildProcedural} from './build-atlas-procedural.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),output=path.join(here,'atlas-art-desktop.html');
await buildProcedural({output});
let html=fs.readFileSync(output,'utf8');
const start=html.indexOf(' for(const t of terrain){const p=project(t);'),end=html.indexOf('\n ctx.save();if(W<=600',start);
if(start<0||end<0)throw Error('Renderer insertion point changed');
const original=html.slice(start,end);
const image=fs.readFileSync(path.join(here,'art-assets/terraced-landform-v1.png')).toString('base64');
const art=`
const terrainPainting=new Image();terrainPainting.src='data:image/png;base64,${image}';terrainPainting.onload=()=>draw();
function drawMaterialTerrain(){
 for(const node of Object.values(layout.nodes)){
  const p=project(node),width=1500*camera.z,height=width*terrainPainting.naturalHeight/terrainPainting.naturalWidth;
  if(p.x+width/2<0||p.x-width/2>W||p.y+height/2<0||p.y-height/2>H)continue;
  ctx.drawImage(terrainPainting,p.x-width/2,p.y-height/2,width,height);
 }
}
`;
html=html.slice(0,start)+` if(terrainPainting.complete&&terrainPainting.naturalWidth&&view!=='overview')drawMaterialTerrain();else {${original}}`+html.slice(end);
html=html.replace('const terrain=[];',art+'\nconst terrain=[];');
const waterStart=html.indexOf("ctx.fillStyle='#392c21';ctx.fillRect(0,0,W,H);const space="),waterEnd=html.indexOf('\n if(terrainPainting.complete',waterStart);
if(waterStart<0||waterEnd<0)throw Error('Water renderer insertion point changed');
html=html.slice(0,waterStart)+`const wash=ctx.createRadialGradient(W*.65,H*.3,0,W*.5,H*.5,Math.max(W,H)*.85);wash.addColorStop(0,'#4b3928');wash.addColorStop(.65,'#30251c');wash.addColorStop(1,'#241d18');ctx.fillStyle=wash;ctx.fillRect(0,0,W,H);`+html.slice(waterEnd);
fs.writeFileSync(output,html);console.log('Built art-only desktop sibling from the unchanged procedural header, content, layout, and navigation.');
