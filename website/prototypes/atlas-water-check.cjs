const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.join(__dirname,'checks','water-atlas');fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///'+path.join(__dirname,'atlas-water.html').replaceAll('\\','/')+'?checks');
 await page.locator('.ac-reading.is-active').waitFor();await page.waitForTimeout(750);
 const active=()=>page.locator('.ac-reading.is-active');
 const go=async(id)=>{await page.locator('.ac-directory select').first().selectOption(id);await page.waitForTimeout(40);};
 const state=()=>page.evaluate(()=>window.atlasCheck());
 await page.screenshot({path:path.join(out,'fullscreen-home.png')});
 assert.deepEqual(errors,[]);
 await page.locator('[data-action="motion"]').uncheck();
 const ids=await page.locator('.ac-directory select').first().locator('option').evaluateAll(ns=>ns.map(n=>n.value));
 let stops=0;for(const id of ids){await go(id);const opts=await page.locator('[aria-label="Section within this page"] option').evaluateAll(ns=>ns.map(n=>n.value));for(const opt of opts){await page.locator('[aria-label="Section within this page"]').selectOption(opt);await page.waitForTimeout(30);assert.equal(await active().count(),1);assert.match(await active().innerText(),/Lorem ipsum/i);assert.equal(await active().evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');stops++;}const parent=id==='home'?null:(id.includes('/')?id.slice(0,id.lastIndexOf('/')):'home');if(parent){await page.locator('[data-action="back"]').click();assert.equal((await state()).current,parent);}else assert.equal(await page.locator('[data-action="back"]').isDisabled(),true);}
 assert.equal(ids.length,17);assert.equal(stops,45);assert.ok(await page.locator('.ac-reading img').count()>0);assert.ok(await page.locator('.ac-reading img').evaluateAll(ns=>ns.every(n=>n.complete&&n.naturalWidth>0)));
 for(const id of ids){const folder=path.join(__dirname,'../content',id==='home'?'':id);for(const name of ['Assets','content.md','brief.md'])assert.ok(fs.existsSync(path.join(folder,name)),id+'/'+name);}
 // Directly arriving from an unrelated page must still go up to the directory parent.
 await go('About Me');await go('Video Games/WHITESPACE');await page.locator('.ac-marker[data-kind="return"]').click();assert.equal((await state()).current,'Video Games');
 await go('Video Games/WHITESPACE');await active().evaluate(n=>n.scrollTop=220);await go('About Me');await go('Video Games/WHITESPACE');assert.equal(await active().evaluate(n=>n.scrollTop),220);
 await page.locator('[aria-label="Section within this page"]').selectOption('1');await page.locator('[data-action="map"]').click();await page.locator('[data-action="map"]').click();assert.equal((await state()).focus,0);
 await page.screenshot({path:path.join(out,'fullscreen-section.png')});
 const layouts=[];for(const [width,height] of [[1440,900],[1280,720],[1024,768],[760,700],[650,800],[390,844],[320,568]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(100);const bounds=await page.evaluate(()=>{const h=document.querySelector('.ac-header').getBoundingClientRect(),c=document.querySelector('canvas').getBoundingClientRect(),r=document.querySelector('.ac-reading.is-active').getBoundingClientRect();return {outerX:document.documentElement.scrollWidth>innerWidth,outerY:document.documentElement.scrollHeight>innerHeight,header:h.height,bottom:c.bottom,contentBottom:r.bottom,contentRight:r.right};});assert.equal(bounds.outerX,false);assert.equal(bounds.outerY,false);assert.ok(Math.abs(bounds.bottom-height)<2);assert.ok(bounds.contentBottom<=height+1);assert.ok(bounds.contentRight<=width+1);layouts.push({width,height,...bounds});await page.screenshot({path:path.join(out,`fullscreen-${width}.png`)});}
 await page.setViewportSize({width:1440,height:900});await go('home');await page.locator('[data-action="motion"]').check();
 const old=active();const key=await old.getAttribute('data-stop'),left=await old.evaluate(n=>n.getBoundingClientRect().left);const z=(await state()).camera.z;
 await go('Video Games');await page.waitForTimeout(800);const mid=await state();assert.ok(mid.trip.duration>=4500);assert.equal(mid.camera.z,z);const departed=page.locator(`[data-stop="${key}"]`);assert.equal(await departed.evaluate(n=>getComputedStyle(n).opacity),'1');assert.notEqual(await departed.evaluate(n=>n.getBoundingClientRect().left),left);assert.equal(await page.locator('[data-stop="Video Games:0"].is-active').count(),0);
 await page.screenshot({path:path.join(out,'fullscreen-travel.png')});await page.locator('[data-action="skip"]').click();assert.equal((await state()).current,'Video Games');assert.equal(await departed.evaluate(n=>n.classList.contains('is-active')),false);await page.waitForTimeout(800);assert.equal(await active().evaluate(n=>getComputedStyle(n).opacity),'1');assert.equal((await state()).camera.z,z);
 // Let a local journey finish naturally, checking zoom throughout and the arrival fade.
 await page.locator('[data-action="motion"]').uncheck();await go('Video Games/WHITESPACE');await page.locator('[data-action="motion"]').check();await page.locator('[aria-label="Section within this page"]').selectOption('1');
 const samples=[];while((await state()).trip){samples.push((await state()).camera.z);await page.waitForTimeout(250);}assert.ok(samples.length>=12);assert.ok(samples.every(value=>Math.abs(value-z)<1e-10));await page.waitForTimeout(800);assert.equal(await active().evaluate(n=>getComputedStyle(n).opacity),'1');
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-action="back"]').click();assert.equal((await state()).current,'Video Games');assert.equal((await state()).trip,null);
 await go('About Me');await page.waitForTimeout(100);assert.equal(await active().locator('.attachments a').count(),5);const download=page.waitForEvent('download');await active().locator('.attachments a').first().click();assert.match((await download).suggestedFilename(),/\.pdf$/);
 await page.locator('[data-action="map"]').click();await page.screenshot({path:path.join(out,'fullscreen-overview.png')});assert.equal(await page.locator('.ac-marker').count(),17);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({browser:process.env.BROWSER_EXECUTABLE||'Edge',version:browser.version(),pages:ids.length,stops,layouts,errors,parentNavigation:'header and map follow directory parent',content:'world anchored; opaque during travel; fades on arrival; internal scroll retained',motion:'constant zoom sampled through natural arrival; slower travel; skip and reduced motion passed',pdfDownload:'passed'},null,2));console.log('PASS: full-screen layouts, 17 pages/45 stops, parent navigation, world-anchored arrival fades, constant zoom, scroll retention, PDF download.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
