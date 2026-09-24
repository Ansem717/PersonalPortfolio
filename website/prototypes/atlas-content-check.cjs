const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1120,height:1100}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file:///'+path.join(__dirname,'atlas-content.html').replaceAll('\\','/'));
 await p.waitForFunction(()=>[...document.querySelectorAll('.fa-body img')].every(i=>i.complete&&i.naturalWidth>0));
 const out=path.join(__dirname,'checks','full-atlas');fs.mkdirSync(out,{recursive:true});
 const data=JSON.parse(await p.locator('#full-atlas-data').textContent());
 assert.equal(data.pages.length,17);
 await p.screenshot({path:path.join(out,'home.png'),fullPage:true});
 await p.locator('.fa-trails [data-page="Video Games"]').click();
 await p.locator('.fa-arriving:not([hidden])').waitFor();
 const start=await p.locator('canvas').evaluate(c=>c.toDataURL());await p.waitForTimeout(350);const mid=await p.locator('canvas').evaluate(c=>c.toDataURL());assert.notEqual(start,mid);
 await p.locator('#full-atlas[data-page="Video Games"]').waitFor();
 await p.locator('.fa-trails [data-page="Video Games/WHITESPACE"]').click();
 await p.locator('#full-atlas[data-page="Video Games/WHITESPACE"]').waitFor();
 assert.match(await p.locator('.fa-body').innerText(),/first-person light-painting/);
 await p.waitForFunction(()=>[...document.querySelectorAll('.fa-body img')].every(i=>i.complete&&i.naturalWidth>0));
 assert.equal(await p.locator('.fa-body img').count(),1);
 await p.screenshot({path:path.join(out,'whitespace.png'),fullPage:true});
 await p.locator('[data-action="motion"]').uncheck();
 await p.locator('.fa-trails [data-section="1"]').click();
 assert.equal(await p.locator('h1').innerText(),'The idea');assert.match(await p.locator('.fa-body').innerText(),/weekend experiment/);
 await p.locator('.fa-map-return').click();assert.equal(await p.locator('h1').innerText(),'WHITESPACE');
 // Click an exposed point on the actual incoming path, not its label.
 const canvas=p.locator('canvas');const pos=await canvas.evaluate(c=>({x:Number(c.dataset.returnX),y:Number(c.dataset.returnY)}));
 await canvas.click({position:pos});assert.equal(await p.locator('h1').innerText(),'Video Games');
 const report=[];
 for(const item of data.pages){
  await p.locator('[data-action="contents"]').click();
  await p.locator('.fa-directory button').evaluateAll((buttons,id)=>buttons.find(b=>b.dataset.page===id).click(),item.id);
  // Return to the opening when revisiting an earlier reading stop.
  if(await p.locator('#full-atlas').getAttribute('data-section')!=='0')await p.locator('.fa-trails [data-section="0"]').click();
  assert.equal(await p.locator('h1').innerText(),item.title);
  assert.ok((await p.locator('.fa-body').innerText()).trim().length>0);
  await p.waitForFunction(()=>[...document.querySelectorAll('.fa-body img')].every(i=>i.complete&&i.naturalWidth>0));
  const text=await p.locator('.fa-body').innerText();
  for(let i=1;i<item.sections.length;i++){await p.locator(`.fa-trails [data-section="${i}"]`).click();assert.equal(await p.locator('h1').innerText(),item.sections[i].title);assert.ok((await p.locator('.fa-body').innerText()).trim().length>0);}
  if(item.sections.length>1)await p.locator('.fa-trails [data-section="0"]').click();
  report.push({page:item.id,sections:item.sections.length,openingText:text.length,images:await p.locator('.fa-body img').count()});
  if(['About Me','Board Games','Other Projects'].includes(item.id))await p.screenshot({path:path.join(out,item.id.replaceAll(' ','-')+'.png'),fullPage:true});
 }
 await p.locator('[data-action="contents"]').click();await p.locator('.fa-directory [data-page="About Me"]').click();
 const downloadEvent=p.waitForEvent('download');await p.locator('.fa-attachments a').first().click();const download=await downloadEvent;assert.match(download.suggestedFilename(),/\.pdf$/);assert.equal(await download.failure(),null);
 for(const width of [736,390,320]){await p.setViewportSize({width,height:1100});await p.waitForTimeout(80);assert.equal(await p.locator('#full-atlas').evaluate(r=>r.scrollWidth>r.clientWidth+1),false);await p.screenshot({path:path.join(out,'about-'+width+'.png'),fullPage:true});}
 await p.emulateMedia({reducedMotion:'reduce'});await p.locator('.fa-breadcrumb [data-page="home"]').click();assert.equal(await p.locator('#full-atlas').getAttribute('data-page'),'home');assert.equal(await p.locator('.fa-arriving').isVisible(),false);
 await p.setViewportSize({width:1120,height:700});await p.waitForTimeout(80);await p.evaluate(()=>window.scrollTo(0,180));await p.locator('.fa-trails [data-page="Video Games"]').click();await p.locator('.fa-map-return').click();await p.waitForTimeout(80);assert.equal(await p.evaluate(()=>window.scrollY),180);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({camera:'passed',returnPath:'passed',returnScroll:'passed',pdfDownload:'passed',mobile:'passed',reducedMotion:'passed',errors,pages:report},null,2));console.log(JSON.stringify({pages:report.length,stops:report.reduce((n,p)=>n+p.sections,0),camera:'passed',returnPath:'passed',returnScroll:'passed',pdfDownload:'passed',mobile:'passed',errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
