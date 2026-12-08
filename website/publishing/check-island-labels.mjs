import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(path.join(process.env.ATLAS_NODE_MODULES,'playwright/index.mjs')));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4186/?checks&atlas_content=source');await page.waitForSelector('article.active');
 const verify=async()=>{const labels=await page.locator('.marker[data-page-travel]').evaluateAll(nodes=>nodes.map(n=>{const s=getComputedStyle(n,'::after');return {text:n.textContent,opacity:s.opacity,position:s.position,width:s.width,clip:s.clipPath};}));assert.ok(labels.length);for(const label of labels){assert.doesNotMatch(label.text,/^[→▲]/);assert.equal(label.opacity,'1');assert.equal(label.position,'static');assert.equal(label.width,'17px');assert.ok(label.clip.startsWith('polygon('));}assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);};
 await verify();assert.equal(await page.locator('.marker.section[data-page-travel]').count(),0);await page.locator('.marker[data-stop="About Me#0"]').click();if(await page.evaluate(()=>!!atlasCheck.state().trip))await page.locator('#skip').click();assert.equal(await page.evaluate(()=>atlasCheck.state().current),'About Me#0');await verify();assert.equal(await page.locator('.marker[data-stop="home#0"]').getAttribute('data-page-travel'),'');
 await page.setViewportSize({width:390,height:844});await verify();await page.locator('#mobile-menu').click();await page.locator('#overview').click();if(await page.evaluate(()=>!!atlasCheck.state().trip))await page.locator('#skip').click();await verify();
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.marker[data-page-travel]').first().evaluate(n=>getComputedStyle(n,'::after').animationName),'none');assert.deepEqual(errors,[]);
 fs.writeFileSync('website/release/island-label-validation.json',JSON.stringify({passed:true,checks:['Persistent existing boat after page names','No arrow prefixes','Parent-page travel and overview symbols','Same-page section labels unchanged','Desktop and mobile fit','Click navigation','Reduced motion'],errors},null,2));console.log('PASS: island boat labels, page navigation, parent and overview labels, responsive fit, and reduced motion.');
}finally{await browser.close();}
