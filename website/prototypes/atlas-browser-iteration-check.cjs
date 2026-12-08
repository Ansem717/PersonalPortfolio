const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4175/atlas-procedural.html?checks');
  await page.waitForTimeout(750);
  assert.equal(await page.evaluate(()=>document.activeElement.tagName),'BODY','plain entry must not focus the reading bank');
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.matches('button')) ,true,'keyboard controls still receive focus');
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [901,1024,1280,1440,1920]){
   await page.setViewportSize({width,height:900});
   await page.waitForTimeout(80);
   const original=await page.locator('#back,#parent,#overview').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().width));
   const stops=await page.evaluate(()=>Object.keys(atlasCheck.layout.stops));
   for(const stop of stops){
    await page.evaluate(s=>atlasCheck.go(s),stop);
    const result=await page.evaluate(()=>{
     const buttons=[...document.querySelectorAll('#back,#parent,#overview')],article=document.querySelector('article.active'),backdrop=article.previousElementSibling;
     return {widths:buttons.map(n=>n.getBoundingClientRect().width),fits:buttons.every(n=>(n.querySelector('.header-copy:not(.header-outgoing)')?.scrollWidth||Array.from(n.childNodes).filter(c=>c.nodeType===3).reduce((width,c)=>{const range=document.createRange();range.selectNode(c);return width+range.getBoundingClientRect().width;},0))<=n.clientWidth),align:buttons.every(n=>getComputedStyle(n).textAlign==='center'),overflow:document.documentElement.scrollWidth>innerWidth,height:document.querySelector('header').offsetHeight,copy:document.querySelector('#jump-toggle').textContent,backdropAligned:['left','top','transform'].every(k=>article.style[k]===backdrop.style[k]),mask:getComputedStyle(backdrop,'::before').maskComposite,core:getComputedStyle(backdrop,'::before').backgroundColor};
    });
    assert.deepEqual(result.widths,original);assert.ok(result.fits);assert.ok(result.align);assert.equal(result.overflow,false);assert.equal(result.height,61);assert.equal(result.copy,'Fast Travel ▾');assert.ok(result.backdropAligned);assert.ok(result.mask.split(', ').every(value=>value==='intersect'));assert.equal(result.core,'rgb(29, 52, 59)');
   }
   await page.evaluate(()=>atlasCheck.enterOverview());assert.deepEqual(await page.locator('#back,#parent,#overview').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().width)),original);
  }
  await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>atlasCheck.go('home#0'));await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>{const motion=document.querySelector('#motion');motion.checked=true;motion.dispatchEvent(new Event('change'));});
  await page.evaluate(()=>atlasCheck.go('About Me#0'));await page.waitForTimeout(200);
  assert.ok(await page.evaluate(()=>atlasCheck.state().trip),'backdrop is checked during real travel');
  assert.ok(await page.evaluate(()=>{const article=document.querySelector('article.active'),backdrop=article.previousElementSibling;return ['left','top','transform'].every(k=>article.style[k]===backdrop.style[k]);}),'departed backdrop follows content during camera travel');
  await page.locator('#skip').click();await page.waitForTimeout(750);
  const out=path.join(__dirname,'checks/browser-iteration');fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,'desktop-reading.png')});
  await page.setViewportSize({width:901,height:900});await page.waitForTimeout(250);await page.screenshot({path:path.join(out,'narrow-desktop.png')});
  await page.goto('http://127.0.0.1:4175/atlas-procedural.html?checks#/About%20Me?section=example');await page.waitForTimeout(250);
  assert.ok(await page.evaluate(()=>document.activeElement.matches('[data-heading]')),'deep links retain heading focus');
  assert.deepEqual(errors,[]);console.log('PASS: entry and keyboard focus, deep links, all 66 stops at five desktop widths, fixed centered labels, single-row header, Fast Travel and feathered world-space backdrop.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
