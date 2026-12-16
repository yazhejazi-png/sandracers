// usage: node tools/shots3.js <file.html> <outPrefix> <w>x<h> [<w>x<h> ...]   (pictures of the 3D billiards: lesson, menu, play, roll)
const { chromium } = require('playwright');
(async () => {
  const [file, prefix, ...sizes] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  for (const sz of sizes) {
    const [w, h] = sz.split('x').map(Number);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push('CONSOLE ' + m.text().slice(0, 300)); });
    await page.goto('file://' + file, { waitUntil: 'load' });
    await page.waitForFunction(() => window.SBX && window.SBX.booted, null, { timeout: 30000 });
    await page.waitForTimeout(2500);
    const info = await page.evaluate(() => { const t = SBX.t3; return { t3: !!t, up: t && t.up, el: t && Math.round(t.el), d: t && t.fitD, state: SBG.state }; });
    console.log(sz, JSON.stringify(info));
    await page.screenshot({ path: `${prefix}_${sz}_1lesson.png` });
    await page.tap('#bMenu'); await page.waitForTimeout(3500);
    await page.screenshot({ path: `${prefix}_${sz}_2menu.png` });
    await page.tap('#bPlay'); await page.waitForTimeout(2600);
    await page.screenshot({ path: `${prefix}_${sz}_3play.png` });
    await page.evaluate(() => { SBX.shoot(SBG.aim, 1); }); await page.waitForTimeout(700);
    await page.screenshot({ path: `${prefix}_${sz}_4roll.png` });
    if (process.env.CLOSE) { await page.waitForTimeout(3000);
      await page.evaluate(() => { const t = SBX.t3; t.play.pos.set(52, 16, 26); t.play.tgt.set(42, 5.5, 0); }); await page.waitForTimeout(2500);
      await page.screenshot({ path: `${prefix}_${sz}_5close.png` });
      await page.evaluate(() => { const t = SBX.t3; t.play.pos.set(-60, 11, 16); t.play.tgt.set(-34, 6, 0); }); await page.waitForTimeout(2500);
      await page.screenshot({ path: `${prefix}_${sz}_6close.png` }); }
    if (errs.length) console.log(errs.filter(e => !/flatShading|ReadPixels/.test(e)).slice(0, 10).join('\n'));
    await ctx.close();
  }
  await browser.close();
})();
