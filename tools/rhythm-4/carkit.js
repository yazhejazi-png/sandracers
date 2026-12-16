<script>
/* «أول مرة أروح الحلبة» · the seven cars (version 3, 11 Nov 2026). MADE BY lift_cars.py from the dune game's car builders:
   do not edit by hand, run lift_cars.py again. Every body is drawn from the car's side profile (metres, ground at y 0, nose at
   +z): glossy paint that takes a little of the sky, glass and chrome that mirror it, wheels that turn and steer.
   window.TrackCars(THREE, env, door96) gives { VIS, build(id), ids }. */
window.TrackCars = function (THREE, env, DOOR_96) {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const WORLD = { env: env }, VIS = {};
  const C = { CARS: { habtain: { ride: 0.62 }, zarqa: { ride: 0.42 }, habba: { ride: 0.66 }, jeep: { ride: 0.76 }, sawda: { ride: 0.36 }, banafsaji: { ride: 0.4 }, burtuqali: { ride: 0.34 }, tamn: { ride: 0.36 } } };
  function gloss(hex, spec, shin, refl, mix, o) {
    return new THREE.MeshPhongMaterial(Object.assign({ color: hex, specular: spec, shininess: shin, envMap: WORLD.env, reflectivity: refl, combine: mix ? THREE.MixOperation : THREE.AddOperation }, o || {}));
  }
  const paintM = (hex, o) => gloss(hex, 0x8f9aa6, 90, 0.11, false, o);
  const glassM = (hex) => gloss(hex || '#0B1219', 0xaab4be, 230, 0.26, true);
  const chromeMat = () => gloss('#8E98A4', 0xffffff, 200, 0.42, true);
  function mat(hex, o) { return new THREE.MeshPhongMaterial(Object.assign({ color: hex, specular: 0x2c3036, shininess: 26 }, o || {})); }
  const lampMats = () => ({ w: mat('#FFF6DD', { emissive: '#FFE9B8', emissiveIntensity: 0.55, shininess: 120 }), red: mat('#D3262B', { emissive: '#B0141A', emissiveIntensity: 0.35, shininess: 100, specular: 0xff9a9a }) });
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  function smooth(g, deg) {
    const p = g.attributes.position, n = g.attributes.normal, cnt = p.count, map = new Map(), keys = new Array(cnt), cs = Math.cos((deg || 40) * Math.PI / 180), fn = new Float32Array(n.array);
    for (let i = 0; i < cnt; i++) { const k = keys[i] = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); let a = map.get(k); if (!a) map.set(k, a = []); a.push(i); }
    for (let i = 0; i < cnt; i++) {
      const L = map.get(keys[i]), x = fn[i * 3], y = fn[i * 3 + 1], z = fn[i * 3 + 2]; let ax = 0, ay = 0, az = 0;
      for (let j = 0; j < L.length; j++) { const q = L[j] * 3; if (fn[q] * x + fn[q + 1] * y + fn[q + 2] * z >= cs) { ax += fn[q]; ay += fn[q + 1]; az += fn[q + 2]; } }
      const l = Math.hypot(ax, ay, az) || 1; n.setXYZ(i, ax / l, ay / l, az / l);
    }
    n.needsUpdate = true; return g;
  }
  function add(parent, geo, m, x, y, z, o) {
    o = o || {};
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    if (o.rx) mesh.rotation.x = o.rx; if (o.ry) mesh.rotation.y = o.ry; if (o.rz) mesh.rotation.z = o.rz;
    parent.add(mesh);
    return mesh;
  }
  function bake(root) {
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), by = new Map(), keep = [], m4 = new THREE.Matrix4();
    root.traverse(o => {
      if (!o.isMesh) return;
      if (o.material.map) { keep.push(o); return; }
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
      let a = by.get(o.material); if (!a) by.set(o.material, a = []); a.push(g);
    });
    for (const o of keep) { o.updateMatrixWorld(); m4.multiplyMatrices(inv, o.matrixWorld).decompose(o.position, o.quaternion, o.scale); }
    while (root.children.length) root.remove(root.children[0]);
    by.forEach((list, m) => root.add(new THREE.Mesh(merge(list), m)));
    keep.forEach(o => root.add(o));
    return root;
  }
  function merge(list) {
    const parts = list.map(g => (g.index ? g.toNonIndexed() : g));
    const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let o = 0;
    for (const g of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    return g;
  }
  function outline(pts) {
    const sh = new THREE.Shape();
    pts.forEach((p, i) => {
      if (p.a) sh.absarc(p.a[0], p.a[1], p.a[2], p.a[3], p.a[4], p.a[5]);
      else if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]);
    });
    return sh;
  }
  const lean = (yw, y0, r) => Math.asin(clamp((yw - y0) / r, -0.95, 0.95));
  const arch = (zw, yw, r, y0) => { const d = lean(yw, y0, r); return { a: [zw, yw, r, Math.PI + d, -d, true] }; };
  const archBack = (zw, yw, r, y0) => { const d = lean(yw, y0, r); return { a: [zw, yw, r, -d, Math.PI + d, false] }; };
  function band(zw, yw, ri, ro, y0) {
    const d = lean(yw, y0, ro), e = lean(yw, y0, ri);
    return [[zw - ro * Math.cos(d), y0], arch(zw, yw, ro, y0), [zw + ri * Math.cos(e), y0], archBack(zw, yw, ri, y0)];
  }
  function flare(zw, yw, ri, y0, half, top, cut) {
    return [[zw - half, y0], [zw - half, top - cut], [zw - half + cut * 0.75, top], [zw + half - cut * 0.75, top], [zw + half, top - cut],
            [zw + half, y0], [zw + ri * Math.cos(lean(yw, y0, ri)), y0], archBack(zw, yw, ri, y0)];
  }
  function slab(pts, x0, x1, bev, taper) {
    const w = x1 - x0, b = Math.min(bev || 0, w * 0.45);
    const g = new THREE.ExtrudeGeometry(outline(pts), { depth: Math.max(0.002, w - 2 * b), bevelEnabled: b > 0, bevelThickness: b,
      bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 22 });
    g.rotateY(-Math.PI / 2);
    g.translate(x1 - b, 0, 0);
    if (taper) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - taper[2] * clamp((p.getY(i) - taper[0]) / (taper[1] - taper[0]), 0, 1)));
      g.computeVertexNormals();
    }
    return smooth(g, 40);
  }
  function rounded(g, hw, zf, df, zr, dr) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), k = Math.pow(Math.min(1, Math.abs(x) / hw), 3);
      if (z > zf) p.setZ(i, z - df * k * Math.min(1, (z - zf) / 0.35));
      else if (z < zr) p.setZ(i, z + dr * k * Math.min(1, (zr - z) / 0.35));
    }
    p.needsUpdate = true; g.computeVertexNormals();
    return smooth(g, 40);
  }
  const X = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const tube = (r, l, seg) => new THREE.CylinderGeometry(r, r, l, seg || 8);
  function tyreGeo(r, rim, w) {
    const pts = [[rim, -w * 0.44], [r - (r - rim) * 0.3, -w * 0.5], [r - 0.025, -w * 0.47], [r, -w * 0.32], [r, w * 0.32], [r - 0.025, w * 0.47],
                 [r - (r - rim) * 0.3, w * 0.5], [rim, w * 0.44]];
    const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 34);
    g.rotateZ(Math.PI / 2);
    return g;
  }
  const RIMS = {};
  function wheel(parent, x, y, z, r, wd, rimCol, style, caliper, mud) {
    const side = Math.sign(x), pivot = new THREE.Group(), spin = new THREE.Group();
    pivot.position.set(x, y, z); pivot.add(spin); parent.add(pivot);
    const y5 = style === 'y5', rim = r * (y5 ? 0.72 : 0.6);
    add(spin, tyreGeo(r, rim, wd), VIS.tyre, 0, 0, 0);
    if (mud) add(spin, merge([...Array(44).keys()].map(i => { const g = B(wd * 0.36, 0.05, 0.075), row = i % 2 ? 1 : -1;
      g.translate(row * wd * 0.2, r - 0.004, 0); g.rotateX((((i / 2) | 0) + (row > 0 ? 0.5 : 0)) / 22 * Math.PI * 2); return g; })), VIS.tyre, 0, 0, 0, { ink: false });
    const barrel = tube(rim, wd * 0.5, 24); barrel.rotateZ(Math.PI / 2);
    add(spin, barrel, VIS.barrel, 0, 0, 0, { ink: false });
    const disc = tube(rim * 0.8, 0.02, 24); disc.rotateZ(Math.PI / 2);
    add(spin, disc, VIS.disc, side * (wd / 2 - 0.075), 0, 0);
    const parts = [], n = y5 ? 5 : style;
    for (let i = 0; i < n; i++) for (const da of y5 ? [-0.13, 0.13] : [0]) {
      const g = B(0.035, rim * 0.94, rim * (y5 ? 0.14 : 0.26)); g.translate(0, rim * 0.47, 0); g.rotateX((i / n) * Math.PI * 2 + da);
      parts.push(g);
    }
    const hub = tube(rim * 0.26, 0.06, 12); hub.rotateZ(Math.PI / 2); parts.push(hub);
    const ring = new THREE.TorusGeometry(rim * 0.97, 0.018, 4, 28); ring.rotateY(Math.PI / 2); parts.push(ring);
    add(spin, merge(parts), RIMS[rimCol] || (RIMS[rimCol] = gloss(rimCol, 0xffffff, 110, 0.07)), side * (wd / 2 - 0.012), 0, 0, { ink: false });
    bake(spin);
    if (caliper) add(pivot, B(0.06, r * 0.42, r * 0.36), RIMS['c' + caliper] || (RIMS['c' + caliper] = mat(caliper, { specular: 0xffb0b0, shininess: 70 })), side * (wd / 2 - 0.06), r * 0.3, r * 0.22, { ink: false });
    return { pivot, spin, r };
  }
  function carBase(id) {
    const car = new THREE.Group(), body = new THREE.Group(), shell = new THREE.Group();
    car.add(body); body.add(shell); shell.position.y = -C.CARS[id].ride;
    return { car, body, shell };
  }

  function buildHabtain() {
    const { car, body, shell } = carBase('habtain'), L = lampMats();
    const paint = paintM('#26497A'), glass = glassM('#1C2833'), black = mat('#18191C'),
      over = mat('#2A2B2E'), chrome = chromeMat(), grey = mat('#3A3C40'), plate = mat('#FFFFFF'), dark = mat('#101113');
    const ZF = 1.53, ZR = -1.59, WR = 0.39, AR = 0.425, HW = 0.89, TP = [1.2, 1.78, 0.1];
    add(shell, rounded(slab([[-2.81, 0.6], [-2.74, 0.52], [-2.3, 0.5], arch(ZR, WR, AR, 0.5), arch(ZF, WR, AR, 0.47), [2.14, 0.47], [2.37, 0.5],
      [2.48, 0.62], [2.52, 0.84], [2.5, 0.98], [2.42, 1.07], [1.7, 1.13], [0.9, 1.175], [-1.36, 1.215], [-1.36, 0.985], [-2.78, 0.985],
      [-2.81, 0.9]], -HW, HW, 0.06), HW, 2.2, 0.1, -2.6, 0.04), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.014, AR + 0.004, zw > 0 ? 0.47 : 0.5), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    add(shell, slab([[0.94, 1.14], [0.08, 1.725], [-0.3, 1.775], [-1.27, 1.78], [-1.38, 1.72], [-1.38, 1.14]], -0.8, 0.8, 0.05, TP), glass, 0, 0, 0);
    add(shell, slab([[0.175, 1.66], [0.08, 1.729], [-0.3, 1.779], [-1.27, 1.784], [-1.38, 1.724], [-1.38, 1.66]], -0.812, 0.812, 0, TP), paint, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[0.96, 1.14], [0.1, 1.73], [0.0, 1.73], [0.84, 1.14]], ...X(s, 0.71, 0.815), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.3, 1.16], [-0.3, 1.77], [-0.42, 1.77], [-0.42, 1.16]], ...X(s, 0.71, 0.815), 0, TP), black, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-1.2, 1.16], [-1.2, 1.775], [-1.39, 1.73], [-1.39, 1.16]], ...X(s, 0.71, 0.815), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      for (const z of [0.8, -0.36, -1.33]) add(shell, B(0.012, 0.62, 0.014), dark, s * (HW + 0.001), 0.88, z, { ink: false });
      for (const z of [0.12, -0.98]) add(shell, B(0.02, 0.04, 0.17), chrome, s * (HW + 0.006), 1.06, z, { ink: false });
      add(shell, slab([[-2.79, 0.97], [-1.42, 0.97], [-1.42, 1.235], [-2.79, 1.235]], ...X(s, 0.8, HW), 0.02), paint, 0, 0, 0);
      add(shell, slab(flare(ZF, WR, AR + 0.045, 0.47, 0.62, 0.96, 0.18), ...X(s, 0.86, 0.935), 0.015), over, 0, 0, 0, { ink: 0.02 });
      add(shell, slab(flare(ZR, WR, AR + 0.045, 0.5, 0.62, 0.96, 0.18), ...X(s, 0.86, 0.935), 0.015), over, 0, 0, 0, { ink: 0.02 });
      add(shell, slab([[-0.95, 0.39], [0.9, 0.39], [0.9, 0.44], [-0.95, 0.44]], ...X(s, 0.72, 0.97), 0.01), black, 0, 0, 0, { ink: 0.015 });
      add(shell, B(0.12, 0.2, 0.26), over, s * 1.02, 1.3, 0.8);
      add(shell, B(0.14, 0.05, 0.08), over, s * 0.93, 1.26, 0.8, { ink: false });
      add(shell, B(0.13, 0.38, 0.03), L.red, s * 0.81, 1.02, -2.845, { ink: 0.015 });
      add(shell, B(0.02, 0.38, 0.14), L.red, s * (HW + 0.012), 1.02, -2.76, { ink: false });
      add(shell, B(0.36, 0.1, 0.06), L.w, s * 0.67, 1.0, 2.45, { ry: s * 0.3, ink: 0.015 });
      add(shell, B(0.3, 0.02, 0.03), L.w, s * 0.66, 0.945, 2.46, { ry: s * 0.3, ink: false });
      add(shell, B(0.22, 0.12, 0.05), black, s * 0.68, 0.64, 2.5, { ink: 0.015 });
      add(shell, B(0.12, 0.06, 0.02), L.w, s * 0.68, 0.64, 2.53, { ink: false });
    }
    add(shell, B(1.1, 0.3, 0.05), black, 0, 0.83, 2.51, { rx: -0.12, ink: 0.015 });
    add(shell, merge([0, 1, 2].map(i => { const g = B(1.02, 0.03, 0.02); g.translate(0, 0.75 + i * 0.08, 2.54); return g; })), grey, 0, 0, 0, { ink: false });
    add(shell, B(1.3, 0.07, 0.05), chrome, 0, 0.99, 2.475, { ink: 0.015 });
    add(shell, B(0.8, 0.1, 0.05), black, 0, 0.63, 2.505, { ink: 0.015 });
    add(shell, slab([[2.28, 0.46], [2.47, 0.54], [2.48, 0.58], [2.28, 0.51]], -0.45, 0.45, 0), chrome, 0, 0, 0, { ink: 0.015 });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.6, 2.54, { ink: 0.012 });
    add(shell, B(1.6, 0.27, 0.07), paint, 0, 1.1, -1.42);
    add(shell, slab([[-2.83, 0.62], [-2.765, 0.62], [-2.765, 1.235], [-2.83, 1.235]], -HW, HW, 0.02), paint, 0, 0, 0);
    add(shell, B(0.2, 0.05, 0.02), black, 0, 1.13, -2.835, { ink: false });
    add(shell, B(1.58, 0.03, 1.32), grey, 0, 0.995, -2.1, { ink: false });
    for (const s of [1, -1]) {
      add(shell, tube(0.035, 0.42), chrome, s * 0.72, 1.44, -1.56, { ink: 0.012 });
      add(shell, tube(0.03, 0.64), chrome, s * 0.75, 1.44, -1.805, { rx: 0.87, ink: 0.012 });
    }
    add(shell, tube(0.035, 1.48), chrome, 0, 1.65, -1.56, { rz: Math.PI / 2, ink: 0.012 });
    add(shell, slab([[-2.93, 0.49], [-2.74, 0.49], [-2.74, 0.68], [-2.93, 0.66]], -0.92, 0.92, 0.02), chrome, 0, 0, 0);
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.8, -2.835, { ink: 0.012 });
    const pipe = tube(0.042, 0.3, 10); pipe.rotateX(Math.PI / 2);
    add(shell, pipe, grey, 0.55, 0.4, -2.63, { ink: 0.012 });
    const wh = [];
    for (const [x, z] of [[0.82, ZF], [-0.82, ZF], [0.82, ZR], [-0.82, ZR]]) wh.push(wheel(car, x, WR - 0.62, z, WR, 0.3, '#CDD2D8', 6, null));
    VIS.habtain = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.5, 5.8], back: 7.9, up: 3.2, orbit: 10, mini: '#26497A',
      rear: [[0.82, -0.6, ZR], [-0.82, -0.6, ZR]], pipes: [[0.55, 0.4 - 0.62, -2.79]], aura: ['#FDBF6A', '#F08A3C', '#AE512A', '#882118'] };
    return car;
  }

  function buildZarqa() {
    const { car, body, shell } = carBase('zarqa'), DS = THREE.DoubleSide;
    const s01 = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const slab4 = (pts, x0, x1, o) => {
      o = o || {}; const w = x1 - x0, bt = Math.min(o.bev || 0, w * 0.45), bs = bt > 0 ? (o.bs == null ? bt : o.bs) : 0;
      const g = new THREE.ExtrudeGeometry(outline(pts), { depth: Math.max(0.002, w - 2 * bt), steps: o.steps || 1, bevelEnabled: bt > 0, bevelThickness: bt, bevelSize: bs, bevelOffset: -bs, bevelSegments: o.seg || 3, curveSegments: 22 });
      g.rotateY(-Math.PI / 2); g.translate(x1 - bt, 0, 0);
      if (o.taper) { const p = g.attributes.position, T = o.taper; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - T[2] * clamp((p.getY(i) - T[0]) / (T[1] - T[0]), 0, 1))); }
      return g;
    };
    const shape = (g, def, deg) => { const p = g.attributes.position, v = [0, 0, 0]; if (def) for (let i = 0; i < p.count; i++) { v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i); def(v); p.setXYZ(i, v[0], v[1], v[2]); } g.computeVertexNormals(); return smooth(g, deg || 42); };
    const pick = (g, flag, want) => {
      const p = g.attributes.position, n = g.attributes.normal, P = [], Q = [];
      for (let t = 0; t < p.count; t += 3) { if (!!(flag[t] && flag[t + 1] && flag[t + 2]) !== want) continue; for (let k = t; k < t + 3; k++) { P.push(p.getX(k), p.getY(k), p.getZ(k)); Q.push(n.getX(k), n.getY(k), n.getZ(k)); } }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); return o;
    };
    const ZF = 1.36, ZR = -1.39, WR = 0.34, AR = 0.375, HW = 0.9, ZN = 2.3, ZT = -2.34, Z0 = 1.76, Z1 = -1.8, TP = [0.9, 1.4, 0.14];
    const corner = (ax, rc) => { let d = ax - (HW - rc); if (d <= 0) return 0; d = Math.min(d, rc * 0.999); return rc - Math.sqrt(rc * rc - d * d); };
    const planF = ax => { const t = ax / HW; return ZN - 0.1 * t * t - corner(ax, 0.27); };
    const planR = ax => { const t = ax / HW; return ZT + 0.07 * t * t + corner(ax, 0.25); };
    const defBody = (v, flat) => {
      const ax = Math.min(Math.abs(v[0]), HW);
      if (v[2] > Z0) v[2] = Z0 + (v[2] - Z0) * (planF(ax) - Z0) / (ZN - Z0); else if (v[2] < Z1) v[2] = Z1 - (Z1 - v[2]) * (Z1 - planR(ax)) / (Z1 - ZT);
      if (!flat) v[1] -= 0.06 * Math.pow(ax / HW, 2.6) * s01((v[1] - 0.72) / 0.08);
      v[0] *= 1 - 0.04 * s01((0.44 - v[1]) / 0.24);
    };
    const defCab = v => {
      const t = Math.min(1, Math.abs(v[0]) / 0.76);
      if (v[2] > -0.3) v[2] -= 0.1 * t * t * s01((v[2] + 0.3) / 0.5); else if (v[2] < -0.9) v[2] += 0.09 * t * t * s01((-0.9 - v[2]) / 0.5);
      v[1] -= 0.04 * t * t * s01((v[1] - 1.15) / 0.2);
      if (v[2] < -0.6) v[0] *= 1 - 0.07 * s01((-0.6 - v[2]) / 1.1);
    };
    const FR = [[0.2, 1.98], [0.24, 2.2], [0.36, 2.28], [0.56, 2.3], [0.69, 2.25], [0.765, 2.1]], RR = [[0.2, -2.02], [0.22, -2.25], [0.34, -2.33], [0.6, -2.34], [0.84, -2.31], [0.96, -2.25], [1.005, -2.15]],
      TOP = [[-2.15, 1.005], [-2.0, 1.0], [-1.66, 0.985], [-1.3, 0.965], [-0.3, 0.935], [0.66, 0.9], [1.4, 0.845], [2.1, 0.765]];
    const lerpT = (T, q) => { if (q <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (q <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (q - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
    const surf = (kind, a, b, s) => { const v = kind === 1 ? [a, b, lerpT(FR, b)] : kind === -1 ? [a, b, lerpT(RR, b)] : kind === 0 ? [a, lerpT(TOP, b), b] : [s * HW, b, a]; defBody(v); return v; };
    const patch = (kind, a0, a1, b0, b1, off, s) => {
      const na = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 0.045)), nb = Math.max(1, Math.ceil(Math.abs(b1 - b0) / 0.05)), P = [], U = [], e = 0.003;
      const pt = (a, b) => {
        const o = surf(kind, a, b, s), pa = surf(kind, a + e, b, s), pb = surf(kind, a, b + e, s), ux = pa[0] - o[0], uy = pa[1] - o[1], uz = pa[2] - o[2], vx = pb[0] - o[0], vy = pb[1] - o[1], vz = pb[2] - o[2],
          nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, outw = kind === 0 ? ny : kind === 2 ? nx * s : nz * kind, k = (outw < 0 ? -1 : 1) * off / l;
        return [o[0] + nx * k, o[1] + ny * k, o[2] + nz * k];
      };
      for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
        const u0 = i / na, u1 = (i + 1) / na, v0 = j / nb, v1 = (j + 1) / nb, A = pt(a0 + (a1 - a0) * u0, b0 + (b1 - b0) * v0), Bq = pt(a0 + (a1 - a0) * u1, b0 + (b1 - b0) * v0), Cq = pt(a0 + (a1 - a0) * u1, b0 + (b1 - b0) * v1), D = pt(a0 + (a1 - a0) * u0, b0 + (b1 - b0) * v1);
        P.push(A[0], A[1], A[2], Bq[0], Bq[1], Bq[2], Cq[0], Cq[1], Cq[2], A[0], A[1], A[2], Cq[0], Cq[1], Cq[2], D[0], D[1], D[2]); U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
    };
    const M = { paint: gloss(0x4E78B4, 0x8fa6c0, 90, 0.11, false, { side: DS }), carbon: gloss(0x16171A, 0x596069, 90, 0.1, false, { side: DS }), glass: gloss(0x0b1219, 0xaab4be, 230, 0.34, true, { side: DS }),
      plate: new THREE.MeshLambertMaterial({ color: 0xf2f2ee, side: DS }), trim: new THREE.MeshPhongMaterial({ color: 0x44484f, specular: 0xaaaaaa, shininess: 70, side: DS }), dark: new THREE.MeshLambertMaterial({ color: 0x0c0d0f, side: DS }),
      Lw: new THREE.MeshPhongMaterial({ color: 0xFFF6DD, emissive: 0xFFE9B8, emissiveIntensity: 0.5, shininess: 120, side: DS }), Lr: new THREE.MeshPhongMaterial({ color: 0xD3262B, emissive: 0xC0151B, emissiveIntensity: 0.35, shininess: 100, side: DS }),
      LrD: new THREE.MeshPhongMaterial({ color: 0x5c1216, specular: 0xff8a8a, shininess: 120, side: DS }) };
    const bucket = {};
    const put = (m, g, x, y, z, o) => {
      if (x || y || z || o) { g = g.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(o && o.rx || 0, o && o.ry || 0, o && o.rz || 0)), new THREE.Vector3(1, 1, 1))); }
      (bucket[m] || (bucket[m] = [])).push(g);
    };
    const bg = slab4([[-2.33, 0.34], [-2.25, 0.22], [-2.02, 0.2], arch(ZR, WR, AR, 0.2), arch(ZF, WR, AR, 0.2), [1.98, 0.2], [2.2, 0.24], [2.28, 0.36], [2.3, 0.56], [2.25, 0.69], [2.1, 0.765], [1.4, 0.845], [0.66, 0.9], [-0.3, 0.935], [-1.3, 0.965], [-1.66, 0.985],
      [-2.0, 1.0], [-2.15, 1.005], [-2.25, 0.96], [-2.31, 0.84], [-2.34, 0.6]], -HW, HW, { bev: 0.05, seg: 3, steps: 22 }), bp = bg.attributes.position, hood = new Uint8Array(bp.count);
    for (let i = 0; i < bp.count; i++) hood[i] = Math.abs(bp.getX(i)) <= 0.776 && bp.getZ(i) >= 0.655 && bp.getZ(i) <= 2.105 && bp.getY(i) >= 0.76 ? 1 : 0;
    shape(bg, defBody); put('paint', pick(bg, hood, false)); put('carbon', pick(bg, hood, true));
    put('carbon', shape(slab4([[1.9, 0.797], [1.2, 0.874], [0.7, 0.92], [0.7, 0.89], [1.2, 0.85], [1.9, 0.775]], -0.3, 0.3, { bev: 0.03, bs: 0.012, steps: 4 }), defBody));
    put('carbon', patch(0, -0.76, 0.76, 0.5, 0.672, 0.004));
    const blister = (zw, s, half, top, h) => {
      const NA = 32, NR = 8, W = NR + 3, d = lean(WR, 0.2, AR), b = top - WR, P = [], I = [];
      for (let i = 0; i <= NA; i++) {
        const th = -d + (Math.PI + 2 * d) * i / NA, c = Math.cos(th), sn = Math.sin(th), Rr = Math.pow(Math.pow(Math.abs(c) / half, 4) + Math.pow(Math.abs(sn) / b, 4), -0.25);
        for (let j = -1; j <= NR + 1; j++) { const t = clamp(j / NR, 0, 1), r = AR + (Rr - AR) * t, v = [s * (j < 0 ? HW - 0.06 : j > NR ? HW - 0.04 : HW + h * (1 - s01((t - 0.35) / 0.65))), Math.max(0.2, WR + r * sn), zw + r * c]; defBody(v, true); P.push(v[0], v[1], v[2]); }
      }
      for (let i = 0; i < NA; i++) for (let j = 0; j < W - 1; j++) { const p = i * W + j; I.push(p, p + 1, p + W, p + 1, p + W + 1, p + W); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed();
    };
    for (const zw of [ZF, ZR]) {
      put('dark', shape(slab4(band(zw, WR, WR + 0.012, AR + 0.004, 0.2), -HW + 0.03, HW - 0.03), defBody));
      for (const s of [1, -1]) put('paint', blister(zw, s, 0.56, zw > 0 ? 0.79 : 0.85, 0.045));
    }
    put('glass', shape(slab4([[0.72, 0.86], [-0.08, 1.335], [-0.42, 1.392], [-0.82, 1.385], [-1.16, 1.29], [-1.7, 0.975], [-1.7, 0.86]], -0.76, 0.76, { bev: 0.07, bs: 0.05, seg: 3, steps: 8, taper: TP }), defCab));
    put('carbon', shape(slab4([[-0.021, 1.3], [-0.08, 1.341], [-0.42, 1.399], [-0.82, 1.392], [-1.124, 1.3]], -0.77, 0.77, { bev: 0.06, bs: 0.018, seg: 3, steps: 8, taper: TP }), defCab));
    put('carbon', B(0.05, 0.045, 0.17), 0, 1.383, -0.93, { rx: 0.12 });
    const mirG = new THREE.SphereGeometry(1, 12, 8); mirG.scale(0.1, 0.06, 0.05);
    for (const s of [1, -1]) {
      put('carbon', shape(slab4([[0.75, 0.86], [-0.05, 1.34], [-0.15, 1.34], [0.63, 0.86]], ...X(s, 0.68, 0.775), { taper: TP }), defCab));
      put('carbon', shape(slab4([[-0.68, 0.9], [-0.62, 1.385], [-0.78, 1.385], [-0.84, 0.9]], ...X(s, 0.7, 0.775), { taper: TP }), defCab));
      put('paint', shape(slab4([[-1.72, 0.965], [-1.13, 1.3], [-1.04, 1.28], [-1.08, 1.12], [-1.2, 0.99], [-1.3, 0.965]], ...X(s, 0.69, 0.775), { taper: TP }), defCab));
      for (const z of [0.5, -0.82]) put('dark', patch(2, z - 0.006, z + 0.006, 0.25, 0.84, 0.004, s));
      put('carbon', patch(2, -0.63, -0.47, 0.775, 0.802, 0.01, s));
      put('carbon', B(0.1, 0.03, 0.06), s * 0.88, 0.875, 0.58); put('carbon', mirG, s * 0.955, 0.935, 0.575, { ry: -s * 0.18 });
      put('carbon', shape(slab4([[-0.86, 0.165], [0.83, 0.165], [0.83, 0.24], [-0.86, 0.24]], ...X(s, HW - 0.03, HW + 0.03), { bev: 0.012 }), defBody));
      put('carbon', patch(1, s * 0.035, s * 0.335, 0.47, 0.685, 0.008)); for (let k = 0; k < 5; k++) put('trim', patch(1, s * 0.05, s * 0.32, 0.495 + k * 0.04, 0.508 + k * 0.04, 0.014));
      put('carbon', patch(1, s * 0.45, s * 0.81, 0.27, 0.47, 0.008)); put('trim', patch(1, s * 0.615, s * 0.64, 0.285, 0.455, 0.016));
      put('glass', patch(1, s * 0.43, s * 0.865, 0.615, 0.75, 0.007));
      for (const u of [[0.455, 0.62], [0.655, 0.84]]) { put('Lw', patch(1, s * u[0], s * (u[0] + 0.016), 0.64, 0.735, 0.013)); put('Lw', patch(1, s * u[0], s * u[1], 0.634, 0.65, 0.013)); put('Lw', patch(1, s * (u[1] - 0.016), s * u[1], 0.64, 0.7, 0.013)); }
      put('LrD', patch(-1, s * 0.34, s * 0.885, 0.823, 0.917, 0.007)); put('Lr', patch(-1, s * 0.36, s * 0.872, 0.85, 0.888, 0.012)); put('LrD', patch(-1, s * 0.72, s * 0.775, 0.3, 0.43, 0.008));
    }
    put('dark', patch(1, -0.37, 0.37, 0.255, 0.365, 0.008)); for (const y of [0.288, 0.33]) put('trim', patch(1, -0.35, 0.35, y, y + 0.008, 0.014));
    put('plate', patch(1, -0.26, 0.26, 0.375, 0.465, 0.014)); put('plate', patch(-1, -0.26, 0.26, 0.565, 0.675, 0.012));
    put('dark', patch(-1, -0.62, 0.62, 0.772, 0.779, 0.005));
    put('carbon', shape(slab4([[2.02, 0.175], [2.32, 0.2], [2.32, 0.225], [2.02, 0.215]], -0.86, 0.86, { steps: 14 }), defBody));
    put('paint', shape(slab4([[-1.96, 0.997], [-2.15, 1.004], [-2.215, 1.034], [-2.19, 1.04], [-2.1, 1.02]], -0.78, 0.78, { steps: 12 }), defBody));
    put('carbon', shape(slab4([[-2.37, 0.18], [-2.0, 0.18], [-2.0, 0.3], [-2.37, 0.36]], -0.8, 0.8, { steps: 12 }), defBody));
    for (const x of [-0.24, -0.1, 0.1, 0.24]) put('trim', B(0.02, 0.1, 0.28), x, 0.22, -2.2);
    const pipe = tube(0.052, 0.14, 14); pipe.rotateX(Math.PI / 2);
    const PIPES = [-0.53, -0.38, 0.38, 0.53].map(x => { const v = [x, 0.27, -2.355]; defBody(v); put('trim', pipe, v[0], v[1], v[2]); const hole = tube(0.04, 0.142, 12); hole.rotateX(Math.PI / 2); put('dark', hole, v[0], v[1], v[2]); return v; });
    for (const k in bucket) shell.add(new THREE.Mesh(merge(bucket[k]), M[k]));
    const plain = [slab4([[-2.33, 0.34], [-2.25, 0.22], [-2.02, 0.2], arch(ZR, WR, AR, 0.2), arch(ZF, WR, AR, 0.2), [1.98, 0.2], [2.2, 0.24], [2.28, 0.36], [2.3, 0.56], [2.25, 0.69], [2.1, 0.765], [0.66, 0.9], [-1.3, 0.965],
      [-2.15, 1.005], [-2.25, 0.96], [-2.34, 0.6]], -HW, HW, { bev: 0.05, seg: 1, steps: 6 }), slab4([[0.72, 0.86], [-0.08, 1.335], [-0.42, 1.392], [-0.82, 1.385], [-1.16, 1.29], [-1.7, 0.975], [-1.7, 0.86]], -0.76, 0.76, { bev: 0.07, bs: 0.05, seg: 1, steps: 2, taper: TP })];
    plain.forEach((g, i) => shape(g, i ? defCab : defBody));
    if (DOOR_96) {
      const tex = new THREE.TextureLoader().load(DOOR_96); tex.anisotropy = 8;
      const dm = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, side: DS });
      for (const s of [1, -1]) shell.add(new THREE.Mesh(patch(2, -0.12 + s * 0.25, -0.12 - s * 0.25, 0.346, 0.774, 0.006, s), dm));
    }
    const wh = [];
    for (const [x, z] of [[0.8, ZF], [-0.8, ZF], [0.8, ZR], [-0.8, ZR]]) wh.push(wheel(car, x, WR - 0.42, z, WR, 0.27, '#F4F4F2', 'y5', '#C8102E'));
    VIS.zarqa = { plain, red: M.Lr, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.4, 5.0], back: 7.2, up: 2.85, orbit: 9.5, mini: '#4E78B4',
      rear: [[0.8, -0.4, ZR], [-0.8, -0.4, ZR]], pipes: PIPES.map(v => [v[0], v[1] - 0.42, v[2] - 0.09]),
      aura: ['#EAF6FF', '#BFE0F7', '#A9CDEB', '#73B2D5'], ice: true };
    return car;
  }

  function buildHabba() {
    const { car, body, shell } = carBase('habba'), L = lampMats();
    const red = paintM('#C4161C'), glass = glassM('#1C2833'), black = mat('#18191C'), chrome = chromeMat(), grey = mat('#3A3C40'),
      plate = mat('#FFFFFF'), dark = mat('#101113');
    const ZF = 1.8, ZR = -1.77, WR = 0.42, AR = 0.455, HW = 0.99, TP = [1.42, 1.94, 0.1];
    add(shell, rounded(slab([[-3.04, 0.66], [-2.96, 0.56], [-2.42, 0.55], arch(ZR, WR, AR, 0.55), arch(ZF, WR, AR, 0.53), [2.43, 0.53], [2.68, 0.56],
      [2.78, 0.68], [2.81, 0.98], [2.77, 1.15], [2.56, 1.21], [1.35, 1.25], [0.98, 1.37], [-1.08, 1.43], [-1.08, 1.065], [-3.0, 1.065],
      [-3.04, 0.95]], -HW, HW, 0.06), HW, 2.45, 0.06, -2.7, 0.03), red, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.014, AR + 0.004, zw > 0 ? 0.53 : 0.55), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    add(shell, rounded(slab([[2.81, 1.17], [2.8, 1.24], [2.72, 1.3], [2.45, 1.33], [1.4, 1.36], [0.96, 1.405], [0.96, 1.2], [2.6, 1.15]], -0.7, 0.7, 0.05), 0.7, 2.55, 0.04, -9, 0), red, 0, 0, 0);
    add(shell, slab([[1.04, 1.34], [0.12, 1.885], [-0.2, 1.935], [-0.98, 1.94], [-1.1, 1.88], [-1.1, 1.34]], -0.89, 0.89, 0.05, TP), glass, 0, 0, 0);
    add(shell, slab([[0.23, 1.82], [0.12, 1.889], [-0.2, 1.939], [-0.98, 1.944], [-1.1, 1.884], [-1.1, 1.82]], -0.902, 0.902, 0, TP), red, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[1.06, 1.34], [0.14, 1.89], [0.03, 1.89], [0.93, 1.34]], ...X(s, 0.8, 0.905), 0, TP), red, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.13, 1.37], [-0.13, 1.925], [-0.25, 1.925], [-0.25, 1.37]], ...X(s, 0.8, 0.905), 0, TP), black, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.8, 1.4], [-0.86, 1.93], [-1.11, 1.89], [-1.11, 1.4]], ...X(s, 0.8, 0.905), 0, TP), red, 0, 0, 0, { ink: 0.015 });
      for (const z of [0.93, -0.19, -0.99]) add(shell, B(0.012, 0.78, 0.014), dark, s * (HW + 0.001), 1.02, z, { ink: false });
      for (const z of [0.3, -0.66]) add(shell, B(0.02, 0.05, 0.19), chrome, s * (HW + 0.006), 1.24, z, { ink: false });
      add(shell, slab([[-3.02, 1.05], [-1.14, 1.05], [-1.14, 1.47], [-3.02, 1.47]], ...X(s, 0.9, HW), 0.02), red, 0, 0, 0);
      add(shell, B(0.11, 0.03, 1.88), black, s * 0.945, 1.485, -2.08, { ink: 0.012 });
      add(shell, B(0.13, 0.26, 0.3), chrome, s * 1.1, 1.52, 0.93);
      add(shell, B(0.16, 0.06, 0.1), black, s * 1.0, 1.46, 0.93, { ink: false });
      add(shell, B(0.15, 0.44, 0.03), L.red, s * 0.88, 1.2, -3.08, { ink: 0.015 });
      add(shell, B(0.02, 0.44, 0.12), L.red, s * (HW + 0.012), 1.2, -2.99, { ink: false });
      add(shell, B(0.11, 0.09, 0.02), mat('#EEF2F5', { emissive: '#9AA4AE', emissiveIntensity: 0.3 }), s * 0.88, 1.2, -3.1, { ink: false });
      const hl = add(shell, B(0.36, 0.3, 0.06), chrome, s * 0.8, 0.98, 2.79, { ry: s * 0.12, ink: 0.015 });
      add(hl, B(0.13, 0.13, 0.02), L.w, s * 0.08, 0.03, 0.035, { ink: false });
      add(hl, B(0.11, 0.17, 0.02), L.w, -s * 0.09, 0, 0.035, { ink: false });
      add(hl, B(0.3, 0.025, 0.02), mat('#E8A23A', { emissive: '#C77A12', emissiveIntensity: 0.3 }), 0, -0.12, 0.035, { ink: false });
      add(shell, B(0.18, 0.11, 0.02), black, s * 0.66, 0.63, 2.9, { ink: false });
      add(shell, B(0.1, 0.06, 0.02), L.w, s * 0.66, 0.63, 2.906, { ink: false });
    }
    add(shell, B(1.14, 0.43, 0.04), black, 0, 0.915, 2.8, { ink: false });
    add(shell, merge([[1.24, 0.06, 0, 1.12], [1.24, 0.06, 0, 0.71], [0.06, 0.47, -0.6, 0.915], [0.06, 0.47, 0.6, 0.915], [1.16, 0.075, 0, 0.915], [0.075, 0.43, 0, 0.915]]
      .map(([w, h, x, y]) => { const g = B(w, h, 0.07); g.translate(x, y, 2.825); return g; })), chrome, 0, 0, 0, { ink: 0.015 });
    add(shell, rounded(slab([[2.6, 0.5], [2.86, 0.53], [2.89, 0.62], [2.87, 0.75], [2.62, 0.75]], -1.0, 1.0, 0.03), 1.0, 2.6, 0.08, -9, 0), chrome, 0, 0, 0);
    add(shell, slab([[2.5, 0.42], [2.8, 0.45], [2.8, 0.53], [2.55, 0.53]], -0.86, 0.86, 0), black, 0, 0, 0, { ink: 0.015 });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.62, 2.902, { ink: 0.012 });
    add(shell, B(1.8, 0.4, 0.08), red, 0, 1.26, -1.15);
    add(shell, slab([[-3.065, 0.74], [-2.99, 0.74], [-2.99, 1.47], [-3.065, 1.47]], -0.98, 0.98, 0.02), red, 0, 0, 0);
    add(shell, B(0.26, 0.07, 0.02), chrome, 0, 1.36, -3.07, { ink: false });
    add(shell, B(1.78, 0.03, 1.84), grey, 0, 1.075, -2.07, { ink: false });
    add(shell, rounded(slab([[-3.2, 0.55], [-2.98, 0.55], [-2.98, 0.79], [-3.2, 0.77]], -1.0, 1.0, 0.03), 1.0, 9, 0, -3.0, 0.06), chrome, 0, 0, 0);
    add(shell, B(0.5, 0.02, 0.15), black, 0, 0.795, -3.09, { ink: false });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.66, -3.21, { ink: 0.012 });
    const pipe = tube(0.05, 0.26, 12); pipe.rotateX(Math.PI / 2);
    for (const s of [1, -1]) add(shell, pipe, chrome, s * 0.78, 0.47, -3.06, { ink: 0.012 });
    const wh = [];
    for (const [x, z] of [[0.86, ZF], [-0.86, ZF], [0.86, ZR], [-0.86, ZR]]) wh.push(wheel(car, x, WR - 0.66, z, WR, 0.31, '#D6DADF', 6, null));
    VIS.habba = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.7, 6.6], back: 8.6, up: 3.5, orbit: 11.5, mini: '#C4161C',
      rear: [[0.86, -0.64, ZR], [-0.86, -0.64, ZR]], pipes: [[0.78, 0.47 - 0.66, -3.2], [-0.78, 0.47 - 0.66, -3.2]],
      aura: ['#FFFFFF', '#EE5F82', '#8E3A9E', '#9A2140'], storm: true };
    return car;
  }

  function buildJeep() {
    const { car, body, shell } = carBase('jeep'), L = lampMats();
    const paint = paintM('#2B2E33'), roof = paintM('#F1EFE8'), glass = glassM('#1C2833'),
      black = mat('#18191C'), over = mat('#232427'), grey = mat('#3A3C40'), plate = mat('#FFFFFF'), dark = mat('#101113');
    const ZF = 1.345, ZR = -1.345, WR = 0.41, AR = 0.455, HW = 0.95, TP = [1.3, 1.9, 0.06], RIDE = C.CARS.jeep.ride;
    add(shell, rounded(slab([[-2.26, 0.7], [-2.2, 0.62], [-1.95, 0.62], arch(ZR, WR, AR, 0.62), arch(ZF, WR, AR, 0.62), [1.95, 0.62], [2.12, 0.66],
      [2.2, 0.78], [2.24, 1.0], [2.22, 1.17], [2.12, 1.24], [1.1, 1.3], [-0.9, 1.33], [-2.2, 1.38], [-2.25, 1.3], [-2.27, 0.95]], -HW, HW, 0.06),
      HW, 2.0, 0.08, -2.1, 0.05), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.014, AR + 0.004, 0.62), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    add(shell, slab([[1.06, 1.3], [0.93, 1.84], [-2.1, 1.86], [-2.22, 1.8], [-2.24, 1.36]], -0.85, 0.85, 0.04, TP), glass, 0, 0, 0);
    add(shell, slab([[0.97, 1.8], [0.93, 1.875], [0.85, 1.905], [-2.12, 1.905], [-2.21, 1.85], [-2.22, 1.8]], -0.875, 0.875, 0.02, TP), roof, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[1.08, 1.3], [0.95, 1.84], [0.85, 1.84], [0.98, 1.3]], ...X(s, 0.76, 0.865), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.26, 1.33], [-0.26, 1.86], [-0.34, 1.86], [-0.34, 1.33]], ...X(s, 0.76, 0.865), 0, TP), black, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.86, 1.33], [-0.86, 1.86], [-1.56, 1.86], [-1.56, 1.35]], ...X(s, 0.76, 0.865), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      for (const z of [0.98, -0.29, -0.9]) add(shell, B(0.012, 0.6, 0.014), dark, s * (HW + 0.001), 0.98, z, { ink: false });
      add(shell, B(0.02, 0.04, 0.16), black, s * (HW + 0.006), 1.18, 0.2, { ink: false });
      add(shell, slab(flare(ZF, WR, AR + 0.045, 0.62, 0.6, 1.02, 0.18), ...X(s, 0.9, 0.98), 0.015), over, 0, 0, 0, { ink: 0.02 });
      add(shell, slab(flare(ZR, WR, AR + 0.045, 0.62, 0.6, 1.02, 0.18), ...X(s, 0.9, 0.98), 0.015), over, 0, 0, 0, { ink: 0.02 });
      add(shell, slab([[-0.85, 0.5], [0.85, 0.5], [0.85, 0.56], [-0.85, 0.56]], ...X(s, 0.72, 0.99), 0.01), black, 0, 0, 0, { ink: 0.015 });
      add(shell, B(0.12, 0.2, 0.24), black, s * 1.03, 1.42, 0.92);
      add(shell, B(0.14, 0.05, 0.08), black, s * 0.95, 1.38, 0.92, { ink: false });
      const hl = tube(0.14, 0.06, 18); hl.rotateX(Math.PI / 2);
      add(shell, hl, grey, s * 0.66, 1.0, 2.235, { ink: 0.015 });
      const ln = tube(0.105, 0.02, 18); ln.rotateX(Math.PI / 2);
      add(shell, ln, L.w, s * 0.66, 1.0, 2.27, { ink: false });
      add(shell, B(0.12, 0.06, 0.03), mat('#E8A23A', { emissive: '#C77A12', emissiveIntensity: 0.3 }), s * 0.8, 0.74, 2.385, { ink: false });
      add(shell, B(0.1, 0.36, 0.03), L.red, s * 0.86, 1.05, -2.285, { ink: 0.015 });
      add(shell, B(0.02, 0.36, 0.1), L.red, s * (HW + 0.012), 1.05, -2.22, { ink: false });
    }
    add(shell, B(0.86, 0.26, 0.05), black, 0, 1.0, 2.235, { ink: 0.015 });
    add(shell, merge([0, 1].map(i => { const g = B(0.8, 0.025, 0.02); g.translate(0, 0.95 + i * 0.1, 2.262); return g; })), grey, 0, 0, 0, { ink: false });
    add(shell, merge([-0.52, 0, 0.52].map(x => { const g = B(0.4, 0.018, 0.02); g.rotateZ(0.08); g.translate(x, 1.36, 1.065); return g; })), black, 0, 0, 0, { ink: false });
    add(shell, slab([[2.16, 0.55], [2.36, 0.6], [2.38, 0.82], [2.16, 0.84]], -0.98, 0.98, 0.03), black, 0, 0, 0);
    add(shell, slab([[1.98, 0.44], [2.3, 0.53], [2.32, 0.57], [1.98, 0.52]], -0.5, 0.5, 0), grey, 0, 0, 0, { ink: 0.015 });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.71, 2.385, { ink: 0.012 });
    const sp = tyreGeo(0.39, 0.25, 0.27); sp.rotateY(Math.PI / 2);
    add(shell, sp, VIS.tyre, 0, 1.12, -2.42, { ink: 0.02 });
    const hub = tube(0.25, 0.1, 18); hub.rotateX(Math.PI / 2);
    add(shell, hub, grey, 0, 1.12, -2.42, { ink: false });
    add(shell, slab([[-2.42, 0.58], [-2.25, 0.58], [-2.25, 0.82], [-2.42, 0.8]], -0.98, 0.98, 0.03), black, 0, 0, 0);
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.7, -2.428, { ink: 0.012 });
    const pipe = tube(0.042, 0.28, 10); pipe.rotateX(Math.PI / 2);
    add(shell, pipe, grey, 0.6, 0.5, -2.26, { ink: 0.012 });
    const wh = [];
    for (const [x, z] of [[0.84, ZF], [-0.84, ZF], [0.84, ZR], [-0.84, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.33, '#2E3034', 6, null, true));
    VIS.jeep = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.6, 5.2], back: 7.9, up: 3.4, orbit: 10, mini: '#F1EFE8',
      rear: [[0.84, -RIDE + 0.02, ZR], [-0.84, -RIDE + 0.02, ZR]], pipes: [[0.6, 0.5 - RIDE, -2.42]],
      aura: ['#FBF3E6', '#D9B26F', '#A8783A', '#5E7F3A'], dust: true };
    return car;
  }

  function buildSawda() {
    const { car, body, shell } = carBase('sawda'), L = lampMats();
    const paint = paintM('#2A2D33'), glass = glassM('#1A2530'), black = mat('#141518'),
      plate = mat('#FFFFFF'), trim = mat('#3B3E44'), dark = mat('#101113');
    const ZF = 1.235, ZR = -1.235, WR = 0.335, AR = 0.37, HW = 0.93, TP = [0.88, 1.29, 0.17], RIDE = C.CARS.sawda.ride;
    const RND = g => rounded(g, HW, 1.8, 0.22, -1.95, 0.14);
    add(shell, RND(slab([[-2.17, 0.32], [-2.1, 0.19], [-1.75, 0.17], arch(ZR, WR, AR, 0.17), arch(ZF, WR, AR, 0.17), [1.75, 0.17], [2.05, 0.19],
      [2.17, 0.28], [2.21, 0.42], [2.17, 0.54], [2.02, 0.62], [1.6, 0.7], [1.0, 0.8], [0.55, 0.875], [-0.4, 0.91], [-1.2, 0.95],
      [-1.75, 0.99], [-2.0, 1.04], [-2.12, 1.03], [-2.16, 0.92], [-2.19, 0.62]], -HW, HW, 0.07)), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.012, AR + 0.004, 0.17), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    for (const s of [1, -1]) {
      add(shell, slab(flare(ZR, WR, AR + 0.03, 0.17, 0.62, 0.74, 0.22), ...X(s, 0.88, 0.97), 0.03), paint, 0, 0, 0, { ink: 0.02 });
      add(shell, slab(flare(ZF, WR, AR + 0.03, 0.17, 0.5, 0.62, 0.18), ...X(s, 0.88, 0.95), 0.02), paint, 0, 0, 0, { ink: 0.02 });
    }
    add(shell, slab([[0.62, 0.86], [-0.2, 1.255], [-0.5, 1.29], [-0.85, 1.28], [-1.2, 1.18], [-1.8, 0.97], [-1.8, 0.86]], -0.76, 0.76, 0.05, TP), glass, 0, 0, 0);
    add(shell, slab([[-0.11, 1.2], [-0.2, 1.259], [-0.5, 1.294], [-0.85, 1.284], [-1.2, 1.2]], -0.77, 0.77, 0, TP), paint, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[0.64, 0.86], [-0.17, 1.26], [-0.27, 1.26], [0.52, 0.86]], ...X(s, 0.66, 0.775), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.7, 0.91], [-0.66, 1.285], [-0.8, 1.285], [-0.84, 0.91]], ...X(s, 0.68, 0.775), 0, TP), black, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-1.82, 0.97], [-1.18, 1.2], [-1.05, 1.24], [-1.1, 1.05], [-1.25, 0.95]], ...X(s, 0.67, 0.775), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      for (const z of [0.6, -0.95]) add(shell, B(0.012, 0.6, 0.014), dark, s * (HW + 0.001), 0.55, z, { ink: false });
      add(shell, B(0.02, 0.12, 0.26), black, s * 0.974, 0.48, -0.74, { ink: false });
      add(shell, B(0.18, 0.1, 0.16), black, s * 1.0, 0.95, 0.5);
      add(shell, B(0.1, 0.04, 0.06), black, s * 0.92, 0.92, 0.5, { ink: false });
      add(shell, slab([[-0.85, 0.15], [0.85, 0.15], [0.85, 0.23], [-0.85, 0.23]], ...X(s, 0.88, 0.95), 0.012), black, 0, 0, 0, { ink: 0.015 });
      add(shell, B(0.26, 0.2, 0.05), black, s * 0.62, 0.32, 2.08, { ry: s * 0.32, ink: 0.015 });
      add(shell, B(0.36, 0.075, 0.05), L.w, s * 0.6, 0.6, 1.98, { ry: s * 0.45, ink: 0.015 });
      add(shell, B(0.3, 0.018, 0.03), L.w, s * 0.6, 0.555, 1.99, { ry: s * 0.45, ink: false });
      add(shell, B(0.36, 0.07, 0.05), L.red, s * 0.6, 0.93, -2.15, { ry: -s * 0.2, ink: 0.015 });
      add(shell, B(0.05, 0.07, 0.16), L.red, s * 0.9, 0.93, -2.0, { ink: false });
    }
    add(shell, B(0.7, 0.2, 0.05), black, 0, 0.33, 2.18, { ink: 0.015 });
    add(shell, merge([0, 1, 2].map(i => { const g = B(0.64, 0.018, 0.02); g.translate(0, 0.27 + i * 0.06, 2.205); return g; })), trim, 0, 0, 0, { ink: false });
    add(shell, B(0.5, 0.05, 0.04), black, 0, 0.52, 2.17, { ink: false });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.36, 2.215, { ink: 0.012 });
    add(shell, RND(slab([[1.95, 0.15], [2.22, 0.17], [2.22, 0.2], [1.95, 0.19]], -0.82, 0.82, 0)), black, 0, 0, 0, { ink: 0.015 });
    add(shell, RND(slab([[-2.22, 0.17], [-1.9, 0.17], [-1.9, 0.3], [-2.22, 0.34]], -0.8, 0.8, 0)), black, 0, 0, 0, { ink: 0.015 });
    add(shell, B(0.08, 0.05, 0.02), L.red, 0, 0.27, -2.225, { ink: false });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.56, -2.195, { ink: 0.012 });
    const pipe = tube(0.055, 0.14, 12); pipe.rotateX(Math.PI / 2);
    for (const x of [-0.55, 0.55]) add(shell, pipe, trim, x, 0.26, -2.2, { ink: 0.012 });
    const wh = [];
    for (const [x, z] of [[0.8, ZF], [-0.8, ZF], [0.8, ZR], [-0.8, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.27, '#F2F2EE', 5, '#C8102E'));
    VIS.sawda = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.3, 4.9], back: 7.0, up: 2.8, orbit: 9.3, mini: '#1E2024',
      rear: [[0.8, -RIDE + 0.02, ZR], [-0.8, -RIDE + 0.02, ZR]], pipes: [[0.55, 0.26 - RIDE, -2.28], [-0.55, 0.26 - RIDE, -2.28]],
      aura: ['#FFE6A0', '#FF8C42', '#E0401E', '#8E1B12'] };
    return car;
  }

  function buildBanafsaji() {
    const { car, body, shell } = carBase('banafsaji'), L = lampMats();
    const paint = paintM('#5A2B86'), glass = glassM('#1A2530'), black = mat('#141518'),
      plate = mat('#FFFFFF'), trim = mat('#3B3E44'), dark = mat('#101113');
    const ZF = 1.5, ZR = -1.5, WR = 0.37, AR = 0.41, HW = 0.98, TP = [0.98, 1.43, 0.12], RIDE = C.CARS.banafsaji.ride;
    const RND = g => rounded(g, HW, 2.2, 0.2, -2.25, 0.16);
    add(shell, RND(slab([[-2.5, 0.38], [-2.43, 0.24], [-2.2, 0.22], arch(ZR, WR, AR, 0.22), arch(ZF, WR, AR, 0.22), [2.2, 0.22], [2.42, 0.27],
      [2.5, 0.42], [2.51, 0.66], [2.46, 0.8], [2.3, 0.88], [1.6, 0.96], [0.75, 1.0], [-0.5, 1.03], [-1.7, 1.07],
      [-2.3, 1.1], [-2.46, 1.08], [-2.51, 0.95], [-2.53, 0.7]], -HW, HW, 0.06)), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) {
      add(shell, slab(band(zw, WR, WR + 0.012, AR + 0.004, 0.22), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
      for (const s of [1, -1]) add(shell, slab(flare(zw, WR, AR + 0.04, 0.22, 0.56, 0.74, 0.12), ...X(s, 0.95, 1.01), 0.015), paint, 0, 0, 0, { ink: 0.02 });
    }
    add(shell, slab([[0.85, 0.98], [0.1, 1.43], [-0.1, 1.45], [-1.2, 1.44], [-1.55, 1.36], [-2.0, 1.12], [-2.0, 0.98]], -0.8, 0.8, 0.05, TP), glass, 0, 0, 0);
    add(shell, slab([[0.12, 1.4], [0.05, 1.435], [-0.1, 1.455], [-1.2, 1.45], [-1.52, 1.37]], -0.81, 0.81, 0, TP), paint, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[0.88, 0.98], [0.08, 1.44], [-0.03, 1.44], [0.74, 0.98]], ...X(s, 0.72, 0.815), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.62, 1.03], [-0.58, 1.45], [-0.76, 1.45], [-0.8, 1.03]], ...X(s, 0.74, 0.815), 0, TP), black, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-2.02, 1.1], [-1.5, 1.37], [-1.38, 1.4], [-1.45, 1.2], [-1.62, 1.08], [-1.8, 1.07]], ...X(s, 0.72, 0.815), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      for (const z of [0.7, -0.95]) add(shell, B(0.012, 0.7, 0.014), dark, s * (HW + 0.001), 0.62, z, { ink: false });
      add(shell, B(0.22, 0.12, 0.18), black, s * 1.05, 1.02, 0.62);
      add(shell, B(0.1, 0.04, 0.06), black, s * 0.96, 0.99, 0.62, { ink: false });
      add(shell, slab([[-1.0, 0.18], [1.0, 0.18], [1.0, 0.26], [-1.0, 0.26]], ...X(s, 0.95, 1.0), 0.012), black, 0, 0, 0, { ink: 0.015 });
      add(shell, B(0.28, 0.2, 0.05), black, s * 0.72, 0.36, 2.46, { ry: s * 0.2, ink: 0.015 });
      add(shell, B(0.3, 0.1, 0.05), L.w, s * 0.68, 0.7, 2.46, { ry: s * 0.14, ink: 0.015 });
      add(shell, B(0.2, 0.06, 0.03), L.w, s * 0.68, 0.7, 2.49, { ry: s * 0.14, ink: false });
      add(shell, B(0.05, 0.1, 0.2), L.red, s * 0.955, 0.92, -2.32, { ink: false });
      add(shell, B(0.2, 0.012, 0.5), black, s * 0.4, 0.97, 1.5, { ry: 0, ink: false });
      add(shell, B(0.03, 0.02, 0.3), black, s * 0.22, 1.0, 1.0, { ink: false });
    }
    add(shell, B(0.9, 0.2, 0.05), black, 0, 0.4, 2.52, { ink: 0.015 });
    add(shell, merge([0, 1, 2].map(i => { const g = B(0.84, 0.018, 0.02); g.translate(0, 0.34 + i * 0.06, 2.545); return g; })), trim, 0, 0, 0, { ink: false });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.3, 2.545, { ink: 0.012 });
    add(shell, B(1.5, 0.1, 0.05), L.red, 0, 0.94, -2.5, { ink: 0.015 });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.64, -2.54, { ink: 0.012 });
    add(shell, RND(slab([[2.24, 0.2], [2.5, 0.22], [2.5, 0.25], [2.24, 0.24]], -0.9, 0.9, 0)), black, 0, 0, 0, { ink: 0.015 });
    add(shell, slab([[-2.2, 1.1], [-2.52, 1.12], [-2.54, 1.17], [-2.3, 1.15]], -0.88, 0.88, 0), black, 0, 0, 0, { ink: 0.012 });
    add(shell, slab([[2.2, 0.9], [1.6, 0.965], [0.75, 1.005], [0.75, 0.99], [1.6, 0.95], [2.2, 0.885]], -0.12, 0.12, 0), black, 0, 0, 0, { ink: 0.01 });
    add(shell, slab([[0.1, 1.44], [-1.2, 1.46], [-1.2, 1.455], [0.1, 1.438]], -0.12, 0.12, 0), black, 0, 0, 0, { ink: 0.01 });
    const pipe = tube(0.055, 0.14, 12); pipe.rotateX(Math.PI / 2);
    for (const x of [-0.6, 0.6]) add(shell, pipe, trim, x, 0.28, -2.55, { ink: 0.012 });
    const wh = [];
    for (const [x, z] of [[0.86, ZF], [-0.86, ZF], [0.86, ZR], [-0.86, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.3, '#1B1B1E', 'y5', '#C8102E'));
    VIS.banafsaji = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.6, 5.9], back: 8.4, up: 3.2, orbit: 10.8, mini: '#5A2B86',
      rear: [[0.86, -RIDE + 0.02, ZR], [-0.86, -RIDE + 0.02, ZR]], pipes: [[0.6, 0.28 - RIDE, -2.62], [-0.6, 0.28 - RIDE, -2.62]],
      aura: ['#FFFFFF', '#EE5F82', '#8E3A9E', '#9A2140'], storm: true };
    return car;
  }

  function buildBurtuqali() {
    const { car, body, shell } = carBase('burtuqali'), L = lampMats();
    const paint = paintM('#F26B16'), glass = glassM('#1A2530'), black = mat('#141518'),
      plate = mat('#FFFFFF'), trim = mat('#3B3E44'), dark = mat('#101113');
    const ZF = 1.33, ZR = -1.3, WR = 0.34, AR = 0.375, HW = 0.97, TP = [0.78, 1.18, 0.2], RIDE = C.CARS.burtuqali.ride;
    const RND = g => rounded(g, HW, 2.0, 0.3, -2.0, 0.24);
    add(shell, RND(slab([[-2.2, 0.34], [-2.14, 0.22], [-1.9, 0.19], arch(ZR, WR, AR, 0.19), arch(ZF, WR, AR, 0.19), [1.9, 0.19], [2.12, 0.21],
      [2.2, 0.3], [2.22, 0.42], [2.12, 0.54], [1.8, 0.6], [1.2, 0.68], [0.6, 0.78], [0.1, 0.84], [-0.7, 0.9], [-1.4, 0.96],
      [-1.9, 0.98], [-2.1, 0.94], [-2.2, 0.78], [-2.22, 0.55]], -HW, HW, 0.07)), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.012, AR + 0.004, 0.19), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    for (const s of [1, -1]) {
      add(shell, slab(flare(ZR, WR, AR + 0.03, 0.19, 0.6, 0.78, 0.22), ...X(s, 0.92, 1.0), 0.03), paint, 0, 0, 0, { ink: 0.02 });
      add(shell, slab(flare(ZF, WR, AR + 0.03, 0.19, 0.5, 0.64, 0.18), ...X(s, 0.92, 0.99), 0.02), paint, 0, 0, 0, { ink: 0.02 });
    }
    add(shell, slab([[0.82, 0.74], [0.3, 1.1], [-0.1, 1.2], [-0.6, 1.22], [-1.1, 1.1], [-1.6, 0.98], [-1.6, 0.8]], -0.74, 0.74, 0.06, TP), glass, 0, 0, 0);
    add(shell, slab([[0.3, 1.08], [-0.1, 1.2], [-0.6, 1.23], [-1.1, 1.11]], -0.75, 0.75, 0, TP), paint, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[0.84, 0.74], [0.28, 1.1], [0.18, 1.1], [0.7, 0.74]], ...X(s, 0.6, 0.74), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-1.62, 0.98], [-1.1, 1.1], [-0.98, 1.1], [-1.1, 0.94]], ...X(s, 0.62, 0.74), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      add(shell, B(0.02, 0.5, 0.012), dark, s * (HW + 0.001), 0.52, 0.45, { ink: false });
      add(shell, B(0.025, 0.3, 0.7), black, s * (HW - 0.01), 0.55, -0.55, { ink: 0.012 });
      add(shell, B(0.18, 0.08, 0.14), black, s * 0.92, 0.9, 0.6, { ink: 0.012 });
      add(shell, slab([[-0.9, 0.17], [0.9, 0.17], [0.9, 0.24], [-0.9, 0.24]], ...X(s, 0.92, 0.98), 0.012), black, 0, 0, 0, { ink: 0.015 });
      add(shell, B(0.42, 0.06, 0.05), L.w, s * 0.62, 0.52, 2.06, { ry: s * 0.4, rz: -s * 0.12, ink: 0.015 });
      add(shell, B(0.3, 0.14, 0.05), black, s * 0.72, 0.3, 2.12, { ry: s * 0.2, ink: 0.015 });
      add(shell, B(0.34, 0.07, 0.05), L.red, s * 0.55, 0.78, -2.15, { ry: -s * 0.2, ink: 0.015 });
      add(shell, B(0.03, 0.04, 0.3), black, s * 0.88, 0.94, -1.5, { ink: false });
    }
    add(shell, B(0.5, 0.1, 0.05), black, 0, 0.3, 2.2, { ink: 0.015 });
    add(shell, B(0.5, 0.12, 0.02), plate, 0, 0.4, 2.24, { ink: 0.012 });
    add(shell, RND(slab([[1.95, 0.17], [2.22, 0.19], [2.22, 0.215], [1.95, 0.205]], -0.84, 0.84, 0)), black, 0, 0, 0, { ink: 0.015 });
    add(shell, RND(slab([[-2.24, 0.17], [-1.9, 0.17], [-1.9, 0.3], [-2.24, 0.34]], -0.8, 0.8, 0)), black, 0, 0, 0, { ink: 0.015 });
    for (const s of [1, -1]) add(shell, B(0.03, 0.34, 0.3), black, s * 0.62, 1.0, -2.0, { ink: 0.012 });
    add(shell, slab([[-1.82, 1.18], [-2.18, 1.2], [-2.2, 1.24], [-1.9, 1.24]], -0.8, 0.8, 0), black, 0, 0, 0, { ink: 0.012 });
    add(shell, B(0.5, 0.12, 0.02), plate, 0, 0.56, -2.22, { ink: 0.012 });
    const pipe = tube(0.06, 0.14, 12); pipe.rotateX(Math.PI / 2);
    for (const x of [-0.14, 0.14]) add(shell, pipe, trim, x, 0.5, -2.24, { ink: 0.012 });
    const wh = [];
    for (const [x, z] of [[0.82, ZF], [-0.82, ZF], [0.84, ZR], [-0.84, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.28, '#2A2B2E', 'y5', '#F2C500'));
    VIS.burtuqali = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.4, 5.0], back: 7.2, up: 2.7, orbit: 9.3, mini: '#F26B16',
      rear: [[0.84, -RIDE + 0.02, ZR], [-0.84, -RIDE + 0.02, ZR]], pipes: [[0.14, 0.5 - RIDE, -2.31], [-0.14, 0.5 - RIDE, -2.31]],
      aura: ['#FFE9C2', '#FFB052', '#F26B16', '#A63A0C'] };
    return car;
  }

  VIS.tyre = mat('#1B1B1D', { specular: 0x1a1a1a, shininess: 12 }); VIS.barrel = mat('#2B2D31'); VIS.disc = mat('#6A6E75', { specular: 0xcccccc, shininess: 80 });
// The GR Yaris «تمن» (v8, 26 Nov 2026): his own 8th car, a SHORT compact hatch (3.95 m, his ask: never long like a building), black, white OZ rally wheels, red calipers, roof wing, blank plates.
  function buildTamn() {
    const { car, body, shell } = carBase('tamn'), L = lampMats();
    const paint = paintM('#17191D'), glass = glassM('#1A2530'), black = mat('#0F1012'),
      plate = mat('#FFFFFF'), trim = mat('#3B3E44'), dark = mat('#101113');
    const ZF = 1.27, ZR = -1.27, WR = 0.33, AR = 0.37, HW = 0.9, TP = [0.95, 1.44, 0.2], RIDE = C.CARS.tamn.ride;
    const RND = g => rounded(g, HW, 1.65, 0.22, -1.6, 0.2);
    add(shell, RND(slab([[-1.97, 0.36], [-1.93, 0.22], [-1.6, 0.2], arch(ZR, WR, AR, 0.2), arch(ZF, WR, AR, 0.2), [1.6, 0.2], [1.85, 0.22],
      [1.96, 0.3], [1.99, 0.45], [1.95, 0.58], [1.8, 0.66], [1.35, 0.78], [0.75, 0.9], [0.4, 0.95], [-0.5, 0.98], [-1.5, 1.0],
      [-1.9, 1.04], [-1.97, 0.95], [-1.98, 0.62]], -HW, HW, 0.07)), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.012, AR + 0.004, 0.2), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    for (const s of [1, -1]) {                             // the wide hips over the wheels
      add(shell, slab(flare(ZR, WR, AR + 0.03, 0.2, 0.6, 0.72, 0.2), ...X(s, 0.84, 0.93), 0.03), paint, 0, 0, 0, { ink: 0.02 });
      add(shell, slab(flare(ZF, WR, AR + 0.03, 0.2, 0.5, 0.62, 0.18), ...X(s, 0.84, 0.92), 0.02), paint, 0, 0, 0, { ink: 0.02 });
    }
    // the short tall cabin: steep glass, the flat roof, the hatch dropping to the tail
    add(shell, slab([[0.75, 0.9], [0.05, 1.42], [-0.4, 1.46], [-1.0, 1.45], [-1.5, 1.2], [-1.6, 0.98], [-1.6, 0.9]], -0.74, 0.74, 0.05, TP), glass, 0, 0, 0);
    add(shell, slab([[0.0, 1.38], [-0.4, 1.462], [-1.0, 1.452], [-1.5, 1.2]], -0.75, 0.75, 0, TP), paint, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[0.77, 0.9], [0.0, 1.43], [-0.1, 1.43], [0.65, 0.9]], ...X(s, 0.64, 0.75), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-1.0, 0.98], [-0.98, 1.455], [-1.12, 1.455], [-1.16, 0.98]], ...X(s, 0.66, 0.75), 0, TP), black, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-1.6, 0.98], [-1.5, 1.2], [-1.3, 1.34], [-1.35, 1.1], [-1.5, 0.98]], ...X(s, 0.65, 0.75), 0, TP), paint, 0, 0, 0, { ink: 0.015 });
      for (const z of [0.45, -0.85]) add(shell, B(0.012, 0.52, 0.014), dark, s * (HW + 0.001), 0.58, z, { ink: false });   // the door shuts
      add(shell, B(0.17, 0.1, 0.15), black, s * 0.97, 1.0, 0.62);                          // mirrors
      add(shell, B(0.1, 0.04, 0.06), black, s * 0.9, 0.97, 0.62, { ink: false });
      add(shell, slab([[-0.7, 0.15], [0.7, 0.15], [0.7, 0.22], [-0.7, 0.22]], ...X(s, 0.84, 0.91), 0.012), black, 0, 0, 0, { ink: 0.015 });   // side skirts
      add(shell, B(0.28, 0.2, 0.05), black, s * 0.6, 0.32, 1.93, { ry: s * 0.3, ink: 0.015 });   // corner intakes
      add(shell, B(0.34, 0.09, 0.05), L.w, s * 0.62, 0.66, 1.9, { ry: s * 0.42, ink: 0.015 });   // round-ish eyes
      add(shell, B(0.3, 0.02, 0.03), L.w, s * 0.62, 0.6, 1.92, { ry: s * 0.42, ink: false });
      add(shell, B(0.3, 0.09, 0.05), L.red, s * 0.66, 0.92, -1.96, { ry: -s * 0.25, ink: 0.015 });   // tail lamps
      add(shell, B(0.05, 0.1, 0.14), L.red, s * 0.88, 0.92, -1.86, { ink: false });
    }
    add(shell, B(0.74, 0.2, 0.05), black, 0, 0.34, 1.99, { ink: 0.015 });                   // the big mouth
    add(shell, merge([0, 1, 2].map(i => { const g = B(0.66, 0.018, 0.02); g.translate(0, 0.28 + i * 0.055, 2.02); return g; })), trim, 0, 0, 0, { ink: false });
    add(shell, B(0.5, 0.12, 0.02), plate, 0, 0.5, 2.0, { ink: 0.012 });                      // plates: blank, plate white
    add(shell, B(0.4, 0.03, 0.5), black, 0.0, 0.95, 1.2, { ink: 0.012 });                    // the bonnet vent / scoop
    add(shell, RND(slab([[1.8, 0.15], [1.99, 0.17], [1.99, 0.2], [1.8, 0.19]], -0.8, 0.8, 0)), black, 0, 0, 0, { ink: 0.015 });   // splitter
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.58, -1.98, { ink: 0.012 });
    add(shell, B(1.46, 0.06, 0.26), black, 0, 1.28, -1.7, { ink: 0.015 });                   // the roof wing over the tailgate
    for (const s of [1, -1]) add(shell, B(0.05, 0.14, 0.2), black, s * 0.7, 1.22, -1.6, { ink: false });
    const pipe = tube(0.05, 0.13, 12); pipe.rotateX(Math.PI / 2);
    for (const x of [-0.45, 0.45]) add(shell, pipe, trim, x, 0.27, -2.0, { ink: 0.012 });
    const wh = [];
    for (const [x, z] of [[0.77, ZF], [-0.77, ZF], [0.77, ZR], [-0.77, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.24, '#F2F2EE', 6, '#C8102E'));
    VIS.tamn = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.1, 4.3], back: 6.2, up: 2.6, orbit: 8.2, mini: '#1B1D21',
      rear: [[0.77, -RIDE + 0.02, ZR], [-0.77, -RIDE + 0.02, ZR]], pipes: [[0.45, 0.27 - RIDE, -2.05], [-0.45, 0.27 - RIDE, -2.05]],
      aura: ['#FFFFFF', '#E8E8E4', '#C8102E', '#5A0A14'] };
    return car;
  }

  const BUILD = { habtain: buildHabtain, zarqa: buildZarqa, habba: buildHabba, jeep: buildJeep, sawda: buildSawda, banafsaji: buildBanafsaji, burtuqali: buildBurtuqali, tamn: buildTamn };
  const made = {};
  function build(id) {                                      // a car is drawn the first time it is asked for
    if (made[id]) return made[id];
    const car = BUILD[id](), v = VIS[id];
    bake(v.body.children[0]);
    car.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    return (made[id] = car);
  }
  return { VIS: VIS, build: build, ids: Object.keys(BUILD), ride: id => C.CARS[id].ride, mat: mat, gloss: gloss, merge: merge, tube: tube };
};
</script>
