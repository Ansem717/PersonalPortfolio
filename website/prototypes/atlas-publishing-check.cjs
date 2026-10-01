const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const base='file:///'+path.join(__dirname,'atlas-procedural.html').replaceAll('\\','/')+'?checks';
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>atlasCheck.state());
 await page.goto(base+'#/About%20Me/Producer%20Digest');await page.waitForSelector('article.active');assert.equal((await state()).current,'About Me/Producer Digest#0');assert.equal((await state()).trip,null);
 await page.reload();await page.waitForSelector('article.active');assert.equal((await state()).current,'About Me/Producer Digest#0');
 await page.locator('article.active a[href$="section=example"]').click();assert.equal((await state()).current,'About Me/Producer Digest#1');
 await page.locator('article.active a[data-atlas-link]').click();assert.equal((await state()).current,'Video Games/WHITESPACE#1');assert.ok(await page.locator('article.active').evaluate(n=>n.contains(document.activeElement)));
 await page.goBack();assert.equal((await state()).current,'About Me/Producer Digest#1');await page.goForward();assert.equal((await state()).current,'Video Games/WHITESPACE#1');
 await page.goto(base+'#/Video%20Games/WHITESPACE?section=supporting-detail');assert.equal((await state()).current,'Video Games/WHITESPACE#1');assert.equal(await page.evaluate(()=>document.activeElement.dataset.heading),'supporting-detail');
 await page.locator('#overview').click();assert.equal((await state()).view,'overview');assert.match(page.url(),/view=atlas/);await page.reload();await page.waitForSelector('.overview');assert.equal((await state()).view,'overview');await page.locator('#parent').click();assert.equal((await state()).current,'Video Games/WHITESPACE#1');
 for(const suffix of ['#/Missing','#/About%20Me?section=missing','#/%ZZ']){await page.goto(base+suffix);await page.waitForSelector('#route-error');assert.equal((await state()).current,'home#0');await page.selectOption('select','About Me');assert.equal(await page.locator('#route-error').isVisible(),false);}
 // Every heading in every page is addressable; PDFs and images hydrate.
 const model=await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-data').textContent));
 for(const p of model.pages){for(const section of p.sections){await page.evaluate(({id,index})=>atlasCheck.go(id+'#'+index),{id:p.id,index:section.index});assert.equal((await state()).current,p.id+'#'+section.index);assert.equal(await page.locator('article.active').count(),1);}}
 await page.selectOption('select','About Me');await page.waitForFunction(()=>Array.from(document.querySelectorAll('article.active img')).every(i=>i.complete&&i.naturalWidth>0));
 assert.equal(await page.locator('article.active [data-child]').count(),5);
 await page.selectOption('select','About Me/Producer Digest');await page.evaluate(()=>atlasCheck.go('About Me/Producer Digest#2'));
 const link=page.locator('article.active a[data-download]');await page.waitForFunction(()=>document.querySelector('article.active a[data-download]')?.href.startsWith('blob:'));
 const [download]=await Promise.all([page.waitForEvent('download'),link.click()]);assert.match(download.suggestedFilename(),/Producer/);assert.equal(await download.failure(),null);
 for(const [width,height]of [[1440,900],[390,844],[320,568]]){await page.setViewportSize({width,height});await page.selectOption('select','About Me');await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight));await page.screenshot({path:path.join(__dirname,'checks/procedural',`digests-${width}.png`)});}
 // Keyboard activation of an authored link moves focus into the destination.
 await page.locator('article.active a[data-atlas-link]').first().focus();await page.keyboard.press('Enter');assert.match((await state()).current,/About Me\/.+Digest#0/);
 // History during animated travel must cancel the pending destination.
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'no-preference'});
 await page.locator('summary').click();await page.locator('#motion').check();await page.locator('summary').click();
 const prior=(await state()).current;await page.selectOption('select','Board Games');assert.ok((await state()).trip);assert.match(page.url(),/Board%20Games/);
 await page.goBack();assert.equal((await state()).current,prior);assert.equal((await state()).trip,null);
 await page.goForward();assert.equal((await state()).current,'Board Games#0');assert.equal((await state()).trip,null);
 const ids=await page.locator('[id]').evaluateAll(ns=>ns.map(n=>n.id));assert.equal(ids.length,new Set(ids).size,'Unique DOM IDs');
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(__dirname,'checks/procedural/publishing-report.json'),JSON.stringify({pages:model.pages.length,stops:model.pages.reduce((n,p)=>n+p.sections.length,0),directLinks:true,history:true,refresh:true,invalidDestinations:true,keyboard:true,reducedMotion:true,downloads:true,errors},null,2));
 console.log('PASS: page/heading URLs, refresh, history, invalid destinations, every stop, keyboard focus, reduced motion, digest links, PDF downloads, and mobile containment.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
