const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const url='http://127.0.0.1:4175/atlas-procedural.html?checks';
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+'#/About%20Me');await p.waitForTimeout(100);
 const stops=await p.evaluate(()=>Object.keys(atlasCheck.layout.stops));
 for(const stop of stops){await p.evaluate(s=>atlasCheck.go(s),stop);assert.equal(await p.locator('#mobile-reading article.active').count(),1);assert.equal(await p.locator('article.active').evaluate(n=>n.scrollHeight<=n.clientHeight+1),true,'no nested scrolling');}
 await p.evaluate(()=>atlasCheck.go('About Me#0'));await p.locator('#read-more').click();const position=await p.evaluate(()=>scrollY);assert.ok(position>300);
 await p.locator('article.active a[data-atlas-link]').first().click();assert.equal(await p.evaluate(()=>scrollY),0,'content link starts at map');await p.goBack();await p.waitForTimeout(200);assert.ok(Math.abs(await p.evaluate(()=>scrollY)-position)<3,'history restores reading position');
 await p.locator('#back-to-map').click();assert.equal(await p.evaluate(()=>scrollY),0);
 await p.goto(url+'#/About%20Me?section=supporting-detail');await p.waitForTimeout(150);assert.ok(await p.evaluate(()=>scrollY>100),'deep subheading link scrolls into reading');assert.equal(await p.locator('h3:focus').count(),1);await p.locator('#back-to-map').click();
 await p.evaluate(()=>atlasCheck.go('About Me#0'));
 await p.locator('#mobile-menu').click();await p.locator('#settings-toggle').click();assert.equal(await p.locator('#settings-panel').evaluate(n=>n.inert),false);await p.keyboard.press('Escape');assert.equal(await p.locator('#mobile-menu').getAttribute('aria-expanded'),'false');
 await p.setViewportSize({width:1440,height:900});await p.waitForTimeout(150);assert.equal(await p.locator('.world>.readings article.active').count(),1);assert.equal(await p.locator('#mobile-menu').isVisible(),false);assert.ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight));
 for(const width of [1280,1440,1920]){await p.setViewportSize({width,height:900});for(const id of ['About Me','Video Games']){await p.evaluate(id=>atlasCheck.go(id+'#0'),id);await p.waitForTimeout(80);const r=await p.locator('.marker').evaluateAll(ns=>{const rs=ns.map(n=>n.getBoundingClientRect());return {hidden:ns.filter(n=>n.hidden).length,collisions:rs.reduce((sum,a,i)=>sum+rs.slice(i+1).filter(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top).length,0)};});assert.deepEqual(r,{hidden:0,collisions:0});}}
 await p.screenshot({path:path.join(__dirname,'checks/mobile-responsive/desktop.png')});
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(100);assert.equal(await p.locator('#mobile-reading article.active').count(),1);
 await p.emulateMedia({reducedMotion:'no-preference'});await p.locator('#mobile-menu').click();await p.locator('#settings-toggle').click();await p.locator('#motion').check();await p.locator('#mobile-menu').click();
 await p.locator('.marker.page').first().click();await p.waitForTimeout(250);assert.ok(await p.locator('#skip').isVisible());assert.ok(await p.evaluate(()=>atlasCheck.state().trip));
 assert.equal(await p.locator('#skip').evaluate(n=>getComputedStyle(n).opacity),'1');assert.equal(await p.locator('body>h1,body>nav,body>button').count(),0,'no ghosts from hidden toolbar animations');
 await p.screenshot({path:path.join(__dirname,'checks/mobile-responsive/travel.png')});await p.locator('#skip').click();assert.equal(await p.evaluate(()=>atlasCheck.state().trip),null);assert.equal(await p.evaluate(()=>scrollY),0);
 await p.evaluate(()=>atlasCheck.go('About Me#0'));await p.waitForTimeout(200);await p.evaluate(()=>atlasCheck.go('Board Games#0'));await p.waitForTimeout(100);assert.equal((await p.evaluate(()=>atlasCheck.state())).trip.destination.stop,'Board Games#0');await p.locator('#skip').click();assert.equal((await p.evaluate(()=>atlasCheck.state())).current,'Board Games#0');
 await p.evaluate(()=>atlasCheck.enterOverview());await p.waitForTimeout(200);await p.locator('#skip').click();await p.locator('[data-branch="About Me"]').click();await p.waitForTimeout(180);await p.locator('#skip').click();await p.locator('.marker[data-stop="About Me#0"]').click();await p.waitForTimeout(150);await p.locator('#skip').click();assert.equal((await p.evaluate(()=>atlasCheck.state())).current,'About Me#0');
 assert.deepEqual(errors,[]);console.log('PASS: all '+stops.length+' stops, content navigation, reading history restoration, menus, mobile/desktop rotation, desktop labels, animated travel, Skip, redirection, overview travel.');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
