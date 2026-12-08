import https from 'node:https';
import {gunzipSync,inflateSync,brotliDecompressSync} from 'node:zlib';
import {chromium} from 'file:///C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const read=url=>new Promise((resolve,reject)=>https.get(url,{headers:{'Accept-Encoding':'identity'}},r=>{const chunks=[];r.on('data',b=>chunks.push(b));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(chunks)}));}).on('error',reject));
if(process.argv.includes('--compression')){
for(const encoding of ['gzip, deflate, br, zstd','gzip, deflate, br','gzip','br','identity']){
for(const suffix of ['', '?atlas_diagnostic=20261001']){
await new Promise(resolve=>https.get('https://andymalik.com/'+suffix,{headers:{'Accept-Encoding':encoding}},r=>{const chunks=[];r.on('data',b=>chunks.push(b));r.on('end',()=>{const raw=Buffer.concat(chunks);let decoded,error;try{decoded=r.headers['content-encoding']==='gzip'?gunzipSync(raw):r.headers['content-encoding']==='br'?brotliDecompressSync(raw):r.headers['content-encoding']==='deflate'?inflateSync(raw):raw;}catch(e){error=e.message;}console.log(JSON.stringify({encoding,suffix,status:r.statusCode,headers:r.headers,bytes:raw.length,leadingHex:raw.subarray(0,12).toString('hex'),decodeError:error,decodedStart:decoded?.toString('utf8').slice(0,80)}));resolve();});}).on('error',e=>{console.log(e.message);resolve();}));
}
}
process.exit(0);
}
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
if(process.argv.includes('--normal')){
try {
const p=await b.newPage({viewport:{width:1440,height:900}});
p.on('pageerror',e=>console.log(JSON.stringify({pageError:e.message})));
p.on('requestfailed',r=>console.log(JSON.stringify({failed:r.url(),error:r.failure()})));
const urls=process.argv.includes('--variants')?['https://www.andymalik.com/','http://andymalik.com/','http://www.andymalik.com/']:Array(3).fill('https://andymalik.com/');
for(const [index,url] of urls.entries()){
const visit=index+1;
try{const response=await p.goto(url,{timeout:30000,waitUntil:'domcontentloaded'});await p.waitForTimeout(8000);console.log(JSON.stringify({visit,url:p.url(),status:response.status(),headers:await response.allHeaders(),view:await p.evaluate(()=>({title:document.title,atlas:!!document.querySelector('#atlas'),loading:document.querySelector('#wac-loading')?.textContent,article:document.querySelector('article.active')?.textContent.slice(0,120),body:getComputedStyle(document.body).backgroundColor}))}));await p.screenshot({path:`website/release/live-normal-${visit}.png`});}catch(e){console.log(JSON.stringify({visit,url,error:e.message}));}
}
}finally{await b.close();}
process.exit(0);
}
try{const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await p.route('**/*',async route=>{const url=route.request().url();if(!url.startsWith('https://andymalik.com/')){await route.abort();return;}try{const r=await read(url);const headers={...r.headers};delete headers['content-encoding'];delete headers['content-length'];delete headers['transfer-encoding'];await route.fulfill({status:r.status,headers,body:r.body});}catch(e){errors.push(url+' '+e.message);await route.abort();}});
await p.goto('https://andymalik.com/?atlas_diagnostic=20261001');await p.waitForTimeout(8000);console.log(JSON.stringify({errors,view:await p.evaluate(()=>{const measure=selector=>{const n=document.querySelector(selector);if(!n)return null;const r=n.getBoundingClientRect(),s=getComputedStyle(n);return {text:n.textContent.slice(0,120),width:r.width,height:r.height,top:r.top,display:s.display,opacity:s.opacity,color:s.color,background:s.backgroundColor,visibility:s.visibility,transform:s.transform};};return {atlas:measure('#atlas'),world:measure('.world'),header:measure('#atlas header'),loading:measure('#wac-loading'),article:measure('article.active'),htmlClass:document.documentElement.className};})}));await p.screenshot({path:'website/release/live-homepage-diagnostic.png'});
}finally{await b.close();}
