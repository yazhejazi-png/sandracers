// usage: node shot.js <url> <out.png> <w> <h> [waitMs] [jsToEval] [touch=1]
const { chromium } = require('playwright');
(async () => {
  const [url, out, w, h, wait, js, touch] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: touch !== '0', isMobile: touch !== '0' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); });
  page.on('requestfailed', r => errs.push('REQFAIL ' + r.url().slice(0, 200)));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(+(wait || 2500));
  if (js) { try { const r = await page.evaluate(js); if (r !== undefined) console.log('EVAL', JSON.stringify(r)); } catch (e) { console.log('EVALERR', e.message); } await page.waitForTimeout(1500); }
  await page.screenshot({ path: out });
  if (errs.length) console.log(errs.slice(0, 12).join('\n'));
  await browser.close();
})();
