const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});try{
 const page=await browser.newPage({reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4175/atlas-procedural.html?checks');
 for(const width of [901,1024,1280,1440,1920]){await page.setViewportSize({width,height:900});for(const stop of ['About Me#0','About Me/Full Stack Developer Digest#0','Video Games/Strike Arena Wasteland#0','Contact Me#0']){
  await page.evaluate(stop=>atlasCheck.go(stop),stop);await page.waitForTimeout(60);
  const r=await page.evaluate(()=>{const rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};return {header:rect(document.querySelector('header')),path:rect(document.querySelector('h1')),controls:[...document.querySelectorAll('.actions>button,.actions .jump>button,.actions .settings>button')].map(rect),overflow:document.documentElement.scrollWidth>innerWidth};});
  assert.ok(r.header.height<=62,JSON.stringify({width,stop,...r}));assert.equal(r.overflow,false);assert.ok(r.path.width>=32,JSON.stringify({width,stop,...r}));
  for(const b of r.controls){assert.ok(b.top>=r.header.top&&b.bottom<=r.header.bottom);assert.ok(b.right<=width);}
  assert.ok(await page.locator('#back').getAttribute('aria-label'));assert.ok(await page.locator('#parent').getAttribute('aria-label'));
 }}
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#settings-toggle').click();await page.locator('#motion').check();await page.locator('#settings-toggle').click();
 await page.evaluate(()=>atlasCheck.go('About Me/Producer Digest#0'));await page.locator('#skip').click();await page.evaluate(()=>atlasCheck.go('About Me#0'));await page.locator('#skip').click();
 assert.equal(await page.locator('.breadcrumbs [aria-current="page"]').textContent(),'About Me');assert.equal(await page.locator('.breadcrumbs button[data-page="home"]').count(),1);assert.deepEqual(errors,[]);
 console.log('PASS: single-row header at five desktop widths/four pages, visible breadcrumb space, bounded controls, accessible compact labels and interrupted travel.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
