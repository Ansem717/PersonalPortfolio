import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {buildProcedural} from './build-atlas-procedural.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),contentRoot=process.env.ATLAS_CONTENT_ROOT||path.resolve(here,'../content'),output=process.env.ATLAS_OUTPUT||path.join(here,'atlas-procedural.html'),clients=new Set();
function reportWarnings(r){for(const w of r.warnings)console.warn(`${w.file}:${w.line}: ${w.type}: ${w.target}`);}
reportWarnings(await buildProcedural({contentRoot,output}));let timer,building=false,queued=false;
async function rebuild(){if(building){queued=true;return;}building=true;try{const r=await buildProcedural({contentRoot,output});reportWarnings(r);console.log(`Rebuilt ${r.pages} pages / ${r.stops} stops`);for(const c of clients)c.write('data: reload\n\n');}catch(e){console.error('Content build failed:',e.message);}finally{building=false;if(queued){queued=false;await rebuild();}}}
fs.watch(contentRoot,{recursive:true},()=>{clearTimeout(timer);timer=setTimeout(rebuild,200);});
const server=http.createServer((req,res)=>{if(req.url==='/events'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive'});res.write(': connected\n\n');clients.add(res);req.on('close',()=>clients.delete(res));return;}if(req.url?.split('?')[0]==='/contrast-samples.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(fs.readFileSync(path.join(here,'contrast-samples.html'),'utf8'));return;}if(req.url!=='/'&&!req.url?.startsWith('/atlas-procedural.html')){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(fs.readFileSync(output,'utf8').replace('</body>',`<script>new EventSource('/events').onmessage=()=>location.reload();</script></body>`));});
const host=process.env.ATLAS_HOST||'127.0.0.1';
server.listen(Number(process.env.ATLAS_PORT??4175),host,()=>console.log('Live atlas preview: http://'+host+':'+server.address().port+' — watches content folders and reloads after rebuilding.'));
