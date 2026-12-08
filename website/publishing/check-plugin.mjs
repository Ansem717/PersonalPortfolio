import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url)),website=path.resolve(here,'..'),plugin=path.join(website,'wordpress-plugin/winding-atlas-content'),origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:4186';
const {chromium}=await import(pathToFileURL(path.join(process.env.ATLAS_NODE_MODULES,'playwright/index.mjs')));
await fetch(origin+'/reset-test');
async function ajax(operation,extra={},authenticated=true,nonce='test-nonce'){const f=new FormData();f.set('action','wac_content');f.set('operation',operation);f.set('nonce',nonce);for(const [k,v]of Object.entries(extra))f.set(k,v);const r=await fetch(origin+'/admin-ajax.php',{method:'POST',body:f,headers:authenticated?{cookie:'test-admin=yes'}:{}});return {status:r.status,text:await r.text()};}
assert.equal((await ajax('begin',{},false)).status,403);assert.equal((await ajax('begin',{},true,'wrong')).status,403);
const session=JSON.parse((await ajax('begin')).text).data.session;
for(const relative of ['../bad.md','/bad.md','evil.php.md','folder\\bad.md','.htaccess','bad.php','content.md/../bad.md']){const r=await ajax('file',{session,relative,file:new Blob(['test'])});assert.equal(r.status,400,relative);}
for(const text of ['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>','<?php evil?><svg xmlns="http://www.w3.org/2000/svg"/>']){const r=await ajax('file',{session,relative:'Assets/evil.svg',file:new Blob([text])});assert.equal(r.status,400);}
assert.equal((await ajax('publish',{session,count:'1'})).status,400);
const dirs=[path.join(here,'.test-runtime/folder-one/content'),path.join(here,'.test-runtime/folder-two/content')];
for(const dir of dirs)fs.cpSync(path.join(website,'content'),dir,{recursive:true});
fs.writeFileSync(path.join(dirs[0],'content.md'),fs.readFileSync(path.join(dirs[0],'content.md'),'utf8').replace(/^# .+/m,'# First uploaded title'));
fs.mkdirSync(path.join(dirs[0],'New Test Page'),{recursive:true});fs.writeFileSync(path.join(dirs[0],'New Test Page/content.md'),'# Uploaded new page\n\nThis page came from a folder upload.');
fs.writeFileSync(path.join(dirs[1],'content.md'),fs.readFileSync(path.join(dirs[1],'content.md'),'utf8').replace(/^# .+/m,'# Second uploaded title'));
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
const errors=[],downloads=[];
try{
 const admin=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});await admin.addCookies([{name:'test-admin',value:'yes',url:origin}]);const dashboard=await admin.newPage();dashboard.on('pageerror',e=>errors.push(e.message));
 await dashboard.goto(origin+'/admin');
 async function upload(dir){
  // Edge 122's CDP directory setter returns only top-level files. Supply the browser FileList
  // that a recursive webkitdirectory picker produces, then exercise the real admin upload UI.
  const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
  const selected=walk(dir).map(f=>({relative:'content/'+path.relative(dir,f).replaceAll('\\','/'),name:path.basename(f),bytes:fs.readFileSync(f).toString('base64')}));
  await dashboard.locator('#wac-folder').evaluate((input,selected)=>{const transfer=new DataTransfer();for(const f of selected){const file=new File([Uint8Array.from(atob(f.bytes),c=>c.charCodeAt(0))],f.name);Object.defineProperty(file,'webkitRelativePath',{value:f.relative});transfer.items.add(file);}input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));},selected);
  await dashboard.locator('#wac-upload').click();await dashboard.waitForFunction(()=>document.querySelector('#wac-upload').disabled===false,{},{timeout:60000});const message=await dashboard.locator('#wac-status').textContent();assert.match(message,/Content updated/,message+' '+await dashboard.locator('#wac-details').textContent());
 }
 await upload(dirs[0]);await dashboard.reload();const articleVisibility=dashboard.locator('select[data-page="home"][data-anchor="how-i-built-this-website"]');assert.equal(await articleVisibility.inputValue(),'draft');await articleVisibility.selectOption('published');await dashboard.waitForFunction(()=>document.querySelector('#wac-status').textContent.includes('visibility saved'));await dashboard.reload();assert.equal(await articleVisibility.inputValue(),'published');await dashboard.locator('#wac-enable').click();await dashboard.waitForFunction(()=>document.querySelector('#wac-enabled').textContent.includes('portfolio enabled'));
 const publicContext=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',acceptDownloads:true});const page=await publicContext.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/?checks');await page.waitForSelector('article.active');let model=await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent));assert.equal(model.pages.find(p=>p.id==='home').title,'First uploaded title');assert.ok(model.pages.some(p=>p.id==='New Test Page'));assert.equal(model.pages.length,24);
 for(const p of model.pages)for(const section of p.sections){await page.evaluate(({id,index})=>atlasCheck.go(id+'#'+index),{id:p.id,index:section.index});await page.waitForFunction(()=>[...document.querySelectorAll('article.active img')].every(i=>i.complete&&i.naturalWidth>0));const links=page.locator('article.active a[data-download]');for(let i=0;i<await links.count();i++){assert.equal(await links.nth(i).getAttribute('target'),'_blank');assert.match(await links.nth(i).getAttribute('rel'),/noopener/);assert.equal(await links.nth(i).getAttribute('download'),null);const key=await links.nth(i).getAttribute('data-download');downloads.push(model.assets[key].name);}}
 assert.equal(new Set(downloads.filter(n=>n.endsWith('.pdf'))).size,5);
 await page.goto(origin+'/?checks#/About%20Me/Producer%20Digest');await page.waitForSelector('article.active');assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me/Producer Digest#0');await page.evaluate(()=>atlasCheck.go('Board Games#0'));await page.goBack();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me/Producer Digest#0');await page.goForward();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Board Games#0');
 await upload(dirs[1]);await dashboard.reload();assert.equal(await articleVisibility.inputValue(),'published');await page.reload();await page.waitForSelector('article.active');model=await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent));assert.equal(model.pages.find(p=>p.id==='home').title,'Second uploaded title');assert.equal(model.pages.length,23);assert.ok(!model.pages.some(p=>p.id==='New Test Page'));assert.ok(model.pages.find(p=>p.id==='home').sections.some(s=>s.anchor==='how-i-built-this-website'));
 await dashboard.locator('#wac-rollback').click();await dashboard.waitForFunction(()=>document.querySelector('#wac-status').textContent.includes('Previous content restored'));await page.reload();await page.waitForSelector('article.active');assert.equal(await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent).pages.find(p=>p.id==='home').title),'First uploaded title');
 const assetsBefore=fs.readFileSync(path.join(plugin,'assets/live-atlas.js'),'utf8');assert.ok(!assetsBefore.includes('First uploaded title'));assert.ok(!assetsBefore.includes('Second uploaded title'));
 await dashboard.locator('#wac-disable').click();await dashboard.waitForFunction(()=>document.querySelector('#wac-enabled').textContent.includes('current theme'));await page.goto(origin);assert.equal(await page.locator('body').textContent(),'Original theme homepage');
 await page.goto(origin+'/wp-json/winding-atlas/v1/content');assert.match((await page.textContent('body')),/First uploaded title/);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(website,'release/plugin-validation.json'),JSON.stringify({php:'8.5.11',harness:'PHP built-in HTTP server with WP API stand-ins; not a real WordPress installation',noRebuildContentUpdates:true,completeFolderReplacementAndDeletedPage:true,rollback:true,adminFolderPickerAndUpload:true,allPagesAndImages:true,pdfNewTabLinks:[...new Set(downloads)],deepLinksHistory:true,authorizationNonceAndTraversalRejection:true,activeSvgRejected:true,homepageEnableDisable:true,errors},null,2));
 console.log('PASS: real PHP folder uploads, live content updates without rebuild, deleted pages, rollback, homepage enable/disable, every page/image, five PDFs, fragment/history and upload authorization/path checks.');
}finally{await browser.close();}

