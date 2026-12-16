// The offline test bench for «مدينة ساند ريسرز» (12 and 13).  CITY_SHOTS=<dir> chooses where the pictures go.
// usage: node test_city.js <file.html> [w h] [mode]      mode: plain (default) | boxed (no storage, every frame an origin of its own, like a phone's content:// page)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), glob = require('fs');
const file = path.resolve(process.argv[2]), W = +(process.argv[3] || 829), H = +(process.argv[4] || 690), MODE = process.argv[5] || 'plain';
const SHOTS = path.resolve(process.env.CITY_SHOTS || path.resolve(__dirname, '../shots')) + '/';
const fnv = b => { let h = 0x811c9dc5; for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
const out = [], ok = (name, pass, extra) => { out.push((pass ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!pass) process.exitCode = 1; };
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, offline: true });
  const page = await ctx.newPage(), reqs = [], errs = [];
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u)) reqs.push(u.slice(0, 160)); });
  page.on('pageerror', e => errs.push('PAGEERR ' + e.message.slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' ').slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error' && !/focus-without-user-activation/.test(m.text())) errs.push('CONSOLE ' + m.text().slice(0, 300)); });
  let top = page;
  if (MODE === 'boxed') {
    const wrap = path.resolve(path.dirname(file), '_boxed.html');
    fs.writeFileSync(wrap, '<!DOCTYPE html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style><iframe id="box" sandbox="allow-scripts allow-pointer-lock" allow="autoplay; fullscreen; gamepad" src="' + path.basename(file) + '"></iframe>');
    await page.goto('file://' + wrap);
    const h = await page.waitForSelector('#box'); top = await h.contentFrame();
  } else await page.goto('file://' + file);
  await top.waitForFunction(() => window.__city && __city.has3d() && document.readyState === 'complete', null, { timeout: 60000 });
  ok('city boots in 3D', true);
  const st = await top.evaluate(() => { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return 'yes'; } catch (e) { return 'no'; } });
  out.push('INFO mode ' + MODE + ' ' + W + 'x' + H + ', storage allowed: ' + st);

  // ---- every sound block is whole (same bytes as the source) and the browser can decode it ----
  if (MODE === 'plain') {
    const src = {}, B = path.resolve(__dirname, '..') + '/';
    for (const f of fs.readdirSync(B + 'src/cup/a')) if (f.endsWith('.mp3')) src['cup/a/' + f] = B + 'src/cup/a/' + f;
    const root = fs.realpathSync(B + 'src/rhythm/audio') + '/';
    const walk = d => { for (const f of fs.readdirSync(root + d)) { const p = d + f; if (fs.statSync(root + p).isDirectory()) walk(p + '/'); else if (f.endsWith('.mp3')) src['rr/audio/' + p] = root + p; } }; walk('');
    const got = await top.evaluate(async () => {
      const fnv = b => { let h = 0x811c9dc5; for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
      const res = {}, AC = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 44100, 44100);
      for (const el of document.querySelectorAll('script[id^="a:"]')) { const id = el.id.slice(2), u = __city.bytes(el.id); let dur = -1;
        try { const b = await new Promise((ok, no) => AC.decodeAudioData(u.buffer.slice(0), ok, no)); dur = b.duration; } catch (e) { dur = -1; }
        res[id] = [u.length, fnv(u), dur]; }
      return res; });
    let bad = 0, n = 0, secs = 0;
    for (const k of Object.keys(src)) { const b = fs.readFileSync(src[k]), g = got[k]; n++; if (!g || g[0] !== b.length || g[1] !== fnv(b) || !(g[2] > 0.5)) { bad++; out.push('  bad sound ' + k + ' ' + JSON.stringify(g)); } else secs += g[2]; }
    ok('41 sounds inside the file are whole and decode', n === 41 && bad === 0 && Object.keys(got).length === 41, n + ' files, ' + (secs / 60).toFixed(1) + ' min');
  }

  const frameOf = async () => { const h = await top.waitForSelector('iframe#game', { timeout: 20000 }); const f = await h.contentFrame(); await f.waitForLoadState('load'); await top.waitForFunction(() => document.getElementById('veil').hidden, null, { timeout: 20000 }); return f; };
  const back = async (name) => { await top.waitForFunction(() => !document.getElementById('game'), null, { timeout: 8000 }).then(() => ok(name + ': back in the city', true), () => ok(name + ': back in the city', false)); await page.waitForTimeout(700); };
  const shot = n => page.screenshot({ path: SHOTS + 't_' + MODE + '_' + W + 'x' + H + '_' + n + '.png' });
  await shot('0_city');

  // ---- Sand Cup ----
  await top.tap('.g[data-g="cup"]'); let f = await frameOf();
  ok('cup: opens inside the city', await f.evaluate(() => window.__SR_CITY === 1 && !!window.__cup));
  ok('cup: the City button shows on its home', await f.isVisible('#home .srcity'));
  await f.tap('#home .srcity'); await back('cup, from its home button');
  await top.tap('.g[data-g="cup"]'); f = await frameOf();
  ok('cup: first screen is the lesson', await f.isVisible('#bIntro') && await f.isVisible('#bSkip') && !(await f.isVisible('[data-go=cup]')));
  await shot('1_cup_home');
  await f.tap('#bIntro'); await f.waitForFunction(() => __cup.race() && !document.getElementById('lesson').hidden, null, { timeout: 20000 });
  await page.waitForTimeout(2500);
  ok('cup: the playable lesson runs', await f.evaluate(() => !document.getElementById('hud').hidden && !document.getElementById('touch').hidden));
  await shot('2_cup_lesson');
  await page.waitForTimeout(4000);
  let sv = await top.evaluate(() => __city.served.slice());
  const cupNeed = ['m2loop', 'supraloop', 'squeal', 'brake', 'exh', 'start', 'stall', 'oud'].map(k => 'cup/a/' + k + '.mp3');
  ok('cup: its sounds came from the file', cupNeed.every(k => sv.some(s => s[0] === k && s[1] > 0)) && sv.some(s => /cup\/a\/(race|city|chase|sunset|final)/.test(s[0]) && s[1] > 0) && sv.every(s => s[1] > 0), sv.length + ' asked');
  await f.tap('#bPause'); await f.waitForSelector('#pause:not([hidden])'); await shot('3_cup_pause');
  ok('cup: pause has the way back', await f.isVisible('#pCity'));
  await f.tap('#pCity'); await back('cup');

  // ---- Road Rhythm ----
  const n0 = (await top.evaluate(() => __city.served.length));
  await top.tap('.g[data-g="rr"]'); f = await frameOf();
  ok('rhythm: opens inside the city', await f.evaluate(() => window.__SR_CITY === 1 && !!window.srRhythm));
  ok('rhythm: the City button shows on its home', await f.isVisible('#start .srcity'));
  await f.tap('#start .srcity'); await back('rhythm, from its home button');
  await top.tap('.g[data-g="rr"]'); f = await frameOf();
  ok('rhythm: first screen is the lesson', await f.isVisible('#tGo') && !(await f.isVisible('#opts')));
  await shot('4_rr_home');
  await f.tap('#tSkip0'); await f.waitForSelector('#opts:not([hidden])'); await shot('5_rr_options');
  await f.tap('.lv .go[data-n="3"]');
  const played = await f.waitForFunction(() => srRhythm.audio === 1 && srRhythm.run, null, { timeout: 60000 }).then(() => true, () => false);
  ok('rhythm: a song plays with its sound', played, JSON.stringify(await f.evaluate(() => ({ audio: srRhythm.audio, noSound: srRhythm.noSound, run: srRhythm.run }))));
  await page.waitForTimeout(3000); await shot('6_rr_play');
  sv = (await top.evaluate(() => __city.served.slice())).slice(n0);
  ok('rhythm: the song came from the file', sv.length > 0 && sv.every(s => s[1] > 0), sv.map(s => s[0].replace('rr/audio/', '')).join(', '));
  await f.tap('#pause'); await f.waitForSelector('#pausev:not([hidden])'); await shot('7_rr_pause');
  ok('rhythm: pause has the way back', await f.isVisible('#pCity'));
  await f.tap('#pCity'); await back('rhythm');

  // ---- Sand Billiards ----
  await top.tap('.g[data-g="pool"]'); f = await frameOf();
  ok('billiards: opens inside the city', await f.evaluate(() => window.__SR_CITY === 1 && !!window.SBX));
  const P3 = await f.evaluate(() => 'booted' in window.SBX);                       // Sand Billiards 3 (the 3D table), from city 13 on
  if (P3) await f.waitForFunction(() => SBX.booted, null, { timeout: 30000 });
  await page.waitForTimeout(P3 ? 2400 : 1200); await shot('8_pool_lesson');
  ok('billiards: first screen is the lesson', await f.evaluate(() => getComputedStyle(document.getElementById('lesson')).display !== 'none'));
  if (P3) {
    const i3 = await f.evaluate(() => { const t = SBX.t3; return { t3: !!t, up: t && t.up, d3: document.body.classList.contains('d3') }; });
    ok('billiards: the table is in 3D, upright on a tall screen', i3.t3 && i3.d3 && i3.up === (W / H < 1), JSON.stringify(i3));
    // a real finger: drag back from the cue car and let go (the game fills the window, so its points are the window's)
    const pts = await f.evaluate(() => { const c = SBG.balls[0]; return [SBX.t3.toScreen(c.x, c.y), SBX.t3.toScreen(c.x - 200, c.y)]; });
    const cdp = await ctx.newCDPSession(page), tch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
    await tch('touchStart', pts[0].x, pts[0].y); for (let i = 1; i <= 8; i++) { await tch('touchMove', pts[0].x + (pts[1].x - pts[0].x) * i / 8, pts[0].y + (pts[1].y - pts[0].y) * i / 8); await page.waitForTimeout(30); } await tch('touchEnd');
    await page.waitForTimeout(150);
    const sh = await f.evaluate(() => ({ state: SBG.state, vx: SBG.balls[0].vx, vy: SBG.balls[0].vy }));
    ok('billiards: a finger drags back and the cue car launches the other way', sh.state === 'roll' && sh.vx > 300 && Math.abs(sh.vy) < 0.15 * sh.vx, JSON.stringify(sh));
    await page.waitForTimeout(700); await shot('8b_pool_roll');
    await f.waitForFunction(() => SBG.lessonStep === 1 && SBG.state === 'aim', null, { timeout: 20000 }).then(() => ok('billiards: lesson step 1 done by touch', true), () => ok('billiards: lesson step 1 done by touch', false));
  }
  ok('billiards: the City button is in the top bar', await f.isVisible('#bCity'));
  await f.tap('#bMenu'); await page.waitForTimeout(500); await shot('9_pool_menu');
  ok('billiards: the City button shows on its menu', await f.isVisible('#ovMenu .srcity'));
  await f.tap('#ovMenu .srcity'); await back('billiards');

  // ---- the phone's Back closes a game and keeps the city ----
  if (MODE === 'plain') {
    await top.tap('.g[data-g="pool"]'); f = await frameOf(); await page.waitForTimeout(400);
    await page.goBack().catch(() => { }); await page.waitForTimeout(900);
    ok('Back closes the game, the city stays', await page.evaluate(() => !document.getElementById('game') && !!window.__city && __city.has3d()).catch(() => false));
  }
  await shot('10_city_again');
  ok('nothing asked the web', reqs.length === 0, reqs.slice(0, 5).join(' | '));
  ok('no page errors', errs.length === 0, errs.slice(0, 6).join(' | '));
  console.log(out.join('\n'));
  await browser.close();
})().catch(e => { console.log(out.join('\n')); console.log('TEST CRASHED', e.message.slice(0, 600)); process.exit(2); });
