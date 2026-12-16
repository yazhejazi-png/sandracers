// The test bench for the HOSTED shape of «مدينة ساند ريسرز ١٢» (out/web/): the city as a page with its files beside it,
// and the «حمّلها للعب بدون نت» button that joins the offline file's parts and hands it to the page host's file saver.
// usage: [CITY_OUT=out13] node test_web.js [w h]
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const OUTD = path.resolve(__dirname, '..', process.env.CITY_OUT || 'out') + '/';
const ROOT = OUTD + 'web/', W = +(process.argv[2] || 829), H = +(process.argv[3] || 690);
const SHOTS = path.resolve(process.env.CITY_SHOTS || path.resolve(__dirname, '../shots')) + '/';
const MAN = JSON.parse(fs.readFileSync(OUTD + 'web_manifest.json', 'utf8'));
const TYPES = { html: 'text/html; charset=utf-8', txt: 'text/plain; charset=utf-8', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const out = [], ok = (name, pass, extra) => { out.push((pass ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!pass) process.exitCode = 1; };
(async () => {
  const hits = {};
  const server = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const full = path.normalize(ROOT + p);
    if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { r.writeHead(404); r.end('no'); hits[p] = 404; return; }
    hits[p] = 200; r.writeHead(200, { 'content-type': TYPES[full.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(full).pipe(r);
  });
  await new Promise(res => server.listen(0, '127.0.0.1', res));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), outside = [], errs = [];
  await page.route('**/*', r => { const u = r.request().url(); if (u.startsWith(base) || /^(data|blob|about):/.test(u)) return r.continue(); outside.push(u.slice(0, 160)); return r.abort(); });
  page.on('pageerror', e => errs.push('PAGEERR ' + e.message.slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); });
  // the page host: its file saver arrives a little after the page starts, as on the real viewer
  await page.addInitScript(() => {
    if (window.top !== window) return;
    window.__saveMode = 'ok'; window.__saves = [];
    const saver = Object.freeze({ save: async ({ filename, data }) => {
      if (window.__saveMode !== 'ok') throw { code: window.__saveMode, message: 'test' };
      const buf = await data.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');
      window.__saves.push({ filename, type: data.type, size: buf.byteLength, sha256: h, head: new TextDecoder().decode(buf.slice(0, 15)) }); return { status: 'saved' };
    } });
    setTimeout(() => { window.claude = Object.freeze({ use: n => new Promise(res => setTimeout(() => res(n === 'downloads' ? saver : null), 300)) }); }, 900);
  });
  const shot = n => page.screenshot({ path: SHOTS + 'w_' + W + 'x' + H + '_' + n + '.png' });
  await page.goto(base);
  await page.waitForFunction(() => window.__city && __city.has3d() && document.readyState === 'complete', null, { timeout: 60000 });
  ok('hosted city boots in 3D', await page.evaluate(() => __city.mode === 'web' && !document.querySelector('script[id^="g:"]') && !document.querySelector('script[id^="a:"]')));
  ok('the save button shows', await page.isVisible('#bSave'));
  await page.waitForTimeout(600); await shot('0_city');

  // ---- save for offline: the joined file is the tested offline file, byte for byte ----
  await page.tap('#bSave');
  await page.waitForFunction(() => window.__saves.length === 1, null, { timeout: 90000 }).catch(() => { });
  const sv0 = await page.evaluate(() => window.__saves[0] || null);
  ok('save: the file handed over is the offline file, whole', !!sv0 && sv0.filename === MAN.offline.name && sv0.size === MAN.offline.bytes && sv0.sha256 === MAN.offline.sha256 && sv0.head === '<!DOCTYPE html>', JSON.stringify(sv0));
  const offFile = OUTD + fs.readdirSync(OUTD).filter(f => /_offline\.html$/.test(f))[0];
  ok('save: same bytes as the tested offline file', !!sv0 && crypto.createHash('sha256').update(fs.readFileSync(offFile)).digest('hex') === sv0.sha256);
  await page.waitForSelector('#sheet:not([hidden])', { timeout: 5000 }).then(() => ok('save: the how-to-open steps show', true), () => ok('save: the how-to-open steps show', false));
  await shot('1_saved'); await page.tap('#shOk');
  await page.evaluate(() => { window.__saveMode = 'host_unavailable'; }); await page.tap('#bSave');
  await page.waitForSelector('#sheet:not([hidden])', { timeout: 90000 }).then(() => ok('save refused by the app: says open the link in Chrome', true), () => ok('save refused by the app: says open the link in Chrome', false));
  ok('save refused: nothing counted as saved', await page.evaluate(() => window.__saves.length === 1 && /Chrome/.test(document.getElementById('shSteps').textContent)));
  await shot('2_cannot_save'); await page.tap('#shOk');
  await page.evaluate(() => { window.__saveMode = 'declined'; }); await page.tap('#bSave');
  await page.waitForFunction(() => document.getElementById('note').classList.contains('show'), null, { timeout: 90000 }).then(() => ok('save declined: a short note, no retry', true), () => ok('save declined: a short note, no retry', false));
  await page.waitForFunction(() => !document.getElementById('bSave').classList.contains('busy'), null, { timeout: 5000 }).catch(() => { });

  const frameOf = async key => { const h = await page.waitForSelector('iframe#game', { timeout: 20000 }); const f = await h.contentFrame(); await f.waitForLoadState('load'); await page.waitForFunction(() => document.getElementById('veil').hidden, null, { timeout: 20000 });
    ok(key + ': is the file g/' + key + '.html beside the page', f.url() === base + 'g/' + key + '.html', f.url().replace(base, '')); return f; };
  const back = async name => { await page.waitForFunction(() => !document.getElementById('game'), null, { timeout: 8000 }).then(() => ok(name + ': back in the city', true), () => ok(name + ': back in the city', false)); await page.waitForTimeout(700); };

  // ---- Sand Cup ----
  await page.tap('.g[data-g="cup"]'); let f = await frameOf('cup');
  ok('cup: first screen is the lesson, City button shows', await f.isVisible('#bIntro') && await f.isVisible('#home .srcity') && !(await f.isVisible('[data-go=cup]')));
  await f.tap('#bIntro'); await f.waitForFunction(() => __cup.race() && !document.getElementById('lesson').hidden, null, { timeout: 20000 });
  await page.waitForTimeout(6000); await shot('3_cup_lesson');
  let s = await page.evaluate(() => __city.served.slice());
  ok('cup: its sounds came from snd/', s.length >= 9 && s.every(x => x[1] > 0) && Object.keys(hits).some(k => k.startsWith('/snd/cup/a/')), s.length + ' asked');
  await f.tap('#bPause'); await f.waitForSelector('#pause:not([hidden])'); await f.tap('#pCity'); await back('cup');

  // ---- Road Rhythm ----
  const n0 = await page.evaluate(() => __city.served.length);
  await page.tap('.g[data-g="rr"]'); f = await frameOf('rr');
  ok('rhythm: first screen is the lesson, City button shows', await f.isVisible('#tGo') && await f.isVisible('#start .srcity') && !(await f.isVisible('#opts')));
  await f.tap('#tSkip0'); await f.waitForSelector('#opts:not([hidden])'); await f.tap('.lv .go[data-n="3"]');
  const played = await f.waitForFunction(() => srRhythm.audio === 1 && srRhythm.run, null, { timeout: 60000 }).then(() => true, () => false);
  s = (await page.evaluate(() => __city.served.slice())).slice(n0);
  ok('rhythm: a song plays with its sound from snd/', played && s.length > 0 && s.every(x => x[1] > 0), s.map(x => x[0].replace('rr/audio/', '')).join(', '));
  await page.waitForTimeout(2500); await shot('4_rr_play');
  await f.tap('#pause'); await f.waitForSelector('#pausev:not([hidden])'); await f.tap('#pCity'); await back('rhythm');

  // ---- Sand Billiards ----
  await page.tap('.g[data-g="pool"]'); f = await frameOf('pool');
  await page.waitForTimeout(1200); await shot('5_pool');
  ok('billiards: lesson first, City button in the top bar', await f.evaluate(() => getComputedStyle(document.getElementById('lesson')).display !== 'none') && await f.isVisible('#bCity'));
  await f.tap('#bCity'); await back('billiards');

  // ---- a view that cannot save (the host answers "no saver"): the button says so, and downloads nothing ----
  const p2 = await ctx.newPage(); let offAsked = 0;
  await p2.route('**/off/*', r => { offAsked++; return r.continue(); });
  await p2.addInitScript(() => { if (window.top === window) window.claude = Object.freeze({ use: () => new Promise(res => setTimeout(() => res(null), 400)) }); });
  await p2.goto(base); await p2.waitForFunction(() => window.__city && document.readyState === 'complete', null, { timeout: 60000 });
  await p2.tap('#bSave');
  await p2.waitForSelector('#sheet:not([hidden])', { timeout: 20000 }).then(() => ok('a view that cannot save: the button explains, nothing is downloaded', offAsked === 0), () => ok('a view that cannot save: the button explains, nothing is downloaded', false));
  await p2.screenshot({ path: SHOTS + 'w_' + W + 'x' + H + '_6_no_saver.png' }); await p2.close();

  // every sound file answers and is the same as the source
  let bad = 0, n = 0;
  for (const e of MAN.files) if (e.as.startsWith('snd/')) { n++; const r = await page.evaluate(async u => { const x = await fetch(u); return x.ok ? (await x.arrayBuffer()).byteLength : -1; }, e.as); if (r !== e.bytes) bad++; }
  ok('all 41 sound files answer whole', n === 41 && bad === 0, n + ' files');
  ok('nothing asked for anything outside the page\'s own files', outside.length === 0, outside.slice(0, 4).join(' | '));
  ok('no file was missing', !Object.values(hits).includes(404), Object.keys(hits).filter(k => hits[k] === 404).join(' '));
  ok('no page errors', errs.length === 0, errs.slice(0, 6).join(' | '));
  console.log(out.join('\n'));
  await browser.close(); server.close();
})().catch(e => { console.log(out.join('\n')); console.log('TEST CRASHED', e.message.slice(0, 600)); process.exit(2); });
