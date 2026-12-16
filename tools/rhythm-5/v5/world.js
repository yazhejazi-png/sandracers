/* Road Rhythm 4: the 3D road (three.js) at the Sand Cup's level: the glossy car kit of the track game (eight cars, «تمن» with them),
   real sun shadows, rolling land beside the road, a grained road, the Arabian night sky.
   Everything rides the same road: a note that is `dt` seconds away sits dt * speed metres ahead of the hit line. */
window.RRWorld = function (canvas, MAPS, LANECOL) {
  'use strict';
  const T = THREE, rnd = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const LW = 2.1, HITZ = 5.8, CARZ = 0.9, FOV = 58, PITCH = 14 * Math.PI / 180, HLY = 0.17;   // HLY: how far under the screen centre the hit line sits (share of the half height)
  const Rn = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  Rn.setClearColor('#73B2D5'); Rn.shadowMap.enabled = true; Rn.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 0.5, 700);
  scene.fog = new T.Fog('#F3BC81', 70, 250);
  const steps = vals => { const t = new T.DataTexture(new Uint8Array(vals), vals.length, 1, T.LuminanceFormat); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  const TOON = steps([120, 190, 255]);
  const toon = (c, o) => new T.MeshPhongMaterial(Object.assign({ color: c, specular: 0x24272c, shininess: 20 }, o || {}));
  const cnv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const ENV = (() => { const face = (a, b) => cnv(32, 32, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, h); });
    const side = face('#73B2D5', '#FDBF6A'), t = new T.CubeTexture([side, side, face('#5B9CC6', '#73B2D5'), face('#D48741', '#A65E22'), side, side]); t.needsUpdate = true; return t; })();
  const KIT = window.TrackCars(T, ENV, null);
  const glossy = (c, o) => new T.MeshPhongMaterial(Object.assign({ color: c, specular: 0xffffff, shininess: 110, envMap: ENV, reflectivity: 0.22, combine: T.AddOperation }, o || {}));
  const basic = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  const mesh = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (p) p.add(o); return o; };
  const mix = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
  const dot = (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(k); })();

  let NL = 3, MAP = MAPS[0], NIGHT = false, SPEED = 30, roadW = 8, W = 1, H = 1;
  const hemi = new T.HemisphereLight('#CFE6F5', '#D7965A', 0.55), sunL = new T.DirectionalLight('#FFE6C2', 0.85);
  sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0007; sunL.shadow.normalBias = 0.03;
  { const c = sunL.shadow.camera; c.left = -40; c.right = 40; c.top = 52; c.bottom = -40; c.near = 20; c.far = 320; c.updateProjectionMatrix(); }
  sunL.target.position.set(0, 0, 26); sunL.position.set(-58, 92, 26 + 74); scene.add(hemi, sunL, sunL.target);
  const stage = new T.Group(); scene.add(stage);            // everything that is rebuilt per stage

  /* ---- the sky: gradient, sun or moon, clouds, stars, the far line of the land (all of them keep moving) ---- */
  const skyCv = document.createElement('canvas'); skyCv.width = 4; skyCv.height = 256; const skyTex = new T.CanvasTexture(skyCv); scene.background = skyTex;
  const horizonY = () => 0.5 - Math.tan(PITCH) / Math.tan(FOV * Math.PI / 360) / 2;   // where the horizon sits on the screen (0 = top)
  function paintSky() {
    const x = skyCv.getContext('2d'), sk = MAP.sky[NIGHT ? 1 : 0], hy = horizonY(), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, sk[0]); g.addColorStop(Math.max(0.05, hy), sk[1]); g.addColorStop(1, sk[1]); x.fillStyle = g; x.fillRect(0, 0, 4, 256); skyTex.needsUpdate = true;
    scene.fog.color.set(sk[1]);
  }
  const glowTex = new T.CanvasTexture(cnv(256, 256, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.1, 'rgba(255,255,255,.95)'); r.addColorStop(0.22, 'rgba(255,255,255,.42)'); r.addColorStop(0.5, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }));
  const cloudTex = new T.CanvasTexture(cnv(256, 128, g => { let s = 77; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 30; i++) { const x = 44 + R() * 168, y = 56 + R() * 30, r = 16 + R() * 28, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } }));
  const sun = new T.Sprite(new T.SpriteMaterial({ map: glowTex, fog: false, transparent: true, depthWrite: false })); sun.renderOrder = -5; scene.add(sun);
  const sunCore = new T.Mesh(new T.CircleGeometry(1, 40), basic('#FFE9B8', { fog: false, depthWrite: false })); sunCore.renderOrder = -4; scene.add(sunCore);
  const clouds = []; for (let i = 0; i < 9; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, fog: false, transparent: true, depthWrite: false, opacity: 0.5 })); s.renderOrder = -3; scene.add(s); clouds.push(s); }
  /* the night sky over the Hijaz (21.5 N) on a winter evening, the Hunter due south (straight ahead): real bright stars first, faint ones round them */
  const ARAB_STARS = [[6.75, -16.7, 3], [6.4, -52.7, 2.6], [5.24, -8.2, 2.4], [5.92, 7.4, 2.4], [5.42, 6.35, 1.8], [5.8, -9.67, 1.7], [5.68, -1.94, 1.8], [5.6, -1.2, 1.9], [5.53, -0.3, 1.7],
    [4.6, 16.5, 2.3], [5.28, 46, 2.5], [7.65, 5.2, 2.3], [7.76, 28, 2.1], [7.58, 31.9, 1.9], [5.44, 28.6, 1.8], [10.14, 11.97, 2], [6.98, -28.97, 1.9], [7.14, -26.4, 1.7], [6.38, -17.96, 1.6],
    [6.63, 16.4, 1.6], [5.99, 44.95, 1.6], [3.14, 40.96, 1.5], [3.41, 49.86, 1.7], [2.12, 23.46, 1.6], [3.79, 24.1, 1.3], [3.76, 24.4, 1.1], [3.82, 23.9, 1.1], [3.77, 23.8, 1], [3.8, 24.5, 1], [3.74, 24.2, 1]];
  const starDir = (ra, dec) => { const lat = 21.5 * Math.PI / 180, ha = (5.8 - ra) * 15 * Math.PI / 180, d = dec * Math.PI / 180, alt = Math.asin(Math.sin(d) * Math.sin(lat) + Math.cos(d) * Math.cos(lat) * Math.cos(ha)),
    az = Math.atan2(-Math.cos(d) * Math.sin(ha), Math.sin(d) * Math.cos(lat) - Math.cos(d) * Math.sin(lat) * Math.cos(ha)); return [Math.cos(alt) * Math.sin(az), Math.sin(alt), -Math.cos(alt) * Math.cos(az)]; };
  const starGeo = new T.BufferGeometry(), bigGeo = new T.BufferGeometry(); { const p = [], q = []; for (const [ra, dec] of ARAB_STARS) { const d = starDir(ra, dec); if (d[1] > 0.03) q.push(d[0] * 520, d[1] * 520, d[2] * 520); }
    for (let i = 0; i < 420; i++) { const a = rnd() * Math.PI * 2, y = 0.05 + rnd() * 0.95, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 530, y * 530, Math.sin(a) * r * 530); }
    starGeo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); bigGeo.setAttribute('position', new T.Float32BufferAttribute(q, 3)); }
  const bigStars = new T.Points(bigGeo, new T.PointsMaterial({ color: '#FFFFFF', size: 3.6, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false })); bigStars.renderOrder = -6; scene.add(bigStars);
  const stars = new T.Points(starGeo, new T.PointsMaterial({ color: '#F4F2FF', size: 1.7, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false })); stars.renderOrder = -6; scene.add(stars);
  const horCv = document.createElement('canvas'); horCv.width = 2048; horCv.height = 160; const horTex = new T.CanvasTexture(horCv); horTex.wrapS = T.RepeatWrapping; horTex.repeat.set(2, 1);
  const hor = new T.Mesh(new T.PlaneGeometry(1500, 58), new T.MeshBasicMaterial({ map: horTex, transparent: true, fog: false, depthWrite: false })); hor.position.set(0, 28.2, 420); hor.rotation.y = Math.PI; hor.renderOrder = -2; scene.add(hor);
  function paintHorizon() {
    const x = horCv.getContext('2d'), w = horCv.width, h = horCv.height, sk = MAP.sky[NIGHT ? 1 : 0], gd = MAP.ground[NIGHT ? 1 : 0];
    x.clearRect(0, 0, w, h);
    const kind = { dunes: 'dune', redsand: 'dune', hail: 'dune', mountains: 'mount', baha: 'mount', alula: 'mesa', lot: 'low', track: 'low' }[MAP.hor] || 'city';
    const R = (s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(MAP.id.length * 7919 + MAP.id.charCodeAt(0) * 31);
    const wave = (base, amp, f, ph, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h);
      for (let i = 0; i <= w; i += 4) { const u = i / w * Math.PI * 2; let y = base - amp * (0.5 + 0.5 * Math.sin(u * f + ph)) - amp * 0.35 * (0.5 + 0.5 * Math.sin(u * f * 2.3 + ph * 1.7)); x.lineTo(i, y); } x.lineTo(w, h); x.closePath(); x.fill(); };
    const far = mix(sk[1], gd, 0.35), near = mix(sk[1], gd, 0.7);
    if (kind === 'dune') { wave(h, 58, 3, 1, mix(sk[1], gd, 0.22)); wave(h, 40, 5, 2.4, far); wave(h, 22, 7, 4, near); }
    else if (kind === 'mount' || kind === 'mesa') {
      for (let L = 0; L < 2; L++) { x.fillStyle = L ? near : mix(sk[1], NIGHT ? '#1a2238' : '#6f7fa0', 0.55); x.beginPath(); x.moveTo(0, h); let y = h - (L ? 40 : 80);
        for (let i = 0; i <= w; i += (kind === 'mesa' ? 46 : 26)) { const t = R(); y = kind === 'mesa' ? h - (L ? 22 : 50) - (t > 0.55 ? (L ? 34 : 60) : 0) - t * 10 : clamp(y + (R() - 0.5) * (L ? 44 : 70), h - (L ? 78 : 140), h - (L ? 18 : 46)); x.lineTo(i, y); if (kind === 'mesa') x.lineTo(i + 40, y); }
        x.lineTo(w, h); x.closePath(); x.fill(); }
      const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); x.fillStyle = far; x.fillRect(0, h - 8, w, 8);
    } else if (kind === 'low') { wave(h, 26, 4, 1, far); x.fillStyle = near; for (let i = 0; i < w; i += 90) { const bh = 14 + R() * 20; x.fillRect(i + R() * 30, h - bh, 50 + R() * 30, bh); } }
    else { /* a city on the far line: towers, lit windows at night */
      wave(h, 18, 3, 2, far);
      for (let L = 0; L < 2; L++) for (let i = 0; i < w; ) { const bw = 16 + R() * 34, bh = (L ? 26 : 50) + R() * (L ? 46 : 86) * (R() > 0.82 ? 1.5 : 1); x.fillStyle = L ? near : far; x.fillRect(i, h - bh, bw, bh);
        if (MAP.hor === 'tokyo' || MAP.hor === 'dubai' || MAP.hor === 'riyadh') { if (R() > 0.86) { x.beginPath(); x.moveTo(i + bw / 2 - 2, h - bh); x.lineTo(i + bw / 2, h - bh - 26); x.lineTo(i + bw / 2 + 2, h - bh); x.fill(); } }
        if (NIGHT) { x.fillStyle = 'rgba(255,214,130,.85)'; for (let wy = h - bh + 5; wy < h - 6; wy += 7) for (let wx = i + 3; wx < i + bw - 4; wx += 6) if (R() > 0.55) x.fillRect(wx, wy, 2.4, 3); }
        i += bw + R() * 14; }
    }
    horTex.needsUpdate = true;
  }

  /* ---- the road ---- */
  let beatLines = [], targets = [], strike = null, sideSlots = [];
  const GEO = { gem: new T.CylinderGeometry(0.74, 0.84, 0.34, 22), gemInk: new T.CylinderGeometry(0.82, 0.94, 0.28, 22), cap: new T.RingGeometry(0.28, 0.48, 20), tail: (() => { const g = new T.BoxGeometry(0.62, 0.1, 1); g.translate(0, 0, 0.5); return g; })(),
    tailIn: (() => { const g = new T.BoxGeometry(0.2, 0.12, 1); g.translate(0, 0, 0.5); return g; })(), ring: new T.TorusGeometry(0.86, 0.085, 8, 30), disc: new T.CircleGeometry(0.8, 26), line: new T.PlaneGeometry(1, 1) };
  GEO.cap.rotateX(-Math.PI / 2); GEO.ring.rotateX(Math.PI / 2); GEO.disc.rotateX(-Math.PI / 2); GEO.line.rotateX(-Math.PI / 2);
  const INK = basic('#1B120B', { side: T.BackSide }), WHITE = basic('#FFFAF2'), GREY = toon('#8a8478'), HOT = basic('#FFF6DD');
  let gemMat = [], tailMat = [], discMat = [];
  const laneX = l => -(l - (NL - 1) / 2) * LW;   /* the camera looks along +z, so the scene's +x is on the LEFT of the screen: lane 0 sits at +x */
  /* the road's grain and the kerb: two small drawn textures that run under the car with the speed */
  const grainTex = new T.CanvasTexture(cnv(256, 256, (g, w, h) => { g.fillStyle = '#f4f1ec'; g.fillRect(0, 0, w, h); let s = 9; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 5200; i++) { const v = R(); g.fillStyle = v > 0.5 ? 'rgba(0,0,0,' + (0.04 + R() * 0.13) + ')' : 'rgba(255,255,255,' + (0.03 + R() * 0.1) + ')'; const r = 0.6 + R() * 1.6; g.fillRect(R() * w, R() * h, r, r); }
    g.strokeStyle = 'rgba(0,0,0,.1)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 30; y += R() * 26; g.lineTo(x, y); } g.stroke(); } }));
  grainTex.wrapS = grainTex.wrapT = T.RepeatWrapping; grainTex.anisotropy = 8;
  const kerbTex = new T.CanvasTexture(cnv(8, 64, (g, w, h) => { g.fillStyle = '#E9794A'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#FFFAF2'; g.fillRect(0, h / 2, w, h / 2); })); kerbTex.wrapS = kerbTex.wrapT = T.RepeatWrapping; kerbTex.anisotropy = 8;
  /* the land beside the road rolls: its shape repeats every PER metres along the road, so it can run past for ever */
  const PER = 120; let gz = 0, AMP = 0, land = null;
  function Hgt(x, zt) { const d = Math.abs(x) - (roadW / 2 + 7); if (d <= 0 || AMP < 0.05) return 0; const k = Math.min(1, d / 26), e = k * k * (3 - 2 * k), u = zt / PER * Math.PI * 2;
    return AMP * e * (0.55 + 0.45 * Math.sin(u * 2 + x * 0.07)) * (0.6 + 0.4 * Math.sin(u * 3 - x * 0.045 + 1.3)) + AMP * 1.7 * Math.max(0, (d - 40) / 60) * (0.5 + 0.5 * Math.sin(u + x * 0.03)); }
  function buildLand(gd) {
    const kind = { dunes: 'dune', redsand: 'dune', hail: 'dune', mountains: 'mount', baha: 'mount', alula: 'mesa', lot: 'low', track: 'low' }[MAP.hor] || 'city';
    AMP = { dune: 4.6, mount: 7.5, mesa: 5, low: 0.7, city: 0.5 }[kind];
    const LEN = 480, g = new T.PlaneGeometry(320, LEN, 80, LEN / 4); g.rotateX(-Math.PI / 2); g.translate(0, 0, LEN / 2 - 30);
    const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(gd), hi = new T.Color(mix(gd, NIGHT ? '#8a93c0' : '#fff3dc', NIGHT ? 0.16 : 0.3)), lo = new T.Color(mix(gd, NIGHT ? '#05060c' : '#5a3214', 0.3)), o = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = Hgt(x, z), u = z / PER * Math.PI * 2; p.setY(i, y - 0.03);
      const t = AMP > 0.05 ? clamp(y / (AMP * 1.2), 0, 1) : 0, n = 0.5 + 0.25 * Math.sin(u * 7 + x * 0.9) + 0.25 * Math.sin(u * 11 - x * 0.37);
      o.copy(a).lerp(hi, clamp(t * 1.2 + (n - 0.5) * 0.35, 0, 1)); if (Math.abs(x) > roadW / 2 + 3) o.lerp(lo, clamp(0.3 - t, 0, 0.3) * n); c.set([o.r, o.g, o.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals();
    land = mesh(g, new T.MeshLambertMaterial({ vertexColors: true }), 0, 0, 0, stage); land.receiveShadow = true;
  }
  function buildRoad() {
    const rd = MAP.road[NIGHT ? 1 : 0], gd = MAP.ground[NIGHT ? 1 : 0];
    roadW = NL * LW + 1.0;
    mesh(new T.PlaneGeometry(1600, 1000), new T.MeshLambertMaterial({ color: gd }), 0, -0.06, 330, stage).rotation.x = -Math.PI / 2;
    buildLand(gd);
    grainTex.repeat.set(roadW / 5, 560 / 5); kerbTex.repeat.set(1, 560 / 3.2);
    const rm = mesh(new T.PlaneGeometry(roadW, 560), new T.MeshPhongMaterial({ color: mix(rd, '#ffffff', 0.1), map: grainTex, specular: NIGHT ? 0x20242c : 0x3a3630, shininess: 34 }), 0, 0, 250, stage); rm.rotation.x = -Math.PI / 2; rm.receiveShadow = true;
    const sh = mesh(new T.PlaneGeometry(roadW + 3.2, 560), new T.MeshLambertMaterial({ color: mix(rd, gd, 0.5), map: grainTex }), 0, -0.01, 250, stage); sh.rotation.x = -Math.PI / 2; sh.receiveShadow = true;   // the shoulder
    for (const s of [-1, 1]) { const e = mesh(new T.PlaneGeometry(0.46, 560), new T.MeshLambertMaterial({ map: kerbTex, color: NIGHT ? '#8f97b8' : '#ffffff' }), s * (roadW / 2 + 0.1), 0.012, 250, stage); e.rotation.x = -Math.PI / 2; e.receiveShadow = true; }
    for (let d = 1; d < NL; d++) { const e = mesh(GEO.line, basic(NIGHT ? '#FFE08A' : '#FFFAF2', { transparent: true, opacity: 0.3 }), laneX(d) - LW / 2, 0.012, 250, stage); e.scale.set(0.07, 1, 560); }
    beatLines = []; for (let i = 0; i < 28; i++) { const e = mesh(GEO.line, basic(NIGHT ? '#FFE08A' : '#FFFAF2', { transparent: true, opacity: 0.4 }), 0, 0.014, 0, stage); e.visible = false; beatLines.push(e); }
    strike = mesh(GEO.line, basic('#FDBF6A'), 0, 0.02, HITZ, stage); strike.scale.set(roadW - 0.4, 1, 0.16);
    targets = []; gemMat = []; tailMat = []; discMat = [];
    for (let l = 0; l < NL; l++) {
      const c = LANECOL[l];
      gemMat.push(glossy(c, { emissive: c, emissiveIntensity: NIGHT ? 0.5 : 0.22 })); tailMat.push(toon(c, { emissive: c, emissiveIntensity: NIGHT ? 0.6 : 0.3, transparent: true, opacity: 0.92 }));
      const ring = mesh(GEO.ring, basic(c), laneX(l), 0.1, HITZ, stage), dm = basic(c, { transparent: true, opacity: 0 }); discMat.push(dm);
      const disc = mesh(GEO.disc, dm, laneX(l), 0.03, HITZ, stage);
      const glow = new T.Sprite(new T.SpriteMaterial({ map: dot, color: c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); glow.position.set(laneX(l), 0.5, HITZ); glow.scale.set(5, 5, 1); stage.add(glow);
      targets.push({ ring, disc, glow, on: 0 });
    }
  }

  /* ---- things beside the road ---- */
  const M = {};
  function mats() {
    const n = NIGHT, k = c => n ? mix(c, '#101630', 0.55) : c;
    M.trunk = toon(k('#8a5a35')); M.frond = toon(k('#3f7d3a'), { emissive: k('#2c5a28'), emissiveIntensity: 0.55, side: T.DoubleSide }); M.pine = toon(k('#2f6b3a')); M.leaf = toon(k('#5d9a4a')); M.rock = toon(k(/alula|hail|hwy40|emptyq/.test(MAP.id) ? '#c98b55' : '#9a8f84'), { flatShading: true });
    M.dune = toon(mix(MAP.ground[n ? 1 : 0], n ? '#000' : '#fff', n ? 0.12 : 0.16)); M.camel = toon(k('#c79a5b')); M.pole = toon(k('#6b5a4a')); M.bulb = basic(n ? '#FFE9A8' : '#f3ead8');
    M.tyre = toon('#1d1d1f'); M.cone = toon(k('#E9794A')); M.conew = toon(k('#FFFAF2')); M.flag = toon(k('#FDBF6A')); M.stand = toon(k('#b7b0a6')); M.seat = toon(k('#73B2D5'));
    M.car = ['#b8b3a8', '#6d7680', '#a34a3a', '#d9cfbd', '#3a4a5a'].map(c => toon(k(c))); M.glass = toon(n ? '#1a2238' : '#31465a');
    M.bld = [0, 1, 2].map(i => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d');
      const wall = n ? ['#262a3c', '#2c2a36', '#22303c'][i] : ['#d8c7ad', '#c9b99f', '#bfc7cf'][i]; x.fillStyle = wall; x.fillRect(0, 0, 64, 128);
      for (let y = 6; y < 120; y += 12) for (let xx = 5; xx < 58; xx += 11) { x.fillStyle = n ? (rnd() > 0.45 ? '#FFD27A' : '#141826') : (rnd() > 0.3 ? '#5d7d96' : '#7fa3bd'); x.fillRect(xx, y, 7, 8); }
      const t = new T.CanvasTexture(cv); t.magFilter = T.NearestFilter; return n ? new T.MeshBasicMaterial({ map: t }) : new T.MeshLambertMaterial({ map: t }); });
    M.neon = ['#ff5fa2', '#5fe0ff', '#FDBF6A', '#9bd68a'].map(c => basic(n ? c : mix(c, '#fff', 0.2)));
  }
  const G = { cyl: (a, b, h, s) => new T.CylinderGeometry(a, b, h, s || 8), box: (w, h, d) => new T.BoxGeometry(w, h, d), sph: (r, a, b) => new T.SphereGeometry(r, a || 12, b || 8), cone: (r, h, s) => new T.ConeGeometry(r, h, s || 8) };
  const MAKE = {
    dune() { const g = new T.Group(), s = 5 + rnd() * 5; const d = mesh(G.sph(1, 16, 10), M.dune, 0, 0, 0, g); d.scale.set(s * 1.5, s * 0.3, s); g.userData.far = 1; g.userData.wide = s * 1.5; return g; },
    palm() { const g = new T.Group(), h = 4.5 + rnd() * 2.5; mesh(G.cyl(0.16, 0.26, h, 7), M.trunk, 0, h / 2, 0, g).rotation.z = (rnd() - 0.5) * 0.16;
      for (let i = 0; i < 8; i++) { const f = mesh(G.cone(0.42, 3.1, 4), M.frond, 0, h, 0, g), a = i / 8 * Math.PI * 2; f.geometry = f.geometry.clone(); f.geometry.translate(0, 1.55, 0); f.scale.z = 0.25; f.rotation.set(0, a, 0); f.rotateZ(-1.15 - (i % 2) * 0.3); } return g; },
    camel() { const g = new T.Group(); const b = mesh(G.sph(1, 10, 8), M.camel, 0, 1.75, 0, g); b.scale.set(0.55, 0.6, 1.25); mesh(G.sph(0.42, 8, 6), M.camel, 0, 2.35, -0.1, g);
      const nk = mesh(G.cyl(0.16, 0.22, 1.5, 6), M.camel, 0, 2.5, 1.15, g); nk.rotation.x = 0.45; const hd = mesh(G.box(0.3, 0.32, 0.62), M.camel, 0, 3.2, 1.6, g); hd.rotation.x = 0.1;
      for (const [x, z] of [[0.3, 0.8], [-0.3, 0.8], [0.3, -0.8], [-0.3, -0.8]]) mesh(G.cyl(0.09, 0.07, 1.45, 5), M.camel, x, 0.72, z, g); g.rotation.y = rnd() * 6.3; return g; },
    bld() { const g = new T.Group(), w = 6 + rnd() * 5, h = 9 + rnd() * 20, d = 6 + rnd() * 4, m = M.bld[(rnd() * 3) | 0]; const b = mesh(G.box(w, h, d), m, 0, h / 2, 0, g); g.userData.wide = w / 2; g.userData.near = 1; return g; },
    lamp() { const g = new T.Group(); mesh(G.cyl(0.08, 0.11, 6.4, 6), M.pole, 0, 3.2, 0, g); const arm = mesh(G.box(1.6, 0.1, 0.1), M.pole, 0, 6.35, 0, g); const bl = mesh(G.sph(0.24, 8, 6), M.bulb, 0, 6.22, 0, g); g.userData.lamp = { arm, bl };
      if (NIGHT) { const s = new T.Sprite(new T.SpriteMaterial({ map: dot, color: '#FFD98A', transparent: true, opacity: 0.75, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(5.5, 5.5, 1); g.add(s); g.userData.lamp.s = s; }
      g.userData.edge = 1; return g; },
    sign() { const g = new T.Group(), c = M.neon[(rnd() * 4) | 0]; mesh(G.cyl(0.09, 0.09, 5, 6), M.pole, -1.1, 2.5, 0, g); mesh(G.cyl(0.09, 0.09, 5, 6), M.pole, 1.1, 2.5, 0, g); mesh(G.box(3.4, 1.7, 0.16), M.pole, 0, 5.2, 0, g); mesh(G.box(3.1, 1.4, 0.2), c, 0, 5.2, -0.03, g); return g; },
    pine() { const g = new T.Group(), s = 0.8 + rnd() * 0.7; mesh(G.cyl(0.16, 0.2, 1.4, 6), M.trunk, 0, 0.7, 0, g); for (let i = 0; i < 3; i++) mesh(G.cone(1.5 - i * 0.38, 2.1, 7), M.pine, 0, 1.9 + i * 1.25, 0, g); g.scale.setScalar(s); return g; },
    tree() { const g = new T.Group(); mesh(G.cyl(0.18, 0.24, 2.2, 6), M.trunk, 0, 1.1, 0, g); const c = mesh(G.sph(1.7, 9, 7), M.leaf, 0, 3.4, 0, g); c.scale.y = 0.85; mesh(G.sph(1.1, 8, 6), M.leaf, 0.9, 2.9, 0.3, g); return g; },
    rock() { const g = new T.Group(), s = 1 + rnd() * 2.2; const r = mesh(new T.DodecahedronGeometry(1, 0), M.rock, 0, s * 0.45, 0, g); r.scale.set(s * 1.3, s * (0.7 + rnd() * 0.9), s); r.rotation.y = rnd() * 6; return g; },
    tyres() { const g = new T.Group(); for (let i = 0; i < 3; i++) { const t = mesh(new T.TorusGeometry(0.42, 0.2, 7, 14), i === 1 ? M.conew : M.tyre, 0, 0.2 + i * 0.4, 0, g); t.rotation.x = Math.PI / 2; } mesh(new T.TorusGeometry(0.42, 0.2, 7, 14), M.tyre, 1.0, 0.2, 0.2, g).rotation.x = Math.PI / 2; g.userData.edge = 1; return g; },
    cone() { const g = new T.Group(); mesh(G.box(0.7, 0.06, 0.7), M.cone, 0, 0.03, 0, g); mesh(G.cone(0.3, 0.9, 10), M.cone, 0, 0.5, 0, g); mesh(G.cyl(0.14, 0.2, 0.22, 10), M.conew, 0, 0.45, 0, g); g.userData.edge = 1; return g; },
    pcar() { const g = new T.Group(), m = M.car[(rnd() * 5) | 0]; mesh(G.box(1.8, 0.62, 4.3), m, 0, 0.62, 0, g); mesh(G.box(1.6, 0.56, 2.2), M.glass, 0, 1.2, -0.2, g); mesh(G.box(1.64, 0.1, 2.1), m, 0, 1.5, -0.2, g);
      for (const [x, z] of [[0.86, 1.35], [-0.86, 1.35], [0.86, -1.35], [-0.86, -1.35]]) mesh(G.cyl(0.33, 0.33, 0.24, 10), M.tyre, x, 0.33, z, g).rotation.z = Math.PI / 2; g.rotation.y = (rnd() > 0.5 ? Math.PI / 2 : 0) + (rnd() - 0.5) * 0.2; return g; },
    flag() { const g = new T.Group(); mesh(G.cyl(0.06, 0.06, 5.5, 5), M.pole, 0, 2.75, 0, g); const f = mesh(new T.PlaneGeometry(1.7, 1.0), new T.MeshBasicMaterial({ color: M.flag.color, side: T.DoubleSide }), 0.88, 4.9, 0, g); g.userData.flag = f; g.userData.edge = 1; return g; },
    stand() { const g = new T.Group(); for (let i = 0; i < 4; i++) { mesh(G.box(9, 0.6, 1.2), i % 2 ? M.seat : M.stand, 0, 0.5 + i * 0.7, i * 1.1, g); } mesh(G.box(9.4, 0.16, 5.6), M.pole, 0, 4.4, 1.8, g); for (const x of [-4.4, 4.4]) mesh(G.cyl(0.1, 0.1, 4.4, 5), M.pole, x, 2.2, 4.2, g); g.userData.near = 1; g.userData.wide = 3; return g; }
  };
  const GAP = 15, NS = 11;
  function place(s, first) {
    const u = s.g.userData, base = roadW / 2 + (u.edge ? 1.3 : u.far ? 2.5 + (u.wide || 6) : 3.2 + (u.wide || 0));
    s.g.position.x = s.side * (base + (u.edge ? 0 : rnd() * (u.far ? 26 : 9))); s.g.position.y = Hgt(s.g.position.x, s.g.position.z + gz) - (u.far ? 0.4 : 0.05);
    if (u.lamp) { u.lamp.arm.position.x = -s.side * 0.75; u.lamp.bl.position.x = -s.side * 1.45; if (u.lamp.s) u.lamp.s.position.set(-s.side * 1.45, 6.1, 0); }
    else if (!u.near && !u.edge) s.g.rotation.y = rnd() * 6.3; else if (u.near && s.g.children.length === 1) s.g.rotation.y = 0; else if (u.near) s.g.rotation.y = s.side > 0 ? -Math.PI / 2 : Math.PI / 2;
  }
  const shade = g => g.traverse(o => { if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial && o.material.transparent)) { o.castShadow = true; if (g.userData.far) o.receiveShadow = true; } });
  function buildSide() {
    sideSlots = []; mats();
    for (const side of [-1, 1]) for (let i = 0; i < NS; i++) {
      const kind = MAP.kinds[(i + (side > 0 ? 3 : 0)) % MAP.kinds.length], g = (MAKE[kind] || MAKE.rock)(); stage.add(g);
      const s = { g, side, kind }; g.position.z = -18 + i * GAP + (side > 0 ? GAP / 2 : 0) + rnd() * 4; place(s, true); sideSlots.push(s); shade(g);
    }
    /* a second, far row: dunes or rocks or low hills so the land never looks empty */
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) { const far = /bld|lamp|sign|pcar|cone|tyres|flag|stand/.test(MAP.kinds[0] + MAP.kinds[2]) ? (MAP.kinds.indexOf('palm') >= 0 ? 'palm' : MAP.kinds.indexOf('tree') >= 0 ? 'tree' : 'bld') : (MAP.kinds.indexOf('dune') >= 0 ? 'dune' : MAP.kinds.indexOf('pine') >= 0 ? 'pine' : 'rock');
      const g = MAKE[far](); stage.add(g); g.userData.row2 = 1; const s = { g, side, kind: far, row2: 1 }; g.position.z = -10 + i * 34 + rnd() * 10; g.position.x = side * (roadW / 2 + 24 + rnd() * 30); g.position.y = Hgt(g.position.x, g.position.z + gz) - 0.3; sideSlots.push(s); shade(g); }
  }

  /* ---- the car ---- */
  let car = null, vis = null, carX = 0, shadow = null, head = [], aura = [];
  let CARID = 'zarqa', carS = 1, RIDE = 0.42;
  function buildCar() {
    if (car) scene.remove(car);
    car = KIT.build(CARID); vis = KIT.VIS[CARID]; RIDE = KIT.ride(CARID); carS = Math.min(1, 5.15 / vis.shadow[1]); car.scale.setScalar(carS); scene.add(car);   // the long pickups come a little smaller so every car fits its lane
    if (!shadow) {
      const sm = new T.MeshBasicMaterial({ map: dot, color: '#000', transparent: true, opacity: 0.3, depthWrite: false }); shadow = mesh(new T.PlaneGeometry(1, 1), sm, 0, 0.03, 0, scene); shadow.rotation.x = -Math.PI / 2;   // the soft dark under the floor; the real shadow comes from the sun
      for (const s of [-1, 1]) { const h = mesh(new T.PlaneGeometry(4.2, 15), new T.MeshBasicMaterial({ map: dot, color: '#FFF1C4', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), 0, 0.04, 0, scene); h.rotation.x = -Math.PI / 2; head.push(h); }   // headlight pools, flat on the road
      for (let i = 0; i < 3; i++) { const a = new T.Sprite(new T.SpriteMaterial({ map: dot, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); scene.add(a); aura.push(a); }
    }
    shadow.scale.set(vis.shadow[0] * 1.25 * carS, vis.shadow[1] * 1.15 * carS, 1);
    const au = vis.aura || ['#EAF6FF', '#A9CDEB', '#73B2D5']; aura.forEach((a, i) => a.material.color.set(au[i] || au[0]));
    if (vis.red) vis.red.emissiveIntensity = NIGHT ? 0.95 : 0.35;
  }
  function setCar(id) { if (KIT.ids.indexOf(id) < 0 || (id === CARID && car)) return; CARID = id; buildCar(); }

  /* ---- particles: hit sparks, exhaust fire, speed streaks ---- */
  const parts = []; for (let i = 0; i < 90; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: dot, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.visible = false; scene.add(s); parts.push({ s, life: 0, t: 0, vx: 0, vy: 0, vz: 0, s0: 1, s1: 0, o: 1 }); }
  function emit(x, y, z, vx, vy, vz, life, s0, s1, o, col) { const p = parts.find(q => q.life <= 0); if (!p) return; Object.assign(p, { life, t: 0, vx, vy, vz, s0, s1, o }); p.s.position.set(x, y, z); p.s.material.color.set(col); p.s.visible = true; }
  const streaks = []; for (let i = 0; i < 14; i++) { const m = mesh(new T.PlaneGeometry(0.09, 1), basic('#EAF6FF', { transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), 0, 0, 0, scene); m.rotation.x = -Math.PI / 2; streaks.push({ m, z: rnd() * 80 }); }
  function burst(l, kind) {
    const x = laneX(l), c = kind === 'perfect' ? '#FFE9A8' : kind === 'miss' ? '#E34A33' : LANECOL[l], n = kind === 'perfect' ? 9 : kind === 'miss' ? 3 : 6;
    for (let i = 0; i < n; i++) { const a = rnd() * 6.3, sp = 2 + rnd() * 5; emit(x, 0.4, HITZ, Math.cos(a) * sp, 2 + rnd() * 5, Math.sin(a) * sp * 0.6 - 2, 0.3 + rnd() * 0.25, kind === 'perfect' ? 1.5 : 1.1, 0.1, 0.95, i % 3 ? c : '#FFFAF2'); }
    const t = targets[l]; if (t && kind !== 'miss') t.on = 1;
  }
  const _p = new T.Vector3();
  function flames(big) { if (!vis) return; car.updateMatrixWorld(true);
    for (const q of vis.pipes) { _p.set(q[0], q[1], q[2] - 0.05); car.localToWorld(_p);
      for (let i = 0, n = big ? 4 : 1; i < n; i++) emit(_p.x, _p.y, _p.z, (rnd() - 0.5) * 1.2, (rnd() - 0.3) * 1.4, -(3 + rnd() * 5), 0.1 + rnd() * 0.1, big ? 0.95 : 0.55, 0.12, 0.95, ['#FFF2B0', '#FFB02E', '#FF6A3D', '#BFE0F7'][(rnd() * 4) | 0]); } }

  /* ---- notes: a pool of gems and tails ---- */
  const gems = [], tails = [];
  for (let i = 0; i < 48; i++) { const g = new T.Group(); const body = mesh(GEO.gem, GREY, 0, 0.22, 0, g); mesh(GEO.gemInk, INK, 0, 0.2, 0, g); mesh(GEO.cap, WHITE, 0, 0.405, 0, g); g.visible = false; scene.add(g); gems.push({ g, body }); }
  for (let i = 0; i < 14; i++) { const g = new T.Group(); const body = mesh(GEO.tail, GREY, 0, 0.08, 0, g), inner = mesh(GEO.tailIn, HOT, 0, 0.1, 0, g); g.visible = false; scene.add(g); tails.push({ g, body, inner }); }

  /* ---- camera ---- */
  let camR = 16, shake = 0, fovKick = 0, edges = [0, 1];
  function rig() {
    const asp = W / H, a = Math.atan(HLY * Math.tan(FOV * Math.PI / 360)), down = PITCH + a;
    camR = clamp(NL * LW / 2 / (0.90 * Math.cos(a) * Math.tan(FOV * Math.PI / 360) * asp), 13.5, 30);
    cam.aspect = asp; cam.fov = FOV + fovKick; cam.updateProjectionMatrix();
    cam.position.set(0, camR * Math.sin(down), HITZ - camR * Math.cos(down)); cam.rotation.set(0, 0, 0); cam.rotation.order = 'YXZ'; cam.rotation.y = Math.PI; cam.rotation.x = -PITCH;
    cam.updateMatrixWorld(true);
    const e0 = new T.Vector3(-NL * LW / 2, 0, HITZ).project(cam), e1 = new T.Vector3(NL * LW / 2, 0, HITZ).project(cam);
    /* the camera looks along +z with the scene's x to the left, so flip: lane 0 must be on the left of the screen */
    edges = [(e0.x + 1) / 2 * W, (e1.x + 1) / 2 * W, (1 - e0.y) / 2 * H];
  }
  function resize() { const r = canvas.getBoundingClientRect(); W = Math.max(50, r.width); H = Math.max(50, r.height); Rn.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); Rn.setSize(W, H, false); rig(); paintSky(); }

  function setStage(map, night, nl, speed) {
    MAP = map; NIGHT = !!night; NL = nl; SPEED = speed;
    while (stage.children.length) { const o = stage.children.pop(); o.traverse && o.traverse(q => { if (q.geometry && !Object.values(GEO).includes(q.geometry)) q.geometry.dispose(); }); }
    if (NIGHT) { hemi.color.set('#6E7FB8'); hemi.groundColor.set('#3A2A22'); hemi.intensity = 0.86; sunL.color.set('#A9BCF0'); sunL.intensity = 0.5; }
    else { hemi.color.set('#CFE6F5'); hemi.groundColor.set('#D7965A'); hemi.intensity = 0.62; sunL.color.set('#FFE6C2'); sunL.intensity = 0.88; }
    paintSky(); paintHorizon(); buildRoad(); buildSide(); if (!car) buildCar(); else if (vis.red) vis.red.emissiveIntensity = NIGHT ? 0.95 : 0.35;
    stars.visible = bigStars.visible = NIGHT; const sk = MAP.sky[NIGHT ? 1 : 0];
    sun.material.color.set(NIGHT ? '#DDE6FF' : '#FDBF6A'); sun.material.opacity = NIGHT ? 0.5 : 0.85; sunCore.material.color.set(NIGHT ? '#F4F1E4' : '#FFE9B8');
    clouds.forEach((c, i) => { c.material.color.set(NIGHT ? mix(sk[1], '#8891b8', 0.5) : '#FFF6E8'); c.material.opacity = NIGHT ? 0.3 : 0.85; c.position.set(-400 + i * 100 + rnd() * 60, 70 + rnd() * 90, 430); const k = 190 + rnd() * 150; c.scale.set(k, k * 0.42, 1); });
    gems.forEach(g => g.g.visible = false); tails.forEach(g => g.g.visible = false);
    rig();
  }

  /* st: {t, dt, beat, off, run, lane (car's lane, may be between lanes), down[], hold[], notes (visible list), nitro 0..1 active, combo share 0..1, idle} */
  let lastT = 0, wob = 0;
  function tick(st) {
    const dt = Math.min(0.05, st.dt), t = st.t, now = performance.now() / 1000, move = st.paused ? 0 : SPEED * dt;
    /* the land beside the road comes past */
    gz += move; if (land) land.position.z = -(gz % PER); grainTex.offset.y = -((gz / 5) % 1); kerbTex.offset.y = -((gz / 3.2) % 1);
    for (const s of sideSlots) { s.g.position.z -= move; const span = s.row2 ? 170 : NS * GAP; if (s.g.position.z < -22) { s.g.position.z += span; if (!s.row2) place(s); else s.g.position.y = Hgt(s.g.position.x, s.g.position.z + gz) - 0.3; }
      if (s.g.userData.flag) s.g.userData.flag.rotation.y = Math.sin(now * 5 + s.g.position.z) * 0.35; }
    /* beat lines ride the road exactly like the notes */
    let bi = 0; if (st.beat > 0) { const far = 190 / SPEED, k0 = Math.ceil((t - 0.5 - st.off) / st.beat), k1 = Math.floor((t + far - st.off) / st.beat);
      for (let k = k0; k <= k1 && bi < beatLines.length; k++) { const bar = ((k % 4) + 4) % 4 === 0; if (!bar && far > 4 && (k1 - k0) > 20) continue; const e = beatLines[bi++]; e.visible = true; e.position.z = HITZ + (st.off + k * st.beat - t) * SPEED; e.scale.set(roadW - 0.5, 1, bar ? 0.2 : 0.08); e.material.opacity = bar ? 0.55 : 0.25; } }
    for (; bi < beatLines.length; bi++) beatLines[bi].visible = false;
    /* notes */
    let gi = 0, ti = 0; const list = st.notes || [];
    for (const n of list) {
      const dz = (n.t - t) * SPEED;
      if (n.d > 0 && n.held !== 3 && ti < tails.length) {
        let z0 = dz, z1 = (n.t + n.d - t) * SPEED, m = tailMat[n.l], hot = false;
        if (n.held === 1) { z0 = 0; hot = true; } else if (n.held === 2) { z0 = (n.hEnd - t) * SPEED; m = GREY; } else if (n.done === 3) m = GREY;
        z0 = Math.max(z0, -6); z1 = Math.min(z1, 215);
        if (z1 > z0) { const o = tails[ti++]; o.g.visible = true; o.g.position.set(laneX(n.l), 0, HITZ + z0); o.body.material = m; o.body.scale.set(hot ? 1.3 : 1, 1, z1 - z0); o.inner.visible = hot; o.inner.scale.set(1 + 0.5 * Math.sin(now * 40), 1, z1 - z0); }
      }
      if (n.done === 1 || n.done === 2) continue;
      if (n.done === 3 && t - n.gone > 0.35) continue;
      if (gi >= gems.length) continue;
      const o = gems[gi++]; o.g.visible = true; o.g.position.set(laneX(n.l), n.done === 3 ? -(t - n.gone) * 1.2 : 0, HITZ + dz); o.body.material = n.done === 3 ? GREY : gemMat[n.l];
      const pulse = 1 + 0.06 * Math.sin(now * 9 + n.t * 5); o.g.scale.set(pulse, 1, pulse);
    }
    for (; gi < gems.length; gi++) gems[gi].g.visible = false; for (; ti < tails.length; ti++) tails[ti].g.visible = false;
    /* targets on the hit line */
    strike.visible = !st.idle; for (const T_ of targets) T_.ring.visible = T_.disc.visible = !st.idle;
    for (let l = 0; l < targets.length; l++) { const T_ = targets[l], on = st.down && st.down[l] ? 1 : 0; T_.on = Math.max(on, T_.on - dt * 5); discMat[l].opacity = 0.12 + 0.6 * T_.on; const s = 1 + 0.16 * T_.on; T_.ring.scale.set(s, 1, s);
      T_.glow.material.opacity = (st.hold && st.hold[l] ? 0.75 + 0.2 * Math.sin(now * 30) : 0.55 * T_.on * T_.on); }
    /* the car: slides to the lane of the last press, leans into the move, bobs with the beat */
    /* she sits nearer to the camera than the hit line, so her x is scaled to stay right under her lane's target on the screen */
    const dHit = camR * Math.cos(PITCH), tx = laneX(st.lane != null ? st.lane : (NL - 1) / 2) * (st.idle ? 0 : 1 - (HITZ - CARZ) / dHit), dx = tx - carX; carX += dx * Math.min(1, dt * 14);
    const bob = st.beat > 0 ? Math.max(0, 1 - (((t - st.off) / st.beat % 1) + 1) % 1 * 3) : 0;
    car.position.set(carX, (RIDE + bob * 0.035) * carS, CARZ); car.rotation.y = clamp(dx * 0.09, -0.3, 0.3); vis.body.rotation.z = clamp(-dx * 0.05, -0.09, 0.09); vis.body.rotation.x = -0.012 - (st.nitro ? 0.02 : 0);
    for (const w of vis.wheels) w.spin.rotation.x += move / (w.r * carS); for (const w of vis.front) w.pivot.rotation.y = clamp(dx * 0.12, -0.4, 0.4);
    shadow.position.set(carX, 0.03, CARZ);
    head.forEach((h, i) => { h.material.opacity = NIGHT ? 0.3 : 0; h.position.set(carX + (i ? 0.75 : -0.75), 0.04, CARZ + 8.5); });
    aura.forEach((a, i) => { const k = st.nitro ? 1 : 0; a.material.opacity += ((k ? 0.34 - i * 0.07 : 0) - a.material.opacity) * Math.min(1, dt * 6); a.position.set(carX, 0.9, CARZ - 0.6 - i * 1.3); const s = 5.5 + i * 1.6 + Math.sin(now * 12 + i) * 0.5; a.scale.set(s, s * 0.8, 1); });
    if (st.nitro && !st.paused) { if (rnd() < 0.7) flames(false); }
    for (const s of streaks) { s.z -= move * 2.6; if (s.z < -12) { s.z = 60 + rnd() * 60; s.m.position.x = (rnd() > 0.5 ? 1 : -1) * (roadW / 2 + 0.5 + rnd() * 9); s.m.position.y = 0.4 + rnd() * 4; s.m.scale.y = 8 + rnd() * 14; }
      s.m.position.z = s.z; s.m.material.opacity += (((st.nitro ? 0.55 : 0)) - s.m.material.opacity) * Math.min(1, dt * 5); }
    for (const p of parts) { if (p.life <= 0) continue; p.t += dt; if (p.t >= p.life) { p.life = 0; p.s.visible = false; continue; } const k = p.t / p.life; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; const sz = p.s0 + (p.s1 - p.s0) * k; p.s.scale.set(sz, sz, 1); p.s.material.opacity = p.o * (1 - k); }
    /* the sky keeps moving: the sun (or the moon) climbs slowly, clouds drift, stars twinkle, the far land slides */
    const sunX = -170 + 30 * Math.sin(now * 0.02), sunY = (NIGHT ? 150 : 62) + 14 * Math.sin(now * 0.05);
    sun.position.set(sunX, sunY, 500); sun.scale.set(NIGHT ? 150 : 300, NIGHT ? 150 : 300, 1); sunCore.position.set(sunX, sunY, 499); sunCore.rotation.y = Math.PI; sunCore.scale.setScalar(NIGHT ? 17 : 26);
    clouds.forEach((c, i) => { c.position.x += dt * (2.2 + i * 0.5); if (c.position.x > 420) c.position.x = -420; });
    stars.material.opacity = 0.75 + 0.25 * Math.sin(now * 2.3); bigStars.material.opacity = 0.9 + 0.1 * Math.sin(now * 3.1 + 2);
    horTex.offset.x = (now * 0.0016) % 1;
    /* camera: a soft sway, a kick on nitro, a shake on a miss; on the home screen it circles the car a little */
    fovKick += (((st.nitro ? 7 : 0)) - fovKick) * Math.min(1, dt * 4); shake = Math.max(0, shake - dt * 4); wob += dt;
    rig();
    if (st.idle) { const por = W / H < 0.85, od = ((vis.orbit || 9.5) * carS + 0.6) * (por ? 1.5 : 1); cam.position.set(Math.sin(wob * 0.22) * 4.6 * (por ? 1.3 : 1), 2.5 + Math.sin(wob * 0.31) * 0.4 + (por ? 1.2 : 0), CARZ - od); cam.lookAt(carX, por ? -2.6 : 0.85, CARZ + 0.6); }   // on a tall screen the car sits in the free strip over the buttons
    else { cam.position.x += Math.sin(wob * 0.6) * 0.12 + (rnd() - 0.5) * shake * 0.3; cam.position.y += (rnd() - 0.5) * shake * 0.2; }
    if (window.__cam) { const v = window.__cam; cam.position.set(carX + v[0], v[1], CARZ + v[2]); cam.lookAt(carX, 0.7, CARZ); }   // test hook: look at the car from any side
    Rn.render(scene, cam);
  }
  return { setStage, setCar, cars: KIT.ids, tick, resize, burst, flames, laneX, miss() { shake = 0.6; },
    laneAt(px) { /* which lane is under this screen x (at the hit line) */ const a = Math.min(edges[0], edges[1]), b = Math.max(edges[0], edges[1]); return clamp(Math.floor((px - a) / (b - a) * NL), 0, NL - 1); },
    edges() { const a = Math.min(edges[0], edges[1]), b = Math.max(edges[0], edges[1]); return { x0: a, x1: b, y: edges[2], flip: edges[0] > edges[1] }; },
    get nl() { return NL; }, HITZ, LW };
};
