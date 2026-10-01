const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'checks/mobile-responsive');fs.mkdirSync(out,{recursive:true});
const url='http://127.0.0.1:4175/atlas-procedural.html?checks';
async function measurements(page){return page.evaluate(()=>{
 const rect=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
 const map=rect(document.querySelector('.world')),article=document.querySelector('article.active'),all=[...document.querySelectorAll('.marker')],visible=all.filter(n=>!n.hidden).map(n=>({text:n.textContent,...rect(n)}));
 const overlaps=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
 return {seed:atlasCheck.worldSeed,header:rect(document.querySelector('header')),map,article:article?rect(article):null,hidden:all.length-visible.length,collisions:visible.flatMap((a,i)=>visible.slice(i+1).filter(b=>overlaps(a,b)).map(b=>[a.text,b.text])),clipped:visible.filter(r=>r.x<map.x||r.right>map.right+1||r.y<map.y||r.bottom>map.bottom+1),smallTargets:visible.filter(r=>r.h<44),horizontalOverflow:document.documentElement.scrollWidth>innerWidth,scrollHeight:document.documentElement.scrollHeight};
});}
function check(r,label){assert.equal(r.horizontalOverflow,false,label+' horizontal overflow');assert.equal(r.hidden,0,label+' hidden labels');assert.deepEqual(r.collisions,[],label+' collisions');assert.deepEqual(r.clipped,[],label+' clipping');assert.deepEqual(r.smallTargets,[],label+' touch targets');if(r.article)assert.ok(r.article.y>=r.map.bottom,label+' map above reading');}
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});try{
 const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[],results=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [width,height] of [[320,568],[360,640],[375,667],[390,844],[412,915],[430,932],[568,320],[667,375],[844,390]]){
  await page.setViewportSize({width,height});
  for(let seed=0;seed<3;seed++){
   await page.goto(url+'#/About%20Me');await page.waitForTimeout(80);
   for(const id of ['About Me','About Me/Full Stack Developer Digest','Video Games']){
    await page.evaluate(id=>atlasCheck.go(id+'#0'),id);await page.waitForTimeout(60);
    const r=await measurements(page);results.push({width,height,id,...r});check(r,`${width} ${id}`);assert.ok(r.header.h<120,'compact header');
    if(seed===0&&id==='About Me')await page.screenshot({path:path.join(out,`${width}x${height}.png`)});
   }
   await page.locator('#mobile-menu').click();await page.locator('#overview').click();await page.waitForTimeout(60);check(await measurements(page),'overview');
   await page.locator('[data-branch="About Me"]').click();await page.waitForTimeout(60);check(await measurements(page),'overview branch');
   if(seed===0&&width===390)await page.screenshot({path:path.join(out,'overview-branch.png')});
   await page.locator('#atlas-branches').click();await page.waitForTimeout(30);check(await measurements(page),'overview root');
  }
 }
 await page.setViewportSize({width:390,height:844});await page.goto(url+'#/About%20Me');await page.locator('#read-more').click();await page.waitForTimeout(60);
 assert.ok(await page.evaluate(()=>scrollY>100));assert.ok(await page.locator('#back-to-map').isVisible());assert.equal(await page.locator('#mobile-reading').evaluate(n=>n.style.getPropertyValue('--reading-fade')),'0');
 assert.ok(await page.locator('.world').evaluate(n=>n.getBoundingClientRect().bottom<30));
 await page.screenshot({path:path.join(out,'reading.png')});await page.locator('#back-to-map').click();assert.equal(await page.evaluate(()=>scrollY),0);
 await page.locator('.marker.section').first().click();assert.match((await page.evaluate(()=>atlasCheck.state())).current,/#\d+$/);await page.locator('#mobile-parent').click();assert.equal((await page.evaluate(()=>atlasCheck.state())).current,'About Me#0');
 await page.locator('#mobile-menu').click();await page.locator('#jump-toggle').click();await page.locator('#jump-panel [data-page="Video Games"]').click();assert.equal((await page.evaluate(()=>atlasCheck.state())).current,'Video Games#0');assert.equal(await page.locator('#mobile-menu').getAttribute('aria-expanded'),'false');
 await page.goBack();await page.waitForTimeout(100);assert.equal((await page.evaluate(()=>atlasCheck.state())).current,'About Me#0');
 await page.setViewportSize({width:844,height:390});await page.waitForTimeout(80);check(await measurements(page),'rotation');
 await page.addStyleTag({content:'body{font-size:28px}.marker,.overview .marker{font-size:20px!important}article{font-size:24px!important}'});await page.setViewportSize({width:320,height:568});await page.waitForTimeout(100);check(await measurements(page),'large text');await page.screenshot({path:path.join(out,'large-text.png')});
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({views:results.length,errors,results},null,2));console.log('PASS: '+results.length+' local mobile views, overview branches, scrolling, return, menu navigation, section return, history, rotation, enlarged text.');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
