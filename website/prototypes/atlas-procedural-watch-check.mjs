import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-watch-')),source=path.join(dir,'content');fs.mkdirSync(source);fs.writeFileSync(path.join(source,'content.md'),'# Home\n\nExample.');
const child=spawn(process.execPath,['website/prototypes/preview-atlas-procedural.mjs'],{env:{...process.env,ATLAS_CONTENT_ROOT:source,ATLAS_OUTPUT:path.join(dir,'atlas.html'),ATLAS_PORT:'0'},stdio:['ignore','pipe','pipe']});
let output='';child.stdout.on('data',c=>output+=c);child.stderr.on('data',c=>output+=c);
try{
 const url=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{clearInterval(poll);reject(new Error(output));},10000);const poll=setInterval(()=>{const found=output.match(/http:\/\/127\.0\.0\.1:\d+/);if(found){clearTimeout(timeout);clearInterval(poll);resolve(found[0]);}},50);});
 assert.match(await (await fetch(url)).text(),/Example/);
 const abort=new AbortController(),events=await fetch(url+'/events',{signal:abort.signal}),reader=events.body.getReader();await reader.read();
 fs.mkdirSync(path.join(source,'New page'));fs.writeFileSync(path.join(source,'New page/content.md'),'# Fresh destination\n\nNew content.');
 let message='';const timeout=setTimeout(()=>abort.abort(),10000);while(!message.includes('data: reload'))message+=new TextDecoder().decode((await reader.read()).value);clearTimeout(timeout);abort.abort();
 assert.match(await(await fetch(url)).text(),/Fresh destination/);console.log('PASS: adding a temporary content folder rebuilds the atlas and sends browser reload.');
}finally{child.kill();}
