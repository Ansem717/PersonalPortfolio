import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.resolve(here,'../release');
const load=async name=>process.env.ATLAS_NODE_MODULES?import(pathToFileURL(path.join(process.env.ATLAS_NODE_MODULES,name,'lib/index.js'))):import(name);
const {default:JSZip}=await load('jszip');
const {chromium}=process.env.ATLAS_NODE_MODULES?await import(pathToFileURL(path.join(process.env.ATLAS_NODE_MODULES,'playwright/index.mjs'))):await import('playwright');
const archive=await JSZip.loadAsync(fs.readFileSync(path.join(out,'winding-atlas-theme.zip')));
assert.ok(Object.keys(archive.files).every(n=>n.startsWith('winding-atlas/')));
for(const file of ['style.css','index.php','front-page.php','functions.php','header.php','footer.php','page.php','assets/atlas.js','assets/atlas.css','assets/atlas-data.json'])assert.ok(archive.file('winding-atlas/'+file),file);
const data=JSON.parse(fs.readFileSync(path.join(out,'winding-atlas/assets/atlas-data.json')));
for(const asset of Object.values(data.assets)){const bytes=gunzipSync(Buffer.from(asset.gzip,'base64'));assert.ok(bytes.length);if(asset.mime==='application/pdf')assert.equal(bytes.subarray(0,5).toString(),'%PDF-');}
const staticHtml=fs.readFileSync(path.join(out,'static/index.html'),'utf8');
// Exercise the split CSS/module/data used by the theme, in addition to standalone HTML.
const splitHtml=staticHtml.replace(/<style>[\s\S]*?<\/style>/,'<link rel="stylesheet" href="/theme/atlas.css">').replace(/<script type="module">[\s\S]*?<\/script>/,'<script type="module" src="/theme/atlas.js"></script>');
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(url.pathname==='/split/'){res.setHeader('Content-Type','text/html');res.end(splitHtml);return;}if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}const file=url.pathname.startsWith('/theme/')?path.join(out,'winding-atlas/assets',path.basename(url.pathname)):path.join(out,'static/index.html');res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port,errors=[],downloads=[];
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',acceptDownloads:true});page.on('pageerror',e=>errors.push(e.message));
 for(const entry of ['/','/split/']){
  await page.goto(origin+entry+'?checks#/About%20Me/Producer%20Digest');await page.waitForSelector('article.active');assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me/Producer Digest#0');
  for(const p of data.pages){for(const section of p.sections){await page.evaluate(({id,index})=>atlasCheck.go(id+'#'+index),{id:p.id,index:section.index});assert.equal(await page.evaluate(()=>atlasCheck.state().current),p.id+'#'+section.index);await page.waitForFunction(()=>[...document.querySelectorAll('article.active img')].every(i=>i.complete&&i.naturalWidth>0));
   const links=page.locator('article.active a[data-download]');for(let i=0;i<await links.count();i++){await page.waitForFunction(()=>[...document.querySelectorAll('article.active a[data-download]')].every(a=>a.href.startsWith('blob:')));const [d]=await Promise.all([page.waitForEvent('download'),links.nth(i).click()]);assert.equal(await d.failure(),null);downloads.push(d.suggestedFilename());}
  }}
  await page.goto(origin+entry+'?checks#/Video%20Games/WHITESPACE?section=example');await page.waitForSelector('article.active');assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Video Games/WHITESPACE#1');await page.reload();await page.waitForSelector('article.active');assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Video Games/WHITESPACE#1');
  await page.evaluate(()=>atlasCheck.go('Board Games#0'));await page.goBack();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Video Games/WHITESPACE#1');await page.goForward();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'Board Games#0');
  await page.locator('#overview').click();assert.equal(await page.evaluate(()=>atlasCheck.state().view),'overview');await page.locator('#overview').click();assert.equal(await page.evaluate(()=>atlasCheck.state().view),'area');
  await page.locator('#jump-toggle').click();await page.locator('#jump-panel button[data-page="About Me"]').click();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me#0');
  for(const width of [1280,1440,1920]){await page.setViewportSize({width,height:900});await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
  await page.goto(origin+entry+'?checks#/Missing');await page.waitForSelector('#route-error');assert.equal(await page.evaluate(()=>atlasCheck.state().current),'home#0');
 }
 assert.equal(new Set(downloads.filter(n=>n.endsWith('.pdf'))).size,5);
 await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#settings-toggle').click();await page.locator('#motion').check();await page.locator('#speed').fill('1.5');await page.locator('#settings-toggle').click();
 await page.evaluate(()=>atlasCheck.go('About Me#0'));assert.ok(await page.evaluate(()=>atlasCheck.state().trip));await page.locator('#skip').click();assert.equal(await page.evaluate(()=>atlasCheck.state().trip),null);
 await page.evaluate(()=>atlasCheck.go('About Me/Producer Digest#0'));await page.locator('#skip').click();assert.ok(await page.locator('.breadcrumbs [aria-current="page"]').count());
 await page.screenshot({path:path.join(out,'desktop-validation.png')});assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({pages:data.pages.length,stops:data.pages.reduce((n,p)=>n+p.sections.length,0),uniqueDownloads:[...new Set(downloads)],errors,standaloneAndSplitAssets:true,allPageSections:true,deepLinksReloadHistory:true,fastTravelOverviewInvalidRoutes:true,desktopWidths:[1280,1440,1920],motionSettingsSkipBreadcrumbs:true,wordpressInstallationTested:false},null,2));
 console.log('PASS: archive, packed assets, all page/section navigation, images, five PDFs, deep links, reload, history, fast travel, overview, invalid routes, desktop widths and motion controls.');
}finally{await browser?.close();server.close();}
