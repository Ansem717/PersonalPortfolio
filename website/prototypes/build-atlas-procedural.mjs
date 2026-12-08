import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadAtlasContent} from './atlas-content-loader.mjs';
import {layoutAtlas} from './atlas-procedural-layout.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
export async function buildProcedural({contentRoot=path.resolve(here,'../content'),output=path.join(here,'atlas-procedural.html'),includeDrafts=false}={}){
 const {data,warnings}=await loadAtlasContent(contentRoot,{includeDrafts});const layout=layoutAtlas(data.pages);
 const markup=fs.readFileSync(path.join(here,'atlas-procedural.template.html'),'utf8');
 const js=fs.readFileSync(path.join(here,'atlas-procedural-layout.mjs'),'utf8').replaceAll('export function','function')+'\n'+fs.readFileSync(path.join(here,'atlas-procedural.js'),'utf8');
 const css=fs.readFileSync(path.join(here,'atlas-procedural.css'),'utf8');
 const html=markup.replace('@@CSS@@',css).replace('@@DATA@@',JSON.stringify({...data,layout}).replaceAll('<','\\u003c')).replace('@@JS@@',js);
 fs.writeFileSync(output,html);return {pages:data.pages.length,stops:Object.keys(layout.stops).length,routes:layout.routes.length,warnings,layout};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const r=await buildProcedural();fs.writeFileSync(path.join(here,'atlas-procedural-build-report.json'),JSON.stringify({...r,layout:undefined},null,2));console.log(JSON.stringify({pages:r.pages,stops:r.stops,routes:r.routes,warnings:r.warnings}));}
