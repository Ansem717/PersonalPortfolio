import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(path.join(process.env.ATLAS_NODE_MODULES,'playwright/index.mjs')));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});
const errors=[],captures=[];
try{
 for(const variant of ['desktop','mobile']){
  const mobile=variant==='mobile',page=await browser.newPage({viewport:mobile?{width:390,height:1100}:{width:1440,height:900}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4186/?checks&atlas_content=source');await page.waitForSelector('article.active');await page.waitForTimeout(600);
  if(mobile)await page.locator('#mobile-menu').click();await page.waitForTimeout(700);
  const selectors=mobile?['header .breadcrumbs','#mobile-menu','#back','#about','#contact','#overview','#jump-toggle','#settings-toggle','.marker[data-stop="Video Games#0"]','#read-more']:['header .breadcrumbs','#back','#about','#contact','#overview','#jump-toggle','#settings-toggle','.marker[data-stop="Video Games#0"]'];
  await page.evaluate(({selectors,mobile})=>{
   const style=document.createElement('style');style.textContent='.capture-label{position:absolute;z-index:9999;border:2px solid #fff;background:#173642;color:#fff;font:bold '+(mobile?22:34)+'px Arial;border-radius:50%;width:'+(mobile?32:44)+'px;height:'+(mobile?32:44)+'px;display:grid;place-items:center;box-shadow:0 2px 5px #0009;pointer-events:none}.capture-line{position:absolute;background:#fff;height:2px;z-index:9998;transform-origin:0 50%;pointer-events:none}';document.head.append(style);
   selectors.forEach((selector,i)=>{const n=document.querySelector(selector==='header .breadcrumbs'?'header .breadcrumbs [aria-current]':selector),r=n.getBoundingClientRect(),size=mobile?32:44;let x,y;
    if(selector==='header .breadcrumbs'){x=mobile?180:Math.max(4,r.right-size);y=mobile?22:r.bottom+12;}
    else if(selector==='#mobile-menu'){x=r.left-44;y=r.top+4;}
    else if(selector.startsWith('.marker')){x=r.right+8;y=r.top-size-12;}
    else if(selector==='#read-more'){x=r.right+8;y=r.top;}
    else if(mobile){x=selector==='#back'?3:r.right-size-4;y=r.top+4;}else{x=r.left+(r.width-size)/2;y=r.bottom+22;}
    x=Math.max(3,Math.min(innerWidth-size-3,x));y=Math.max(3,y);
    const dot=document.createElement('span');dot.className='capture-label';dot.textContent=i+1;dot.style.left=x+'px';dot.style.top=(y+scrollY)+'px';document.body.append(dot);
    const cx=x+size/2,cy=y+size/2,tx=r.left+r.width/2,ty=r.top+r.height/2,dx=tx-cx,dy=ty-cy,line=document.createElement('span');line.className='capture-line';line.style.cssText=`left:${cx}px;top:${cy+scrollY}px;width:${Math.hypot(dx,dy)}px;transform:rotate(${Math.atan2(dy,dx)}rad)`;document.body.append(line);
   });
  },{selectors,mobile});
  const filename=`website/content/Assets/map-guide-${variant}.png`;await page.screenshot({path:filename,fullPage:false});captures.push({variant,filename,labels:selectors.map((selector,i)=>({number:i+1,selector}))});
  // Photograph actual site controls in a contrasting card, without adding live controls to content.
  await page.evaluate(()=>document.querySelectorAll('.capture-label,.capture-line').forEach(n=>n.remove()));
  for(const kind of ['skip','links']){
   await page.evaluate(kind=>{
    const card=document.createElement('article');card.id='capture-card';card.style.cssText='position:fixed;z-index:10000;left:20px;top:100px;width:200px;min-height:60px;height:auto;max-height:none;padding:16px;background:#30251d;border:2px solid #c7a777;border-radius:6px;color:#fff3df;transform:none;opacity:1;pointer-events:none;margin:0';
    if(kind==='skip'){const source=document.querySelector('#skip'),copy=source.cloneNode(true);source.id='original-skip';copy.removeAttribute('hidden');copy.style.cssText='position:static;visibility:visible;display:block;margin:auto';card.append(copy);}
    else{const boat=document.querySelector('article.active a[data-page-travel]').cloneNode(true);boat.textContent='Portfolio page';const arrow=document.createElement('a');arrow.setAttribute('data-new-tab','');arrow.textContent='New tab';for(const n of [boat,arrow]){n.style.cssText='display:block;width:max-content;margin:10px 0;color:#fff3df;font:20px Georgia';card.append(n);}}
    document.body.append(card);
   },kind);
   await page.locator('#capture-card').screenshot({path:`website/content/Assets/map-guide-${variant}-${kind}.png`});await page.evaluate(()=>{document.querySelector('#capture-card').remove();const skip=document.querySelector('#original-skip');if(skip)skip.id='skip';});
  }
  await page.close();
 }
 if(errors.length)throw Error(errors.join('\n'));fs.writeFileSync('website/release/guide-capture-labels.json',JSON.stringify(captures,null,2));console.log('Captured full website screenshots with numbered labels, plus static Skip and link pictures.');
}finally{await browser.close();}
