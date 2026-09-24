const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const path = require('node:path');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1100, height: 1050 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('file:///' + path.join(__dirname, 'index.html').replaceAll('\\', '/'));
  const frame = page.frameLocator('iframe');
  await frame.locator('.pw-open').first().waitFor();
  fs.mkdirSync(path.join(__dirname, 'checks'), { recursive: true });
  const report = [];
  for (const mode of ['fold', 'cabinet', 'atlas']) {
    await frame.locator(`[data-mode="${mode}"]`).click();
    await frame.locator('.pw-stage [data-page="white"]').click();
    await frame.locator('.pw-stage [data-page="notes"]').click();
    await frame.locator('.pw-stage [data-page="iteration"]').click();
    await frame.locator('[data-section="1"]').first().click();
    await frame.locator('[data-section="2"]').first().click();
    const section = await frame.locator('.pw-section-counter').innerText();
    if (!section.includes('3 / 3')) throw new Error('Section navigation failed for ' + mode);
    await frame.locator('[data-action="parent"]').click();
    await frame.locator('.pw-crumbs [data-page="video"]').click();
    await frame.locator('[data-action="index"]').click();
    await frame.locator('.pw-index [data-page="strike"]').click();
    if (!(await frame.locator('h1').innerText()).includes('Strike Arena: Wasteland')) throw new Error('Display title missing');
    await frame.locator('[data-action="parent"]').click();
    await frame.locator('.pw-scene').evaluate(el => el.getAnimations().forEach(a => a.finish()));
    await page.screenshot({ path: path.join(__dirname, 'checks', mode + '-desktop.png'), fullPage: true });
    for (const width of [736, 390, 320]) {
      await page.setViewportSize({ width, height: 1050 });
      const layout = await frame.locator('#portfolio-worlds').evaluate(el => {
        const r = el.getBoundingClientRect();
        const buttons = [...el.querySelectorAll('.pw-stage button')].map(b => ({ label: b.getAttribute('aria-label'), r: b.getBoundingClientRect() }));
        const overlaps = [];
        for (let i=0;i<buttons.length;i++) for(let j=i+1;j<buttons.length;j++) {
          const a=buttons[i].r,b=buttons[j].r;
          if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>8 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>8) overlaps.push([buttons[i].label,buttons[j].label]);
        }
        return { overflow: el.scrollWidth > el.clientWidth + 2, buttonsOutside: buttons.filter(b => b.r.left < r.left-2 || b.r.right > r.right+2).map(b=>b.label), overlaps };
      });
      report.push({ mode, width, ...layout });
      if (width===390) await page.screenshot({ path:path.join(__dirname,'checks',mode+'-mobile.png'),fullPage:true });
    }
    await page.setViewportSize({ width:1100,height:1050 });
  }
  await frame.locator('[data-action="resume"]').first().click();
  if (!(await frame.locator('.pw-resume').isVisible())) throw new Error('Resume shortcut failed');
  await frame.locator('[data-action="resume"]').last().click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await frame.locator('.pw-stage [data-page="strike"]').click();
  const animations = await frame.locator('.pw-scene').evaluate(el => el.getAnimations().length);
  if (animations) throw new Error('Reduced motion ignored');
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify({ errors, report, reducedMotion: 'passed', recursiveNavigation: 'passed', directAccess: 'passed' }, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
