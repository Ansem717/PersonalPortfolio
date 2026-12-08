import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const modules=process.env.ATLAS_NODE_MODULES,origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:4186';
const {chromium}=await import(pathToFileURL(path.join(modules,'playwright/index.mjs')));
const out=path.resolve('website/release/homepage-checks');fs.mkdirSync(out,{recursive:true});
const adminHeaders={cookie:'test-admin=yes','X-WP-Nonce':'test-nonce'};
async function ajax(operation,fields={}){const body=new FormData();body.set('action','wac_content');body.set('nonce','test-nonce');body.set('operation',operation);for(const [k,v]of Object.entries(fields))body.set(k,v);const r=await fetch(origin+'/admin-ajax.php',{method:'POST',body,headers:adminHeaders});const result=await r.json();assert.equal(result.success,true,JSON.stringify(result));return result.data;}
async function manifest(preview=false,headers={}){const r=await fetch(origin+'/wp-json/winding-atlas/v1/content'+(preview?'?atlas_drafts=1':''),{headers});assert.equal(r.status,200);return r.json();}
const root=m=>m.files.find(f=>f.path==='content.md');
await fetch(origin+'/reset-test');await ajax('enable');
assert.doesNotMatch(root(await manifest()).text,/I built this website by directing/);
assert.doesNotMatch(root(await manifest(true)).text,/I built this website by directing/);
assert.doesNotMatch(root(await manifest(true,{cookie:'test-admin=yes'})).text,/I built this website by directing/);
assert.match(root(await manifest(true,adminHeaders)).text,/I built this website by directing/);
await ajax('visibility',{page:'home',anchor:'how-i-built-this-website',status:'published'});
assert.match(root(await manifest()).text,/I built this website by directing/);
await ajax('visibility',{page:'home',anchor:'how-i-built-this-website',status:'draft'});
// Original source path cannot reveal the bundled article; guarded PHP returns no text.
for(const url of ['/wordpress-plugin/winding-atlas-content/initial-content/content.md','/wordpress-plugin/winding-atlas-content/initial-content/content.md.php']){const r=await fetch(origin+url);assert.doesNotMatch(await r.text(),/I built this website by directing|SSBidWlsdA/);}
const token=async()=>{const r=await fetch(origin+'/wp-json/winding-atlas/v1/contact-token');assert.equal(r.status,200);return (await r.json()).token;};
const post=async(p,cookie='')=>{const r=await fetch(origin+'/wp-json/winding-atlas/v1/contact',{method:'POST',headers:{'Content-Type':'application/json',cookie},body:JSON.stringify(p)});return {status:r.status,...await r.json()};};
let t=await token();assert.equal((await post({token:t,message:'Too soon'})).status,400);
await new Promise(r=>setTimeout(r,2100));
assert.equal((await post({token:t,message:''})).status,400);
assert.equal((await post({token:t,message:'reply',reply:true})).status,400);
assert.equal((await post({token:t,message:'spam',website:'filled'})).status,400);
assert.equal((await post({token:t,message:'x'.repeat(5001)})).status,400);
assert.equal((await post({token:t,message:'invalid email',email:'bad'})).status,400);
assert.equal((await post({token:t,message:'invalid type',name:[]})).status,400);
let result=await post({token:t,message:'Backend captured message',name:'Local tester',email:'tester@example.test',reply:true});assert.equal(result.status,200);
assert.equal((await post({token:t,message:'Backend captured message'})).duplicate,true);
t=await token();await new Promise(r=>setTimeout(r,2100));assert.equal((await post({token:t,message:'Backend captured message',name:'Local tester',email:'tester@example.test',reply:true})).duplicate,true);
assert.equal(JSON.parse(fs.readFileSync('website/publishing/.test-runtime/mail.json')).length,1);
result=await post({token:t,message:'Retry after mail error'},'test-mail-mode=fail');assert.equal(result.status,503);
assert.equal((await post({token:t,message:'Retry after mail error'})).status,200);
const statePath='website/publishing/.test-runtime/test-state.json';const state=JSON.parse(fs.readFileSync(statePath));for(const key of Object.keys(state))if(key.startsWith('transient_wac_contact_rate_'))delete state[key];fs.writeFileSync(statePath,JSON.stringify(state));
// Expiring rate limits and duplicate sent markers use the harness transient mechanism.
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
const errors=[],measurements=[];
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/?checks');await page.waitForSelector('article.active');
 assert.match(await page.locator('article.active').textContent(),/Ahoy, matey!/);assert.equal(await page.locator('article.active a[href*="explore-the-atlas"]').count(),1);
 assert.equal(await page.locator('[data-stop="home#2"]').count(),0);
 const model=await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent));assert.equal(model.pages.length,23);
 for(const viewport of [{width:1440,height:900},{width:1024,height:768},{width:901,height:700},{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
  await page.setViewportSize(viewport);
  for(const p of model.pages)for(const section of p.sections){
   await page.evaluate(({id,index})=>atlasCheck.go(id+'#'+index),{id:p.id,index:section.index});await page.waitForTimeout(25);
   const measured=await page.evaluate(()=>{const rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};const map=rect(document.querySelector('.world')),reading=rect(document.querySelector('article.active')),buttons=[...document.querySelectorAll('.marker')].map(n=>({stop:n.dataset.stop,hidden:n.hidden,...rect(n)})),terrain=atlasCheck.terrainBounds();return {map,reading,buttons,terrain,overflow:document.documentElement.scrollWidth>innerWidth,header:rect(document.querySelector('header'))};});
   assert.equal(measured.overflow,false,`${viewport.width} ${p.id} overflow`);
   const outgoing=[...p.children,...(p.parent?[p.parent]:[])].map(id=>id+'#0');
   for(const id of outgoing){const b=measured.buttons.find(b=>b.stop===id);assert.ok(b,`${p.id} section ${section.index} exit ${id}`);assert.equal(b.hidden,false);assert.ok(b.left>=measured.map.left-1&&b.right<=measured.map.right+1&&b.top>=measured.map.top-1&&b.bottom<=measured.map.bottom+1,JSON.stringify({viewport,page:p.id,section:section.index,button:b,map:measured.map}));if(viewport.width<=900)assert.ok(b.height>=44);}
   for(const point of measured.terrain)assert.ok(point.x>=-1&&point.x<=measured.map.width+1&&point.y>=-1&&point.y<=measured.map.height+1,JSON.stringify({viewport,page:p.id,section:section.index,point,map:measured.map}));
   if(viewport.width>900){assert.ok(measured.reading.top>=measured.map.top);assert.ok(measured.reading.right<=viewport.width+1);for(const b of measured.buttons)if(!b.hidden)assert.ok(b.right<=measured.reading.left-20||b.left>=measured.reading.right+20,'label overlaps reading');assert.ok(measured.header.height<100);}
   else assert.ok(measured.reading.top>=measured.map.bottom-1);
   measurements.push({viewport,page:p.id,section:section.anchor,outgoing:outgoing.length});
  }
 }
 await page.setViewportSize({width:1440,height:900});await page.goto(origin+'/?checks#/?section=explore-the-atlas');await page.waitForSelector('article.active');
 await page.locator('.marker[data-stop="About Me#0"]').click();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me#0');await page.goBack();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'home#1');
 for(const [from,to] of [['About Me#1','About Me/Producer Digest#0'],['Video Games/The Maddening Mercy#2','Video Games#0'],['About Me/Producer Digest#1','About Me#0']]){await page.evaluate(from=>atlasCheck.go(from),from);await page.locator(`.marker[data-stop="${to}"]`).click();assert.equal(await page.evaluate(()=>atlasCheck.state().current),to);}
 await page.goto(origin+'/?checks#/?section=how-i-built-this-website');await page.waitForSelector('article.active');assert.equal(await page.evaluate(()=>atlasCheck.state().current),'home#0');assert.ok(await page.locator('#route-error').isVisible());assert.equal(new URL(page.url()).hash,'#/');
 await page.locator('#contact').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Contact Me#0');
 const form=page.locator('.contact-form');await form.locator('[type=submit]').click();assert.ok(await form.locator('[name=message]').evaluate(n=>!n.validity.valid));
 await form.locator('[name=message]').fill('UI captured message');await form.locator('[name=reply]').check();await form.locator('[type=submit]').click();assert.ok(await form.locator('[name=email]').evaluate(n=>n.required&&!n.validity.valid));await form.locator('[name=reply]').uncheck();
 await form.locator('[type=submit]').dblclick();await page.waitForFunction(()=>document.querySelector('.contact-result').textContent.includes('accepted for sending'));
 assert.equal(JSON.parse(fs.readFileSync('website/publishing/.test-runtime/mail.json')).filter(m=>m.body.includes('UI captured message')).length,1);
 await form.locator('.contact-another').click();await context.addCookies([{name:'test-mail-mode',value:'fail',url:origin}]);await form.locator('[name=message]').fill('Text preserved after failure');await form.locator('[type=submit]').click();await page.waitForFunction(()=>document.querySelector('.contact-result').getAttribute('role')==='alert');assert.equal(await form.locator('[name=message]').inputValue(),'Text preserved after failure');
 await context.addCookies([{name:'test-mail-mode',value:'capture',url:origin}]);await form.locator('[type=submit]').click();await page.waitForFunction(()=>document.querySelector('.contact-result').textContent.includes('accepted for sending'));
 await page.screenshot({path:path.join(out,'contact-desktop.png')});
 await page.evaluate(()=>atlasCheck.go('home#1'));await page.screenshot({path:path.join(out,'guide-desktop.png')});
 const slider=page.locator('article.active + .depth-scroll input');await slider.focus();await page.keyboard.press('ArrowDown');assert.ok(await page.locator('article.active').evaluate(n=>n.scrollTop>0));
 await page.locator('#jump-toggle').focus();await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#jump-toggle').getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await page.locator('#jump-toggle').getAttribute('aria-expanded'),'false');
 await page.locator('#overview').click();assert.equal(await page.evaluate(()=>atlasCheck.state().view),'overview');await page.locator('#overview').click();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'home#1');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(100);await page.locator('#mobile-menu').click();await page.locator('#contact').click();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Contact Me#0');assert.equal(await page.locator('#mobile-menu').getAttribute('aria-expanded'),'false');await page.locator('#read-more').click();assert.ok(await page.evaluate(()=>scrollY>100));await page.locator('#back-to-map').click();assert.equal(await page.evaluate(()=>scrollY),0);await page.screenshot({path:path.join(out,'contact-mobile.png'),fullPage:true});
 await page.evaluate(()=>atlasCheck.go('home#1'));await page.screenshot({path:path.join(out,'guide-mobile.png'),fullPage:true});
 // An authenticated preview explicitly includes drafts without changing public status.
 const admin=await browser.newContext({reducedMotion:'reduce'});await admin.addCookies([{name:'test-admin',value:'yes',url:origin}]);const preview=await admin.newPage();preview.on('pageerror',e=>errors.push(e.message));await preview.goto(origin+'/?atlas_preview=1&checks#/?section=how-i-built-this-website');await preview.waitForSelector('article.active');assert.match(await preview.locator('article.active').textContent(),/I built this website by directing/);assert.ok(await preview.locator('.author-preview').isVisible());
 for(let attempt=0;attempt<3;attempt++){const rateToken=await token();await new Promise(r=>setTimeout(r,2100));assert.equal((await post({token:rateToken,message:'Rate-limit test '+attempt})).status,attempt<2?200:429);}
 let challengeLimited=false;for(let i=0;i<31;i++){const r=await fetch(origin+'/wp-json/winding-atlas/v1/contact-token');if(r.status===429){challengeLimited=true;break;}assert.equal(r.status,200);}assert.equal(challengeLimited,true);
 const finalState=JSON.parse(fs.readFileSync(statePath));for(const key of Object.keys(finalState))if(key.startsWith('transient_wac_contact_rate_')||key.startsWith('transient_wac_challenges_'))delete finalState[key];fs.writeFileSync(statePath,JSON.stringify(finalState));
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({harness:'Real PHP with WordPress API stand-ins; no real inbox delivery',sectionViews:measurements.length,publicDraftFiltering:true,authenticatedDraftPreview:true,sourceProtection:true,contactValidationCaptureDuplicateAndFailureRecovery:true,keyboardHistoryReducedMotion:true,errors,measurements},null,2));console.log(`PASS: ${measurements.length} section views, all local terrain/exits, draft access, source protection, contact capture/duplicates/failure recovery, keyboard/history/reduced motion.`);
}finally{await browser.close();}
