import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {buildProcedural} from './build-atlas-procedural.mjs';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-scale-')),root=path.join(dir,'content'),output=path.join(dir,'atlas.html');
function write(id,content){const d=path.join(root,id);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'content.md'),content);}
write('','# Stress fixture\n\n'+Array.from({length:180},(_,i)=>`Paragraph ${i}: representative long prose with **emphasis**, [a local link](#details), and additional words to fill reading space.`).join('\n\n')+'\n\n## Details\n\nFinal section.');
for(let i=0;i<24;i++)write('Page '+i,'# Arbitrary '+i+'\n\nText.\n\n## Details\n\nMore text.');
let nested='Page 0';for(let i=0;i<10;i++){nested+='/Level '+i;write(nested,'# Nested '+i+'\n\nText.');}
const start=performance.now(),built=await buildProcedural({contentRoot:root,output}),buildMs=Math.round(performance.now()-start);assert.deepEqual(built.warnings,[]);
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const loadStart=performance.now();await page.goto(pathToFileURL(output).href+'?checks');await page.waitForSelector('article.active');const readyMs=Math.round(performance.now()-loadStart);
 const article=page.locator('article.active');assert.ok(await article.evaluate(n=>n.scrollHeight>n.clientHeight*5));await article.evaluate(n=>n.scrollTop=500);await page.evaluate(()=>atlasCheck.go('Page 1#0'));await page.evaluate(()=>atlasCheck.go('home#0'));assert.equal(await article.evaluate(n=>n.scrollTop),500);
 await page.selectOption('select',nested);assert.equal(await page.evaluate(()=>atlasCheck.state().current),nested+'#0');await page.locator('#overview').click();assert.equal(await page.locator('.marker').count(),35);await page.locator('#parent').click();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth));
 const frameMs=await page.evaluate(async()=>{const times=[];let prior=performance.now();for(let i=0;i<20;i++){await new Promise(requestAnimationFrame);const now=performance.now();times.push(now-prior);prior=now;}return times.reduce((a,b)=>a+b,0)/times.length;});
 assert.deepEqual(errors,[]);const report={pages:built.pages,stops:built.stops,buildMs,readyMs,idleFrameIntervalMs:Math.round(frameMs*10)/10,longReading:true,scrollRestoration:true,deepNavigation:true,errors};fs.writeFileSync('website/prototypes/checks/procedural/scale-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close();}
