import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {loadAtlasContent} from '../prototypes/atlas-content-loader.mjs';
const modules=process.env.ATLAS_NODE_MODULES,origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:4186';
const {chromium}=await import(pathToFileURL(path.join(modules,'playwright/index.mjs')));
const out=path.resolve('website/release/homepage-revision-checks');fs.mkdirSync(out,{recursive:true});
const errors=[],checks=[];
async function ajax(operation,fields={}){const body=new FormData();body.set('action','wac_content');body.set('nonce','test-nonce');body.set('operation',operation);for(const [k,v]of Object.entries(fields))body.set(k,v);const r=await fetch(origin+'/admin-ajax.php',{method:'POST',body,headers:{cookie:'test-admin=yes'}});const result=await r.json();assert.equal(result.success,true,JSON.stringify(result));return result.data;}
// Exercise normal updates, retaining local visibility and Contact Me configuration.
const before=JSON.parse(fs.readFileSync('website/publishing/.test-runtime/test-state.json'));
const root=path.resolve('website/content'),walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(root).filter(file=>!path.basename(file).startsWith('.')&&/\.(md|svg|png|jpe?g|webp|gif|pdf)$/i.test(file)),{session}=await ajax('begin');
for(const file of files)await ajax('file',{session,relative:path.relative(root,file).replaceAll('\\','/'),file:new Blob([fs.readFileSync(file)])});
await ajax('publish',{session,count:String(files.length)});await ajax('enable');
const after=JSON.parse(fs.readFileSync('website/publishing/.test-runtime/test-state.json'));
for(const key of Object.keys(before).filter(k=>/visibility|contact/.test(k)&&!k.startsWith('transient_'))){if(key==='wac_visibility'){for(const [page,sections]of Object.entries(before[key]))for(const [anchor,value]of Object.entries(sections))assert.deepEqual(after[key][page][anchor],value,page+':'+anchor);}else assert.deepEqual(after[key],before[key],key);}
const compiled=await loadAtlasContent(root);assert.deepEqual(compiled.warnings,[]);
const publicManifest=await (await fetch(origin+'/wp-json/winding-atlas/v1/content')).json();
assert.ok(!publicManifest.files.find(f=>f.path==='content.md').text.includes('## How I Built This Website'));
assert.equal((await fetch(origin+'/content/content.md')).status,403);
assert.equal((await fetch(origin+'/wordpress-plugin/winding-atlas-content/initial-content/content.md.php')).status,200);
assert.equal(await (await fetch(origin+'/wordpress-plugin/winding-atlas-content/initial-content/content.md.php')).text(),'');
checks.push('Normal content upload preserves existing settings; public draft filtering and source protection');
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const open=async(hash='')=>{await page.goto(origin+'/?checks'+hash);await page.waitForSelector('article.active');};
 const settle=async()=>{if(await page.evaluate(()=>!!atlasCheck.state().trip)){try{await page.locator('#skip').click({timeout:1000});}catch(error){if(await page.evaluate(()=>!!atlasCheck.state().trip))throw error;}}await page.waitForTimeout(50);};
 const rect=()=>page.locator('article.active').evaluate(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,scroll:n.scrollTop};});
 await open();assert.match(await page.locator('article.active').textContent(),/designer, and educator/);assert.equal(await page.locator('#travel-tip,#travel-help,#dismiss-travel-tip').count(),0);
 // Both guide documents compile identically in local and plugin workflows.
 const model=await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent));
 const normalizedGuides=guides=>Object.fromEntries(Object.entries(guides).map(([key,html])=>[key,html.replace(/data-asset="[^"]+"/g,'data-asset="asset"')]));
 assert.deepEqual(normalizedGuides(model.pages.find(p=>p.id==='home').sections[1].variants),normalizedGuides(compiled.data.pages.find(p=>p.id==='home').sections[1].variants));
 for(const width of [1440,390,844,901,320,1440]){
  await page.setViewportSize({width,height:width===844?390:900});
  await page.evaluate(()=>atlasCheck.go('home#1'));await settle();
  const expected=width<=900?5:6;
  assert.equal(await page.locator('article.active img').count(),expected);
  await page.waitForFunction(()=>[...document.querySelectorAll('article.active img')].every(i=>i.complete&&i.naturalWidth));
  const state=await page.locator('article.active').evaluate(n=>({text:n.textContent,images:[...n.querySelectorAll('img')].map(i=>({side:i.dataset.imageSide,index:i.dataset.imageIndex,width:i.getBoundingClientRect().width,available:n.clientWidth})),overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.equal(state.overflow,false);assert.ok(!/desktop|smaller screens|phone|Got it|Contact Me|browser history/i.test(state.text));
  state.images.forEach((i,index)=>{assert.equal(Number(i.index),index);assert.ok(i.width<=i.available);if(index)assert.notEqual(i.side,state.images[index-1].side);});
  const remembered=state.images.map(i=>i.side);await page.evaluate(()=>atlasCheck.go('home#0'));await settle();await page.evaluate(()=>atlasCheck.go('home#1'));await settle();
  assert.deepEqual(await page.locator('article.active img').evaluateAll(imgs=>imgs.map(i=>i.dataset.imageSide)),remembered);
  await page.screenshot({path:path.join(out,`guide-${width}.png`),fullPage:width<=900});
 }
 checks.push('Desktop/mobile guides, orientation/breakpoint changes, image loading/alternation/stability, compiler parity');
 await page.setViewportSize({width:1440,height:900});await open();
 // The whole Settings container includes its toggle and panel, including the gap.
 await page.locator('#settings-toggle').click();await page.locator('#speed').hover();await page.mouse.move(10,500);await page.waitForTimeout(1100);assert.equal(await page.locator('#settings-toggle').getAttribute('aria-expanded'),'true');
 await page.locator('#speed').hover();await page.waitForTimeout(1100);assert.equal(await page.locator('#settings-toggle').getAttribute('aria-expanded'),'true');
 await page.mouse.move(10,500);await page.waitForTimeout(2100);assert.equal(await page.locator('#settings-toggle').getAttribute('aria-expanded'),'false');
 await page.locator('#settings-toggle').click();await page.locator('#speed').focus();await page.keyboard.press('ArrowLeft');await page.waitForTimeout(2100);assert.equal(await page.locator('#settings-toggle').getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await page.locator('#settings-panel').evaluate(n=>n.inert),true);
 await page.locator('#settings-toggle').click();await page.locator('article.active h2').click();assert.equal(await page.locator('#settings-toggle').getAttribute('aria-expanded'),'false');
 checks.push('Settings outside click, fresh two-second departure timer, re-entry cancellation, keyboard/Escape/inert');
 for(const motion of [true,false]){
  await open();await page.locator('#settings-toggle').click();await page.locator('#motion').setChecked(motion);await page.locator('#settings-toggle').click();
  // Capture the synchronous start of an actual link click, before the next frame.
  await page.evaluate(()=>{document.querySelector('#atlas').addEventListener('click',()=>{const r=document.querySelector('article.active').getBoundingClientRect();window.clickRect={x:r.x,y:r.y,width:r.width};},{once:true});});
  const departure=await rect();await page.locator('article.active a[data-page-travel]').first().click();
  if(motion){const clicked=await page.evaluate(()=>clickRect);assert.ok(Math.abs(clicked.x-departure.x)<.1&&Math.abs(clicked.y-departure.y)<.1);assert.equal(await page.evaluate(()=>atlasCheck.state().trip.multiEdge),false);await settle();}
  assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me#0');
  const arrival=await rect(),worldTop=await page.locator('.world').evaluate(n=>n.getBoundingClientRect().top);assert.equal(arrival.y,worldTop+35);
  const sectionLink=page.locator('article.active a[href*="section=example"]').first();await sectionLink.scrollIntoViewIfNeeded();assert.equal(await sectionLink.getAttribute('target'),null);const tabs=context.pages().length;await sectionLink.click();await settle();assert.equal(context.pages().length,tabs);assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me#1');
  await page.evaluate(()=>atlasCheck.go('Contact Me#0'));await settle();
  // Intercept the external destination so focused verification needs no live third-party site.
  await context.route('**/linkedin.com/**',route=>route.fulfill({body:'External link check'}));
  await context.route('**/www.linkedin.com/**',route=>route.fulfill({body:'External link check'}));
  await page.locator('article.active a[href*="linkedin.com"]').scrollIntoViewIfNeeded();const readingBefore=await rect(),popupPromise=context.waitForEvent('page');await page.locator('article.active a[href*="linkedin.com"]').click();const popup=await popupPromise;await popup.close();assert.deepEqual(await rect(),readingBefore);
 }
 checks.push('Real page/section/external link clicks with motion on/off; no departure or external panel snap; opener isolation');
 // Audit every generated and Markdown hyperlink, including mail and attachments.
 for(const p of model.pages)for(const section of p.sections){await page.evaluate(id=>atlasCheck.go(id),p.id+'#'+section.index);await settle();const links=await page.locator('article.active a').evaluateAll(as=>as.map(a=>({href:a.getAttribute('href'),travel:a.hasAttribute('data-atlas-link'),section:a.hasAttribute('data-section-link'),target:a.target,rel:a.rel,download:a.hasAttribute('download'),symbol:getComputedStyle(a,'::after').content})));for(const a of links){if(!a.section)assert.notEqual(a.symbol,'none');if(!a.travel){assert.equal(a.target,'_blank');assert.match(a.rel,/noopener/);assert.equal(a.download,false);}}}
 checks.push('Portfolio and external hyperlinks have symbols; sections stay in the current view; attachment and mail links request isolated new tabs');
 await open('#/About%20Me');
 const motionCheck=await page.evaluate(()=>{
  const adjacent=atlasCheck.routeBetween('home#0','About Me#0'),distant=atlasCheck.routeBetween('About Me/Producer Digest#0','Video Games/The Maddening Mercy#0'),route=atlasCheck.measured(distant),adj=atlasCheck.measured(adjacent);
  let bounded=0;for(let i=0;i<=200;i++){const p=atlasCheck.sample(route,i/200),q=atlasCheck.cameraSample(route,i/200,true);bounded=Math.max(bounded,Math.hypot(p.x-q.x,p.y-q.y));}
  const joins=distant.map((p,i)=>({p,i})).filter(({p,i})=>i>0&&i<distant.length-1&&Object.values(atlasCheck.layout.stops).some(s=>Math.hypot(s.x-p.x,s.y-p.y)<.01));
  const jumps=joins.map(({i})=>{const d=route.cumulative[i],eps=.05,velocity=(sampler,at)=>{const a=sampler((at-eps)/route.length),b=sampler((at+eps)/route.length);return {x:(b.x-a.x)/(2*eps),y:(b.y-a.y)/(2*eps)};},jump=sampler=>{const a=velocity(sampler,d-.1),b=velocity(sampler,d+.1);return Math.hypot(a.x-b.x,a.y-b.y);};return {raw:jump(u=>atlasCheck.sample(route,u)),smooth:jump(u=>atlasCheck.cameraSample(route,u,true))};});
  return {adjacentEdges:adjacent.edgeCount,distantEdges:distant.edgeCount,bounded,jumps,adjacentExact:[0,.25,.5,.75,1].every(u=>JSON.stringify(atlasCheck.sample(adj,u))===JSON.stringify(atlasCheck.cameraSample(adj,u,false))),endExact:JSON.stringify(atlasCheck.sample(route,1))===JSON.stringify(atlasCheck.cameraSample(route,1,true))};
 });
 assert.equal(motionCheck.adjacentEdges,1);assert.ok(motionCheck.distantEdges>1);assert.equal(motionCheck.adjacentExact,true);assert.equal(motionCheck.endExact,true);assert.ok(motionCheck.bounded<=120);assert.ok(motionCheck.jumps.length>0);for(const j of motionCheck.jumps)assert.ok(j.smooth<.02&&j.smooth<=j.raw+.001,JSON.stringify(j));
 await page.locator('#settings-toggle').click();await page.locator('#motion').check();await page.locator('#settings-toggle').click();
 await page.evaluate(()=>atlasCheck.go('About Me/Producer Digest#0'));await settle();await page.locator('#jump-toggle').click();await page.locator('#jump-panel button[data-page="Video Games/The Maddening Mercy"]').click();assert.equal(await page.evaluate(()=>atlasCheck.state().trip.multiEdge),true);
 await page.waitForTimeout(500);await page.screenshot({path:path.join(out,'distant-travel.png')});await page.evaluate(()=>{document.querySelector('#contact').addEventListener('click',()=>window.beforeRedirect=atlasCheck.state().camera,{once:true});document.querySelector('#atlas').addEventListener('click',()=>window.afterRedirect=atlasCheck.state().camera,{once:true});});await page.locator('#contact').click();assert.deepEqual(await page.evaluate(()=>afterRedirect),await page.evaluate(()=>beforeRedirect));await settle();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Contact Me#0');
 await page.evaluate(()=>atlasCheck.go('About Me#0'));await page.locator('#settings-toggle').click();await page.locator('#speed').focus();await page.keyboard.press('End');await page.locator('#settings-toggle').click();await settle();const framed=await page.evaluate(()=>{const s=atlasCheck.state();return {actual:s.camera,expected:atlasCheck.framed(atlasCheck.layout.stops[s.current],s.side)};});assert.deepEqual(framed.actual,framed.expected);
 await page.goBack();await settle();await page.goForward();await settle();await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#contact').click();assert.equal(await page.evaluate(()=>atlasCheck.state().trip),null);
 checks.push('Adjacent trajectory unchanged; bounded multi-edge camera velocity transitions; real distant travel, redirect, speed, Skip, final framing, history, reduced motion');
 await page.setViewportSize({width:390,height:844});await page.locator('#mobile-menu').click();await page.locator('#overview').click();await page.locator('.marker[data-branch="Video Games"]').click();assert.equal(await page.locator('#atlas-branches').isVisible(),true);await page.locator('#atlas-branches').click();assert.equal(await page.locator('.marker[data-branch="Video Games"]').isVisible(),true);
 await page.locator('#mobile-menu').click();await page.locator('#settings-toggle').click();await page.dispatchEvent('.settings','pointerleave',{pointerType:'touch'});await page.waitForTimeout(2100);assert.equal(await page.locator('#settings-toggle').getAttribute('aria-expanded'),'true');
 checks.push('Mobile Menu/branch controls and touch Settings remain usable');
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({harness:'Local real PHP with WordPress API stand-ins, not hosted WordPress',checks,motionCheck,errors,hostedValidation:'Not performed by Andy; pending'},null,2));console.log('PASS:\n'+checks.join('\n'));
}finally{await browser.close();}
