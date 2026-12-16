// «بلياردو الرمل ٣» on its own, with real touches, the internet cut.
// usage: node tools/test_pool3.js <file.html> [w h] [plain|nogl]     (nogl = the browser has no WebGL: the game must fall back to its 2D table)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const file = path.resolve(process.argv[2]), w = +(process.argv[3] || 829), h = +(process.argv[4] || 690), mode = process.argv[5] || 'plain';
  const tag = `${mode}_${w}x${h}`, shots = path.resolve(__dirname, '../shots3');
  let pass = 0, fail = 0;
  const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS', name, extra || ''); } else { fail++; console.log('FAIL', name, extra || ''); } };
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  if (mode === 'nogl') await ctx.addInitScript(() => { const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : gc.call(this, t, ...a); }; });
  const page = await ctx.newPage(), errs = [], web = [];
  page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); });
  await page.route('**/*', r => { const u = r.request().url(); if (/^(file|data|blob|about):/.test(u)) return r.continue(); web.push(u); return r.abort(); });
  const client = await ctx.newCDPSession(page);
  const touch = (type, x, y) => client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
  const drag = async (a, b) => { await touch('touchStart', a.x, a.y); for (let i = 1; i <= 8; i++) { await touch('touchMove', a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await page.waitForTimeout(30); } await touch('touchEnd'); };
  const tapAt = async p => { await touch('touchStart', p.x, p.y); await page.waitForTimeout(40); await touch('touchEnd'); };
  const shot = n => page.screenshot({ path: `${shots}/t_${tag}_${n}.png` });
  // where a table point is on the screen, in 3D (the game's camera) or on the 2D table
  const scr = (x, y) => page.evaluate(([x, y]) => { if (SBX.t3) return SBX.t3.toScreen(x, y);
    const r = document.getElementById('cv').getBoundingClientRect(), s = Math.min(r.width / (1000 + 114), r.height / (500 + 114)); return { x: r.left + (r.width - 1000 * s) / 2 + x * s, y: r.top + (r.height - 500 * s) / 2 + y * s }; }, [x, y]);
  const st = () => page.evaluate(() => ({ state: SBG.state, mode: SBG.mode, step: SBG.lessonStep, turn: SBG.turn, over: SBG.over, aim: SBG.aim, power: SBG.power, cue: { x: SBG.balls[0].x, y: SBG.balls[0].y, vx: SBG.balls[0].vx, vy: SBG.balls[0].vy, out: SBG.balls[0].out }, n: SBG.balls.filter(b => b.num && !b.out).length }));

  await page.goto('file://' + file, { waitUntil: 'load' });
  await page.waitForFunction(() => window.SBX && window.SBX.booted, null, { timeout: 30000 });
  await page.waitForTimeout(2300);
  const info = await page.evaluate(() => { const t = SBX.t3; return { use3d: SBX.use3d, t3: !!t, d3: document.body.classList.contains('d3'), gl: getComputedStyle(document.getElementById('gl')).display, up: t && t.up, el: t && Math.round(t.el), lesson: getComputedStyle(document.getElementById('lesson')).display, state: SBG.state, mode: SBG.mode }; });
  if (mode === 'nogl') {
    ok('no WebGL: the game keeps its 2D table', info.use3d === false && !info.t3 && !info.d3 && info.gl === 'none', JSON.stringify(info));
    ok('2D table is drawn', await page.evaluate(() => { const c = document.getElementById('cv'), d = c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data; return d[3] > 200; }));
  } else {
    ok('the table is in 3D', info.use3d === true && info.t3 && info.d3 && info.gl !== 'none', JSON.stringify(info));
    ok('the table stands upright on a tall screen, sideways on a wide one', info.up === (w / h < 1), 'up=' + info.up + ' angle=' + info.el);
    const room = await page.evaluate(() => { const t = SBX.t3, r = t.room, pts = [[-52, -52], [1052, -52], [-52, 552], [1052, 552]].map(p => t.toScreen(p[0], p[1])); return { r: { l: r.left, r: r.right, t: r.top, b: r.bottom }, pts }; });
    ok('the whole table is inside its room on the screen', room.pts.every(p => p.x >= room.r.l - 1 && p.x <= room.r.r + 1 && p.y >= room.r.t - 1 && p.y <= room.r.b + 1), JSON.stringify(room.r));
  }
  ok('first screen is the playable lesson', info.lesson !== 'none' && info.mode === 'lesson' && info.state === 'aim');
  await shot('1_lesson');

  // lesson step 1: a real finger drags back from the cue car and lets go
  let s0 = await st();
  await drag(await scr(s0.cue.x, s0.cue.y), await scr(s0.cue.x - 200, s0.cue.y));
  await page.waitForTimeout(120);
  let s1 = await st();
  ok('drag back and release: the cue car launches the opposite way', s1.state === 'roll' && s1.cue.vx > 300 && Math.abs(s1.cue.vy) < 0.12 * s1.cue.vx, `vx=${Math.round(s1.cue.vx)} vy=${Math.round(s1.cue.vy)}`);
  await shot('2_roll');
  await page.waitForFunction(() => SBG.lessonStep === 1 && SBG.state === 'aim', null, { timeout: 20000 }).catch(() => { });
  ok('lesson step 1 done (hit car 1)', (await st()).step === 1);

  // lesson step 2: tap the table to aim (the ghost spot behind car 1 on the line to the corner pocket), then the Shoot button
  let potted = false;
  for (let k = 0; k < 4 && !potted; k++) {
    await page.waitForTimeout(1900);
    const g = await page.evaluate(() => { const b = SBG.balls.find(x => x.num === 1), px = 1000, py = 0, ux = px - b.x, uy = py - b.y, l = Math.hypot(ux, uy); return { x: b.x - ux / l * 34, y: b.y - uy / l * 34, cx: SBG.balls[0].x, cy: SBG.balls[0].y }; });
    await tapAt(await scr(g.x, g.y)); await page.waitForTimeout(100);
    const a = (await st()).aim, want = Math.atan2(g.y - g.cy, g.x - g.cx);
    if (k === 0) ok('tap the table: the aim points where the finger touched', Math.abs(a - want) < 0.02, `aim=${a.toFixed(3)} want=${want.toFixed(3)}`);
    await page.evaluate(() => { const p = document.getElementById('pow'); p.value = 62; p.dispatchEvent(new Event('input', { bubbles: true })); });
    if (k === 0) await shot('3_aim');
    await page.tap('#bShoot');
    await page.waitForFunction(() => SBG.state !== 'roll' && SBG.state !== 'settle', null, { timeout: 20000 }).catch(() => { });
    await page.waitForTimeout(1300);
    potted = (await st()).step === 2;
  }
  ok('lesson step 2 done (potted car 1 with tap + Shoot)', potted);
  await page.waitForTimeout(600);
  await page.tap('#lSkip'); await page.waitForTimeout(600);
  ok('skip opens the menu with all the options', await page.evaluate(() => document.getElementById('ovMenu').classList.contains('show') && document.querySelectorAll('#optMode .opt').length === 3 && document.querySelectorAll('#optLevel .opt').length === 3 && document.querySelectorAll('#lineup .gc').length === 10));
  if (mode !== 'nogl') {
    ok('the line-up shows the 3D cars, every one its own model (no dashed stand-ins)', await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 96; const good = SBX.t3.thumb(4, c); const d = c.getContext('2d').getImageData(0, 0, 96, 96).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
      return good && n > 300 && document.querySelectorAll('#lineup .ruf').length === 0 && !document.querySelector('#lineup .note'); }));
  }
  await page.waitForTimeout(2500); await shot('4_menu');

  // a game against the computer
  await page.tap('#bPlay'); await page.waitForTimeout(2400);
  s0 = await st();
  ok('game starts: ten cars on the table, your turn', s0.state === 'aim' && s0.n === 9 && s0.turn === 0 && s0.mode === 'cpu');
  await shot('5_rack');
  { // the ▶ button turns the aim clockwise on the screen
    const before = s0.aim, c = await scr(s0.cue.x, s0.cue.y), e0 = await scr(s0.cue.x + Math.cos(before) * 120, s0.cue.y + Math.sin(before) * 120);
    const r = await page.evaluate(() => { const b = document.getElementById('bR').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    await touch('touchStart', r.x, r.y); await page.waitForTimeout(450); await touch('touchEnd'); await page.waitForTimeout(80);
    const after = (await st()).aim, e1 = await scr(s0.cue.x + Math.cos(after) * 120, s0.cue.y + Math.sin(after) * 120);
    const cross = (e0.x - c.x) * (e1.y - c.y) - (e0.y - c.y) * (e1.x - c.x);
    ok('▶ turns the aim clockwise on the screen', after > before + 0.1 && cross > 0, `turned ${(after - before).toFixed(2)} rad`);
    await page.evaluate(a => { SBG.aim = a; }, before);
  }
  // the break: drag back hard from the cue car, away from the pack
  { const a = await scr(s0.cue.x, s0.cue.y); let b = await scr(s0.cue.x - 290, s0.cue.y); b = { x: Math.max(3, Math.min(w - 3, b.x)), y: Math.max(3, Math.min(h - 3, b.y)) };
    await drag(a, b); await page.waitForTimeout(120); s1 = await st();
    ok('the break by a drag', s1.state === 'roll' && s1.cue.vx > 600, `vx=${Math.round(s1.cue.vx)}`); }
  await page.waitForTimeout(900); await shot('6_break');
  const back = await page.waitForFunction(() => SBG.over || (SBG.turn === 0 && (SBG.state === 'aim' || SBG.state === 'place')), null, { timeout: 120000 }).then(() => true, () => false);
  ok('the computer plays its turns and the game comes back to you (or ends)', back, JSON.stringify(await st()));
  await page.waitForTimeout(1500); await shot('7_turn');
  if (!(await st()).over) {
    // ball in hand: tap a free spot, the cue car goes exactly there
    const spot = await page.evaluate(() => { SBG.state = 'place'; for (const [x, y] of [[300, 120], [200, 380], [500, 90], [120, 250], [640, 410], [860, 250]]) if (SBG.balls.every(o => o.num === 0 || o.out || Math.hypot(o.x - x, o.y - y) > 60)) return { x, y }; return null; });
    await page.waitForTimeout(700); await shot('8_place');
    await tapAt(await scr(spot.x, spot.y)); await page.waitForTimeout(150); s1 = await st();
    ok('ball in hand: the cue car lands where the finger tapped', s1.state === 'aim' && Math.hypot(s1.cue.x - spot.x, s1.cue.y - spot.y) < 4, `at ${Math.round(s1.cue.x)},${Math.round(s1.cue.y)} want ${spot.x},${spot.y}`);
  }
  await page.tap('#bMenu'); await page.waitForTimeout(400);
  ok('the menu button opens the menu', await page.evaluate(() => document.getElementById('ovMenu').classList.contains('show') && SBG.state === 'menu'));
  ok('asked the web for nothing', web.length === 0, web.slice(0, 3).join(' '));
  ok('no page errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(`${tag}: ${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('TEST CRASHED', e.message); process.exit(2); });
