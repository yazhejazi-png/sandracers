/* «مدينة ساند ريسرز ١٤» (16 Dec 2026; 13 with every billiards car its own model; 13 = 12 with the billiards in 3D) · the front door of the city.
   ONE file that asks the web for nothing: the new games sit inside this page as text blocks (id "g:<key>") and their sounds
   as blocks (id "a:<path>"). A game runs in a frame of its own; it asks this page for its sounds and says when to come back. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var GAMES = { cup: ['كأس الرمل', 'Sand Cup'], rr: ['إيقاع الطريق', 'Road Rhythm'], pool: ['بلياردو الرمل', 'Sand Billiards'] };
  var ORDER = ['cup', 'rr', 'pool'];

  /* ---- what the page remembers (a phone may refuse to keep it for a local file: then it lives until the page closes) ---- */
  var mem = window.__srMem || (window.__srMem = {});
  var store = {
    get: function (k, d) { k = 'sr-city13-' + k; try { var v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch (e) { } return Object.prototype.hasOwnProperty.call(mem, k) ? JSON.parse(mem[k]) : d; },
    set: function (k, v) { k = 'sr-city13-' + k; mem[k] = JSON.stringify(v); try { localStorage.setItem(k, mem[k]); } catch (e) { } }
  };

  /* ---- the blocks inside this file ---- */
  function bytes(id) { var el = document.getElementById(id); if (!el) return null; var s = atob(el.textContent), n = s.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = s.charCodeAt(i); return u; }
  function parsed(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true }); else fn(); }
  /* 'file' = the one offline file (everything in blocks). 'web' = the same city as a hosted page: games and sounds are files beside it */
  var MODE = window.__SR_MODE === 'web' ? 'web' : 'file';
  function sound(path) {
    return new Promise(function (ok) {
      parsed(function () {
        var u = null; try { u = bytes('a:' + path); } catch (e) { }
        if (u || MODE !== 'web') return ok(u);
        fetch('snd/' + path).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { ok(new Uint8Array(b)); }, function () { ok(null); });
      });
    });
  }

  /* ---- small helpers for the screen ---- */
  var noteT = 0;
  function say(ar, en) { var n = $('note'); n.textContent = ar; var s = document.createElement('small'); s.textContent = en; n.appendChild(s); n.classList.add('show'); clearTimeout(noteT); noteT = setTimeout(function () { n.classList.remove('show'); }, 2600); }
  function veil(on, ar, en, tip) {
    var v = $('veil');
    if (on) { $('veilAr').textContent = ar; $('veilEn').textContent = en; $('veilTip').hidden = !tip; if (tip) { $('veilTipAr').textContent = tip[0]; $('veilTipEn').textContent = tip[1]; } v.hidden = false; v.style.opacity = '1'; }
    else { v.style.opacity = '0'; setTimeout(function () { if (v.style.opacity === '0') v.hidden = true; }, 280); }
  }
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  var fsOK = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  function goFull(then) { var el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen; if (!f) return; if (isFull()) { if (then) then(); return; } try { var p = f.call(el, { navigationUI: 'hide' }); if (p && p.then) p.then(function () { if (then) then(); }, function () { }); } catch (e) { } }
  function endFull() { var f = document.exitFullscreen || document.webkitExitFullscreen; if (!f || !isFull()) return; try { var p = f.call(document); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  /* a racing game wants the phone sideways and the rhythm game wants it upright: only asked on a long narrow screen (the Fold's cover) */
  var TURN = { cup: 'landscape', rr: 'portrait' }, TIPS = { landscape: ['لفّ الجوال بالعرض', 'Turn the phone sideways'], portrait: ['امسك الجوال واقف', 'Hold the phone upright'] };
  function turnFor(key) { var a = innerWidth / innerHeight, t = TURN[key]; return (t === 'landscape' && a < 0.62) || (t === 'portrait' && a > 1.6) ? t : null; }
  function lockTurn(t) { try { var o = screen.orientation; if (t && o && o.lock) { var p = o.lock(t); if (p && p.catch) p.catch(function () { }); } } catch (e) { } }
  function freeTurn() { try { var o = screen.orientation; if (o && o.unlock) o.unlock(); } catch (e) { } }
  function paint() { $('bFull').classList.toggle('off', !isFull()); $('bSnd').classList.toggle('off', !store.get('snd', 1)); }

  /* ---- a game in its frame ---- */
  var frame = null, opening = null, pushed = false, served = [], veilMin = 500;
  function openGame(key) {
    if (frame || opening || !GAMES[key]) return;
    opening = key;
    var g = GAMES[key], turn = turnFor(key); veil(true, g[0], g[1], turn && TIPS[turn]); veilMin = turn ? 1500 : 500;
    var card = document.querySelector('.g[data-g="' + key + '"]'); if (card) card.classList.add('go');
    hubSound(false);
    if (fsOK && store.get('full', 1)) goFull(function () { lockTurn(turn); });
    parsed(function () { setTimeout(function () { start(key); }, 90); });
  }
  function start(key) {
    var html = null;
    try { var u = bytes('g:' + key); if (u) html = new TextDecoder('utf-8').decode(u); } catch (e) { }
    if (!html && MODE !== 'web') { opening = null; veil(false); unmark(); say('ما لقيت اللعبة جوّا الملف', 'This game is missing from the file'); hubSound(true); return; }
    running = false;
    var f = document.createElement('iframe'), t0 = Date.now();
    f.id = 'game'; f.title = GAMES[key][1];
    f.setAttribute('allow', 'autoplay *; fullscreen *; gamepad *'); f.setAttribute('allowfullscreen', '');
    f.addEventListener('load', function () {
      setTimeout(function () { if (frame !== f) return; veil(false); $('hub').style.visibility = 'hidden'; try { f.contentWindow.focus(); } catch (e) { } }, Math.max(0, veilMin - (Date.now() - t0)));
    });
    if (html) f.srcdoc = html; else f.src = 'g/' + key + '.html';
    frame = f; opening = null;
    document.body.appendChild(f);
    try { history.pushState({ srGame: key }, ''); pushed = true; } catch (e) { pushed = false; }
  }
  function unmark() { var c = document.querySelectorAll('.g.go'); for (var i = 0; i < c.length; i++) c[i].classList.remove('go'); }
  function closeGame() {
    if (!frame) return;
    try { frame.remove(); } catch (e) { }
    frame = null; pushed = false; unmark(); freeTurn();
    $('hub').style.visibility = ''; veil(false); resume(); hubSound(true); paint();
    try { window.focus(); } catch (e) { }
  }
  function leave() {
    if (!frame) return;
    var f = frame;
    if (pushed) { pushed = false; try { history.back(); } catch (e) { } setTimeout(function () { if (frame === f) closeGame(); }, 450); }
    else closeGame();
  }
  addEventListener('popstate', function () { if (frame) closeGame(); });
  addEventListener('message', function (e) {
    var d = e.data; if (!d || !frame || e.source !== frame.contentWindow) return;
    if (d.sr === 'audio') {
      var src = e.source, id = d.id, path = String(d.path);
      sound(path).then(function (u) {
        served.push([path, u ? u.length : -1]);
        try { if (u) src.postMessage({ sr: 'audio', id: id, buf: u.buffer }, '*', [u.buffer]); else src.postMessage({ sr: 'audio', id: id, err: 1 }, '*'); } catch (x) { }
      });
    } else if (d.sr === 'exit') leave();
  });

  /* ---- the city's own soft music (a clean mood, no wind): only on the front door, never under a game ---- */
  var AC = null, gain = null, touched = false, wantSound = true;
  function hubSound(on) {
    wantSound = on;
    if (!on || !store.get('snd', 1) || document.hidden) { if (AC) { try { var p = AC.suspend(); if (p && p.catch) p.catch(function () { }); } catch (e) { } } return; }
    if (!touched) return;
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      try { AC = new C(); } catch (e) { AC = null; return; }
      gain = AC.createGain(); gain.gain.value = 0; gain.connect(AC.destination);
      sound('cup/a/sunset-drive-100.mp3').then(function (u) {
        if (!u) return;
        try {
          AC.decodeAudioData(u.buffer, function (b) {
            var s = AC.createBufferSource(); s.buffer = b; s.loop = true; s.connect(gain); s.start();
            gain.gain.setValueAtTime(0, AC.currentTime); gain.gain.linearRampToValueAtTime(0.26, AC.currentTime + 2.5);
          }, function () { });
        } catch (e) { }
      });
    }
    try { var r = AC.resume(); if (r && r.catch) r.catch(function () { }); } catch (e) { }
  }
  addEventListener('pointerdown', function () { if (touched) return; touched = true; setTimeout(function () { if (wantSound && !frame && !opening) hubSound(true); }, 500); }, true);
  addEventListener('keydown', function () { if (touched) return; touched = true; setTimeout(function () { if (wantSound && !frame && !opening) hubSound(true); }, 500); }, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (AC) { try { AC.suspend(); } catch (e) { } } } else if (wantSound && !frame) hubSound(true); });

  /* ---- buttons ---- */
  var cards = [].slice.call(document.querySelectorAll('.g'));
  cards.forEach(function (b) { b.addEventListener('click', function () { openGame(b.getAttribute('data-g')); }); });
  if (!fsOK) $('bFull').hidden = true;
  $('bFull').onclick = function () { if (isFull()) { store.set('full', 0); endFull(); } else { store.set('full', 1); goFull(); } };
  $('bSnd').onclick = function () { var on = !store.get('snd', 1); store.set('snd', on ? 1 : 0); touched = true; hubSound(!frame && !opening); paint(); };
  document.addEventListener('fullscreenchange', paint); document.addEventListener('webkitfullscreenchange', paint);
  paint();
  /* ---- on the hosted page only: save the one offline file to the phone ---- */
  var OFF = window.__SR_OFF || null, saver = null, saving = false;
  function sheet(ar, en, steps) {
    $('shAr').textContent = ar; $('shEn').textContent = en;
    var ol = $('shSteps'); ol.textContent = ''; ol.hidden = !steps;
    (steps || []).forEach(function (st) { var li = document.createElement('li'), b = document.createElement('b'), sm = document.createElement('small'); b.textContent = st[0]; sm.textContent = st[1]; li.appendChild(b); li.appendChild(sm); ol.appendChild(li); });
    $('sheet').hidden = false;
  }
  $('shOk').onclick = function () { $('sheet').hidden = true; };
  var HOW = [['افتح «ملفاتي» وروح «التنزيلات»', 'Open My Files, then Downloads'], ['اضغط على الملف وافتحه بكروم أو إنترنت سامسونج', 'Tap the file and open it with Chrome or Samsung Internet'], ['خلاص، يشتغل بدون نت. خلّي الملف في الجوال', 'Done: it plays with no internet. Keep the file on the phone']];
  function hex(buf) { var u = new Uint8Array(buf), s = ''; for (var i = 0; i < u.length; i++) s += (u[i] < 16 ? '0' : '') + u[i].toString(16); return s; }
  function saveLabel(ar, en) { var b = $('bSave'); b.querySelector('b').textContent = ar; b.querySelector('small').textContent = en; }
  function saveIdle() { saveLabel('حمّلها للعب بدون نت', 'Save for offline · ' + Math.round(OFF.bytes / 1048576) + ' MB'); }
  var saverState = 'wait';                       /* 'wait' the host has not answered yet · 'ok' · 'none' this view cannot save */
  function cannotSave() { sheet('الحفظ مو شغّال في هذا العرض', 'Saving is not available in this view', [['افتح نفس الرابط في كروم (وأنت داخل بحسابك) واضغط «حمّلها»', 'Open the same link in Chrome, signed in, and press Save'], HOW[0], HOW[1]]); }
  function waitSaver(ms) { return new Promise(function (ok) { var t0 = Date.now(); (function look() { if (saverState !== 'wait' || Date.now() - t0 > ms) ok(); else setTimeout(look, 200); })(); }); }
  async function saveOffline() {
    if (saving || !OFF) return; saving = true; $('bSave').classList.add('busy');
    try {
      if (saverState === 'wait') { saveLabel('لحظة', 'One moment'); await waitSaver(12000); }
      if (saverState !== 'ok' || !saver) throw { code: 'unavailable' };
      var parts = [], got = 0;
      for (var i = 0; i < OFF.parts.length; i++) {
        saveLabel('أجهّز الملف ' + Math.round(got / OFF.bytes * 100) + '٪', 'Getting the file ready');
        var r = await fetch('off/' + OFF.parts[i].name); if (!r.ok) throw { code: 'fetch' };
        var buf = await r.arrayBuffer(); if (buf.byteLength !== OFF.parts[i].bytes) throw { code: 'broken' };
        if (window.crypto && crypto.subtle) { var hsh = hex(await crypto.subtle.digest('SHA-256', buf)); if (hsh !== OFF.parts[i].sha256) throw { code: 'broken' }; }
        parts.push(buf); got += buf.byteLength;
      }
      saveLabel('وافق على الحفظ', 'Confirm the save');
      var blob = new Blob(parts, { type: 'text/html' }); if (blob.size !== OFF.bytes) throw { code: 'broken' };
      await saver.save({ filename: OFF.name, data: blob });
      sheet('انحفظ الملف ✓', 'Saved: ' + OFF.name, HOW);
    } catch (e) {
      var c = e && e.code;
      if (c === 'declined') say('ما انحفظ. اضغط الزر مرة تانية لو تبغاه', 'Not saved. Press the button again if you want it');
      else if (c === 'rate_limited') say('لحظة وجرّب مرة تانية', 'Wait a moment and try again');
      else if (c === 'fetch' || c === 'broken' || (e instanceof TypeError)) say('التحميل انقطع. تأكد من النت وجرّب مرة تانية', 'The download broke. Check the internet and try again');
      else cannotSave();
    }
    saving = false; $('bSave').classList.remove('busy'); saveIdle();
  }
  if (MODE === 'web' && OFF) {
    document.documentElement.classList.add('web');
    $('bSave').onclick = saveOffline; saveIdle(); $('bSave').hidden = false;
    var ver = document.querySelector('#ft .ver'); if (ver) { ver.firstChild.nodeValue = 'النسخة ١٤'; var vi = ver.querySelector('i'); if (vi) vi.textContent = 'Version 14'; }
    /* the page's host hands over its file saver a little after the page starts; it may also never come (then the button says so) */
    var tries = 0, askSaver = function () {
      var c = window.claude;
      if (c && typeof c.use === 'function') { try { c.use('downloads').then(function (d) { saver = d || null; saverState = d ? 'ok' : 'none'; }, function () { saverState = 'none'; }); } catch (e) { saverState = 'none'; } return; }
      if (++tries < 240) setTimeout(askSaver, 500); else saverState = 'none';
    };
    askSaver();
  }
  /* arrows and a gamepad can pick a card too */
  var focusI = -1;
  function focusCard(i) { focusI = (i + cards.length) % cards.length; cards[focusI].focus({ preventScroll: true }); }
  addEventListener('keydown', function (e) {
    if (frame || opening) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowUp') { focusCard(focusI < 0 ? 0 : focusI - 1); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'ArrowDown') { focusCard(focusI + 1); e.preventDefault(); }
    else if (k === '1' || k === '2' || k === '3') openGame(ORDER[+k - 1]);
  });
  var padT = 0, padHeld = false;
  function pad(dt) {
    if (!navigator.getGamepads) return; var ps; try { ps = navigator.getGamepads(); } catch (e) { return; }
    for (var i = 0; i < ps.length; i++) { var p = ps[i]; if (!p || !p.connected) continue;
      var ax = (p.axes && p.axes.length > 1) ? [p.axes[0], p.axes[1]] : [0, 0], b = function (n) { return p.buttons[n] && p.buttons[n].pressed; };
      var prev = b(14) || b(12) || ax[0] < -0.6 || ax[1] < -0.6, next = b(15) || b(13) || ax[0] > 0.6 || ax[1] > 0.6, go = b(0) || b(9);
      padT -= dt;
      if (!prev && !next && !go) { padHeld = false; padT = 0; return; }
      if (go) { if (!padHeld) { padHeld = true; if (focusI < 0) focusCard(0); else openGame(cards[focusI].getAttribute('data-g')); } return; }
      if (padT <= 0) { padT = padHeld ? 0.22 : 0.4; padHeld = true; if (focusI < 0) focusCard(0); else focusCard(focusI + (next ? 1 : -1)); }
      return; }
  }

  /* ---- the picture behind the cards: the city gate in real 3D, the same world builder and the same car kit as the games ---- */
  var renderer = null, camera = null, world = null, T = null, C = null, yawN = 0, running = false, last = 0, clock = 0, flick = [], cars = [], cam = null;
  var GATE = 6, SPOT = 24, BACK = (SPOT - GATE) * 2, BANNER_TOP = 10.5;      // the cars stand 36 m past the gate; the banner's top edge is 10.5 m up
  var HUB = { id: 'city', ar: 'المدينة', en: 'The City', laps: 1, width: 16, music: '', qibla: 0,
    sky: { top: '#3F86BF', mid: '#73B2D5', hor: '#FDD9A0', fog: '#F3C98F', sun: [-0.42, 0.2, -0.88], sunCol: '#FFE2A8', light: '#FFF1D6', amb: '#C9D8E6', gnd: '#D9A265' },
    land: { a: '#E9A24A', b: '#D48741', c: '#A65E22', hill: 1.2, hillWl: 400, dune: 40 }, palms: 170, rocks: 34, tents: 0, arches: 0, city: 40 };
  function init3d() {
    HUB.pts = TRACKS[1].pts; HUB.cut = TRACKS[1].cut;
    var gl = $('gl');
    renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    camera = new THREE.PerspectiveCamera(46, 1, 0.3, 6500);
    var KIT = window.TrackCars(THREE, makeEnv(), DOOR_96);
    T = buildTrack(HUB);
    var s0 = T.S[SPOT]; yawN = s0.yaw;
    /* a low sun inside the gate's arch, a little to the dune side: the logo's picture */
    HUB.sky.sun = [-Math.sin(yawN) - s0.nx * 0.1, 0.075, -Math.cos(yawN) - s0.nz * 0.1];
    world = makeWorld(T, KIT); renderer.setClearColor(world.scene.fog.color);
    var scene = world.scene, R = rng(96);
    /* the sun sits behind the cars, so a soft warm light from the camera's side keeps their faces bright */
    var fill = new THREE.DirectionalLight('#FFE7C4', 0.66); fill.position.set(s0.x + Math.sin(yawN) * 40 + s0.nx * 12, T.H(s0.x, s0.z) + 16, s0.z + Math.cos(yawN) * 40 + s0.nz * 12); fill.target.position.set(s0.x, T.H(s0.x, s0.z) + 1, s0.z); scene.add(fill); scene.add(fill.target);
    var shadowTex = tex(cnv(64, 128, function (c) { var g = c.createRadialGradient(32, 64, 4, 32, 64, 60); g.addColorStop(0, 'rgba(10,6,4,.62)'); g.addColorStop(0.6, 'rgba(10,6,4,.4)'); g.addColorStop(1, 'rgba(10,6,4,0)'); c.fillStyle = g; c.save(); c.translate(32, 64); c.scale(0.55, 1); c.translate(-32, -64); c.fillRect(-40, 0, 150, 128); c.restore(); }));
    var glowTex = tex(cnv(128, 128, function (c) { var r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.4, 'rgba(255,255,255,.36)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }));
    var fireTex = tex(cnv(64, 128, function (c) { var g = c.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, 'rgba(255,246,200,.95)'); g.addColorStop(0.28, 'rgba(253,191,106,.9)'); g.addColorStop(0.62, 'rgba(232,96,34,.62)'); g.addColorStop(1, 'rgba(174,61,32,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(32, 2); c.bezierCurveTo(66, 62, 60, 126, 32, 126); c.bezierCurveTo(4, 126, -2, 62, 32, 2); c.fill(); }));
    function put(id, turn) {
      var g = new THREE.Group(), mesh = KIT.build(id), v = KIT.VIS[id];
      mesh.position.y = KIT.ride(id); g.add(mesh);
      var sg = new THREE.PlaneGeometry(v.shadow[0] * 1.9, v.shadow[1] * 1.45); sg.rotateX(-Math.PI / 2);
      var sh = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })); sh.position.y = 0.05; g.add(sh);
      if (v.front) for (var k = 0; k < v.front.length; k++) v.front[k].pivot.rotation.y = turn * 0.9;
      if (v.red) v.red.emissiveIntensity = 0.9;
      scene.add(g); var car = { g: g, turn: turn, parts: [] }; cars.push(car); return car;
    }
    function halo(car, colour, fire) {
      var grp = new THREE.Group(); scene.add(grp); car.halo = grp;
      var pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
      var disc = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: glowTex, color: colour, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, fog: false }));
      disc.scale.set(11, 1, 11); disc.position.y = 0.03; grp.add(disc);
      var aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: colour, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      aura.scale.set(7.4, 4.6, 1); aura.position.set(0, 1.15, -1.9); grp.add(aura);
      var ph = R() * 9;
      flick.push(function (t) { disc.material.opacity = 0.52 + 0.16 * Math.sin(t * 1.3 + ph); aura.material.opacity = 0.27 + 0.07 * Math.sin(t * 1.1 + ph + 1); });
      if (!fire) return;
      for (var i = 0; i < 9; i++) (function (i) {      /* small flames round the tail, behind the car as the camera sees it */
        var a = Math.PI * (0.38 + 0.7 * i / 8), r = 2.05 + (i % 2) * 0.45 + R() * 0.2, big = 0.7 + R() * 0.5, p = R() * 9;
        var f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        f.center.set(0.5, 0.06); f.position.set(Math.cos(a) * r * 1.08, 0.02, -Math.sin(a) * r * 1.55 + 0.7); grp.add(f);
        flick.push(function (t) { var k = 1 + 0.2 * Math.sin(t * 9 + p) + 0.13 * Math.sin(t * 21 + p * 2); f.scale.set(0.62 * big * (2 - k), 1.15 * big * k, 1); f.material.opacity = 0.75 + 0.2 * Math.sin(t * 13 + p); });
      })(i);
    }
    /* a skyline behind the gate on the city side («الزرقا» stands on that side, the dunes are on «حبتين»'s) */
    (function () {
      var wt = tex(cnv(64, 128, function (c) { c.fillStyle = '#F1E2C6'; c.fillRect(0, 0, 64, 128); for (var y = 6; y < 124; y += 15) for (var x = 6; x < 60; x += 14) { c.fillStyle = R() < 0.4 ? '#FDBF6A' : '#6B4424'; c.fillRect(x, y, 8, 10); c.fillStyle = '#3A2414'; c.fillRect(x, y, 8, 2); } }));
      var g = T.S[GATE], list = [], tall = [], tries = 0, dummy = new THREE.Object3D();
      while (list.length < 44 && tries++ < 900) {
        var back = 46 + R() * 380, lat = 24 + R() * R() * 250, x = g.x - g.tx * back + g.nx * lat, z = g.z - g.tz * back + g.nz * lat;
        if (T.distTo(x, z, 3) < T.W + 17) continue;
        var hgt = 11 + R() * R() * 58, b = { x: x, z: z, y: T.H(x, z) + hgt / 2 - 1, sx: 10 + R() * 13, sy: hgt, sz: 10 + R() * 13, ry: (R() * 4 | 0) * Math.PI / 2 + (R() - 0.5) * 0.3, c: ['#FFFFFF', '#F6DDBB', '#E9C79C', '#FFE9CF'][R() * 4 | 0] };
        list.push(b); if (list.length % 11 === 3) tall.push({ x: x + 10, y: T.H(x, z), z: z + 10 });
      }
      var m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: wt }), list.length);
      list.forEach(function (p, i) { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, p.ry, 0); dummy.scale.set(p.sx, p.sy, p.sz); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, new THREE.Color(p.c)); });
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m);
      var mg = new THREE.CylinderGeometry(1.1, 1.5, 34, 8); mg.translate(0, 17, 0); var cap = new THREE.ConeGeometry(1.7, 6, 8); cap.translate(0, 37, 0);
      var mm = new THREE.InstancedMesh(KIT.merge([mg.toNonIndexed(), cap.toNonIndexed()]), new THREE.MeshLambertMaterial({ color: '#FFF1DA' }), tall.length);
      tall.forEach(function (p, i) { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); mm.setMatrixAt(i, dummy.matrix); });
      mm.instanceMatrix.needsUpdate = true; scene.add(mm);
    })();
    /* «الزرقا» on the city side with her blue halo, «حبتين» on the dune side in red with fire, «تمن» coming out of the gate */
    var zq = put('zarqa', -0.3), hb = put('habtain', 0.3), tm = put('tamn', 0);
    zq.side = 1; hb.side = -1; tm.side = 0; tm.at = GATE + 7;
    halo(zq, '#3FA2FF', false); halo(hb, '#FF4A22', true);
    C = { x: s0.x, y: T.H(s0.x, s0.z) + 0.17, z: s0.z };
    resize(); addEventListener('resize', resize);
    return true;
  }
  /* where the cars stand and how the camera frames them: the banner under the title, the cars above the cards, on any screen */
  function layout() {
    var w = innerWidth, h = innerHeight;
    var top = $('hd').getBoundingClientRect().bottom, bot = $('low').getBoundingClientRect().top;
    if (!(bot > top + 60)) { top = h * 0.22; bot = h * 0.62; }
    var band = bot - top, narrow = w / h < 0.72, off = narrow ? 2.25 : 3.2, halfCars = off + (narrow ? 1.3 : 2.3), best = null;
    for (var hi = 0; hi < 3; hi++) for (var d = 11; d <= 46; d++) {
      var hc = [1.3, 1.75, 2.3][hi], span = (BANNER_TOP - hc) / (d + BACK) + hc / (d - 2.7);
      var f = Math.min(0.93 * band / span, 0.47 * w * d / halfCars, 0.485 * w * (d + BACK) / 13.2), fov = 2 * Math.atan(h / 2 / f) * 180 / Math.PI;
      if (fov > 76 || fov < 15) continue;
      var score = f / d - hi * 0.4;
      if (!best || score > best.score) best = { score: score, d: d, hc: hc, f: f, fov: fov, span: span };
    }
    if (!best) best = { d: 16, hc: 1.75, f: h, fov: 53, span: 0.3 };
    var px = best.f * best.span, slack = Math.max(0, band - px);
    best.horizon = top + slack * 0.72 + best.f * (BANNER_TOP - best.hc) / (best.d + BACK);
    cam = best;
    for (var i = 0; i < cars.length; i++) {
      var c = cars[i], s = T.S[c.at || SPOT], o = c.side * off, x = s.x + s.nx * o, z = s.z + s.nz * o, y = T.H(x, z) + 0.17;
      c.g.position.set(x, y, z); c.g.rotation.y = s.yaw + c.turn;
      if (c.halo) { c.halo.position.set(x, y - 0.12, z); c.halo.rotation.y = s.yaw; }
    }
  }
  function resize() { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); layout(); }
  var layT = 0;
  function draw(dt) {
    var w = innerWidth, h = innerHeight;
    layT -= dt; if (layT <= 0 || !cam) { layT = 1.2; layout(); }
    var a = yawN + Math.sin(clock * 0.21) * 0.085, px = C.x + Math.sin(a) * cam.d, pz = C.z + Math.cos(a) * cam.d, py = C.y + cam.hc + 0.05 * Math.sin(clock * 0.33);
    camera.position.set(px, Math.max(T.H(px, pz) + 0.6, py), pz);
    camera.fov = cam.fov; camera.aspect = w / h;
    camera.setViewOffset(w, h, 0, Math.round(h / 2 - cam.horizon), w, h);
    camera.updateProjectionMatrix();
    camera.lookAt(C.x, camera.position.y, C.z);
    for (var i = 0; i < flick.length; i++) flick[i](clock);
    world.tick(dt, clock, camera); renderer.render(world.scene, camera);
  }
  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; clock += dt;
    pad(dt);
    if (renderer) { try { draw(dt); } catch (e) { renderer = null; $('gl').style.display = 'none'; } }
  }
  function resume() { if (running) return; running = true; last = 0; requestAnimationFrame(loop); }
  function boot() {
    try { if (!init3d()) throw 0; } catch (e) { renderer = null; $('gl').style.display = 'none'; }
    resume();
  }
  var booted = false, go = function () { if (booted) return; booted = true; boot(); };
  try { document.fonts.load('700 60px "SR Line"', 'مدينة SAND').then(go, go); } catch (e) { }
  setTimeout(go, 1500);

  /* for the test bench */
  window.__city = { mode: MODE, sound: sound, served: served, open: openGame, close: closeGame, leave: leave, frame: function () { return frame; }, bytes: bytes, has3d: function () { return !!renderer; }, clock: function () { return clock; } };
})();
