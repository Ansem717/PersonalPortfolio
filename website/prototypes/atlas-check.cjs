const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE || 'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1080,height:1150}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///'+path.join(__dirname,'atlas-camera.html').replaceAll('\\','/'));
 const f=page.frameLocator('iframe');await f.locator('.ac-marker').first().waitFor();
 const out=path.join(__dirname,'checks','atlas');fs.mkdirSync(out,{recursive:true});
 const pixels=()=>f.locator('canvas').evaluate(c=>c.toDataURL());
 const start=await pixels();
 await page.screenshot({path:path.join(out,'01-archipelago.png'),fullPage:true});
 await f.locator('.ac-destinations [data-key="0"]').click();
 await f.locator('.ac-travel:not([hidden])').waitFor();
 await page.waitForTimeout(700);
 const middle=await pixels();assert.notEqual(middle,start,'Terrain must move during travel');
 await page.screenshot({path:path.join(out,'02-travel.png'),fullPage:true});
 await f.locator('h1').filter({hasText:/^WHITESPACE$/}).waitFor();
 const arrived=await pixels();assert.notEqual(arrived,middle,'Terrain must continue moving until arrival');
 await page.screenshot({path:path.join(out,'03-crescent.png'),fullPage:true});
 await f.locator('[data-action="motion"]').uncheck();
 await f.locator('.ac-destinations [data-key="1"]').click();
 assert.equal(await f.locator('h1').innerText(),'Design Notes');
 await f.locator('.ac-destinations [data-key="0"]').click();
 assert.match(await f.locator('.ac-status').innerText(),/An iteration/);
 await f.locator('[data-action="back"]').click();
 assert.match(await f.locator('.ac-status').innerText(),/concentric cuts/);
 await f.locator('[data-action="back"]').click();
 assert.equal(await f.locator('h1').innerText(),'WHITESPACE');
 await f.locator('.ac-breadcrumb [data-region="video"]').click();
 const layouts=[];
 for(const [index,title] of [[0,'WHITESPACE'],[1,'Strike Arena: Wasteland'],[2,'The Maddening Mercy'],[3,'Shellturr'],[4,'PCGDungeon']]){
   await f.locator(`.ac-destinations [data-key="${index}"]`).click();
   assert.equal(await f.locator('h1').innerText(),title);
   await page.screenshot({path:path.join(out,`area-${index}.png`),fullPage:true});
   for(const width of [1024,600,390,320]){
     await page.setViewportSize({width,height:1150});
     await page.waitForTimeout(60);
     const bounds=await f.locator('#atlas-camera').evaluate(root=>{
       const labels=[...root.querySelectorAll('.ac-marker:not([hidden])')].map(el=>({name:el.getAttribute('aria-label'),rect:el.getBoundingClientRect()}));
       const overlaps=[];for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){const a=labels[i].rect,b=labels[j].rect;if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)overlaps.push([labels[i].name,labels[j].name]);}
       return {overflow:root.scrollWidth>root.clientWidth+1,visible:labels.length,total:root.querySelectorAll('.ac-marker').length,overlaps};
     });
     layouts.push({title,width,...bounds});assert.equal(bounds.overflow,false,'Horizontal overflow');assert.equal(bounds.overlaps.length,0,'Overlapping terrain buttons: '+JSON.stringify(bounds));
     if(width===390)await page.screenshot({path:path.join(out,`area-${index}-mobile.png`),fullPage:true});
   }
   await page.setViewportSize({width:1080,height:1150});
   await f.locator('.ac-breadcrumb [data-region="video"]').click();
 }
 await f.locator('[data-action="map"]').click();assert.equal(await f.locator('.ac-destinations button').count(),7);
 await f.locator('.ac-destinations [data-key="notes"]').click();assert.equal(await f.locator('h1').innerText(),'Design Notes');
 await f.locator('[data-action="motion"]').check();
 await f.locator('[data-action="back"]').click();await f.locator('[data-action="skip"]').click();assert.equal(await f.locator('h1').innerText(),'WHITESPACE');
 await page.emulateMedia({reducedMotion:'reduce'});await f.locator('[data-action="back"]').click();assert.equal(await f.locator('h1').innerText(),'Video Games');assert.equal(await f.locator('.ac-travel').isVisible(),false);
 assert.deepEqual(errors,[]);
 const report={cameraMovement:'passed: distinct start, mid-path, and arrival frames',nestedNavigation:'passed',localStopsAndReturn:'passed',overviewRouting:'passed',skipAndReducedMotion:'passed',errors,layouts};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
