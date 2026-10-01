const {chromium}=require('C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe',headless:true});try{
const p=await b.newPage({reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:4175/atlas-procedural.html?checks#/About%20Me');
assert.equal(await p.locator('#parent').textContent(),'↑ Home');assert.equal(await p.locator('#back').isVisible(),true);assert.equal(await p.locator('#back').isDisabled(),true);
await p.evaluate(()=>atlasCheck.go('About Me/Producer Digest#0'));
assert.equal(await p.locator('#parent').textContent(),'↑ About Me');assert.equal(await p.locator('#back').textContent(),'← About Me');
await p.evaluate(()=>atlasCheck.go('Video Games#0'));
assert.equal(await p.locator('#back').textContent(),'← Producer Digest');
await p.reload();assert.equal(await p.locator('#back').textContent(),'← Producer Digest');
await p.locator('#back').click();await p.waitForFunction(()=>atlasCheck.state().current==='About Me/Producer Digest#0');
assert.equal(await p.locator('#back').textContent(),'← About Me');
await p.goForward();await p.waitForFunction(()=>atlasCheck.state().current==='Video Games#0');
assert.equal(await p.locator('#back').textContent(),'← Producer Digest');
await p.evaluate(()=>atlasCheck.go('Video Games#1'));assert.equal(await p.locator('#parent').textContent(),'↑ Video Games');
await p.evaluate(()=>atlasCheck.go('About Me#0'));assert.match(await p.locator('#back').textContent(),/^← Video Games \/ /);
assert.deepEqual(errors,[]);console.log('PASS: named parents, cross-island back, section names, reload, browser back/forward.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
