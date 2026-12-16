<script>
/* «أول مرة أروح الحلبة» · the seven cars (version 3, 11 Nov 2026). MADE BY lift_cars.py from the dune game's car builders:
   do not edit by hand, run lift_cars.py again. Every body is drawn from the car's side profile (metres, ground at y 0, nose at
   +z): glossy paint that takes a little of the sky, glass and chrome that mirror it, wheels that turn and steer.
   window.TrackCars(THREE, env, door96) gives { VIS, build(id), ids }. */
window.TrackCars = function (THREE, env, DOOR_96) {
  'use strict';
  /* STICKERS (9 Dec 2026, his ask: the real stickers on every car in every game). «الزرقا» carries the roshan 96 on her doors; the picture sits
     inside the kit, so a game that passes no door picture still gets it. «تمن» carries her real livery (see buildTamn). */
  DOOR_96 = DOOR_96 || 'data:image/webp;base64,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hOxWPbAhugKyoegAWx3c1YS3H3htixL4KQJdYtMMHq562mu00zpFUAbwUdt+xkWTUh1gAIPHreehxaE3G2OpVbb9TifUQ7BUYil/2vlXmjzKUbmhDaarxQG72j3/orJB8AVr+wfUR9XhrQTX7lYRIAybUPq9m1i7ajTSKJRXxZ998u1fD8kv79/4eRG6X4d3p7YHYGgkpu63820uQ1iwni2NUjNPnpehJedeUgziWInSQbNRXiExfWMZkFQ3fOA+JTP2SX44evVHJAQ5q101+Bupf2V1vBPPFkSvuOsb+soDOc7bsc7DtzSllpvFJSgyh6tONxyCbOxJIp7WqmhbodkP17kAhN7ghppC92GyDWeaDLgLdY6vgjyeT5XHg78C/uOXft4CzckKecveglN+5vvCKZ7l32AItFG2qu31+On3Mqaqmu4tg6RLZUHVTTCZj2cGfnAhjbUnivMKLDui4knCMFxCXLyZQM58ZdpcApHP6vCgOkjgStGo5/qzI9Dxznb2Xg6ShrFbURNxxc749JXUTYqyL5rGlN+tIw2cY/xx9OO7TMbZkCBgXYncwNV3Y8lM7N9efCibfiRnHkv7laldDp0beWtZwZ78zP8+ohza17LW1BVuf3eGniJz/fCgbseIu91hfs9q7DSYYdOotdvNGojvgPHiCACMNfgkr73P3nx6ys4hy+z8v0u3a88l25p7couYCsDJg5mocqTv6RwBLyi+gznR52cjEy5N6sofqpEy5FJg1xMIliMZtIMYqUlsTV58/WpqctJXmnJgd2pSlxVNNodijTJdlIV8l4KWENn11fwHVybjSYpbqgB4UQSQ492xIBTDly45JBlJOIvSUfMszewuU/odbKuqtkr6RpPo7VX1AzceoDBO0p/+2IlE2ApkshCEmwtfHfWItw84HqK01bPmlkUOZqqsNYyl2NUyuAahFj1NWQkH3qsRPd5eO6QSS3EMKBPqQ26Vchga2AoON4vkS6tD77N1o3My3Jqf8pwIW2SwJwZwC6B5LO9t/dflU7IZR7A4642d5VBhPap1xzFSzXuDOif4jINHmGT0WJWnWAOOGztKDv7uClsIstFkgzZxrMcWgURSzrwA7uZXjDlp0yCu/6HBF//VGAChIcvv/D15SGUuaktTY6xSTqTMRC5nZbX0rMSB65cnM53FqrvB2CQSX9KenEFkT+RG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';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const WORLD = { env: env }, VIS = {};
  const C = { CARS: { habtain: { ride: 0.62 }, zarqa: { ride: 0.42 }, habba: { ride: 0.66 }, jeep: { ride: 0.76 }, sawda: { ride: 0.36 }, banafsaji: { ride: 0.4 }, burtuqali: { ride: 0.34 }, tamn: { ride: 0.36 },
    saab: { ride: 0.42 }, ruf_y: { ride: 0.34 }, ruf_r: { ride: 0.34 }, suburban: { ride: 0.6 }, a70: { ride: 0.36 } } };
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
    const parts = [], mesh = style === 'mesh', n = y5 ? 5 : mesh ? 14 : style;
    for (let i = 0; i < n; i++) for (const da of y5 ? [-0.13, 0.13] : [0]) {
      const g = B(0.035, rim * 0.94, rim * (y5 ? 0.14 : mesh ? 0.07 : 0.26)); g.translate(0, rim * 0.47, 0); if (mesh) g.rotateY(0.5); g.rotateX((i / n) * Math.PI * 2 + da);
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

  /* the G87 M2 body. «الزرقا» (his car, #96: ice blue, black carbon bonnet with NO vent, the roshan 96 on the doors) is the default;
     «صعب رقم ٣» (Saab #3, 16 Dec 2026) is the same body: flame yellow, the VENTED carbon bonnet (two banks of louvres, the vent is
     Saab's, never Al-Zarqa's), black wheels, the black #3 plate with a white 3 on each door, no stripes. */
  function buildZarqa(o) {
    o = o || {};
    const ID = o.id || 'zarqa', PAINT = o.paint || 0x4E78B4;
    const { car, body, shell } = carBase(ID), DS = THREE.DoubleSide;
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
    const M = { paint: gloss(PAINT, 0x8fa6c0, 90, 0.11, false, { side: DS }), carbon: gloss(0x16171A, 0x596069, 90, 0.1, false, { side: DS }), glass: gloss(0x0b1219, 0xaab4be, 230, 0.34, true, { side: DS }),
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
    if (o.vents) for (const s of [1, -1]) {                   // Saab's two banks of bonnet louvres: a dark well with six carbon blades across it
      put('dark', patch(0, s * 0.17, s * 0.52, 1.12, 1.62, 0.006));
      for (let k = 0; k < 6; k++) { const z = 1.15 + k * 0.08; put('carbon', patch(0, s * 0.19, s * 0.5, z, z + 0.026, 0.014)); }
    }
    for (const k in bucket) shell.add(new THREE.Mesh(merge(bucket[k]), M[k]));
    const plain = [slab4([[-2.33, 0.34], [-2.25, 0.22], [-2.02, 0.2], arch(ZR, WR, AR, 0.2), arch(ZF, WR, AR, 0.2), [1.98, 0.2], [2.2, 0.24], [2.28, 0.36], [2.3, 0.56], [2.25, 0.69], [2.1, 0.765], [0.66, 0.9], [-1.3, 0.965],
      [-2.15, 1.005], [-2.25, 0.96], [-2.34, 0.6]], -HW, HW, { bev: 0.05, seg: 1, steps: 6 }), slab4([[0.72, 0.86], [-0.08, 1.335], [-0.42, 1.392], [-0.82, 1.385], [-1.16, 1.29], [-1.7, 0.975], [-1.7, 0.86]], -0.76, 0.76, { bev: 0.07, bs: 0.05, seg: 1, steps: 2, taper: TP })];
    plain.forEach((g, i) => shape(g, i ? defCab : defBody));
    if (o.door) {                                             // Saab's door plate: black, a white 3 (drawn here, no picture file needed)
      if (typeof document !== 'undefined') {
        const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
        const draw = () => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#111214'; g.beginPath(); if (g.roundRect) g.roundRect(30, 38, 196, 180, 26); else g.rect(30, 38, 196, 180); g.fill();
          g.strokeStyle = '#F4F4F0'; g.lineWidth = 7; g.beginPath(); if (g.roundRect) g.roundRect(42, 50, 172, 156, 18); else g.rect(42, 50, 172, 156); g.stroke();
          g.fillStyle = '#F4F4F0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px "Saira Condensed", "Arial Narrow", Arial, sans-serif'; g.fillText(o.door, 128, 136); tex.needsUpdate = true; };
        const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; draw(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw).catch(() => {});
        const dm = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, side: DS });
        for (const s of [1, -1]) shell.add(new THREE.Mesh(patch(2, -0.12 + s * 0.21, -0.12 - s * 0.21, 0.37, 0.75, 0.006, s), dm));
      }
    } else if (DOOR_96) {
      const tex = new THREE.TextureLoader().load(DOOR_96); tex.anisotropy = 8;
      const dm = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, side: DS });
      for (const s of [1, -1]) shell.add(new THREE.Mesh(patch(2, -0.12 + s * 0.25, -0.12 - s * 0.25, 0.346, 0.774, 0.006, s), dm));
    }
    const wh = [];
    for (const [x, z] of [[0.8, ZF], [-0.8, ZF], [0.8, ZR], [-0.8, ZR]]) wh.push(wheel(car, x, WR - 0.42, z, WR, 0.27, o.rim || '#F4F4F2', 'y5', '#C8102E'));
    VIS[ID] = { plain, red: M.Lr, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.4, 5.0], back: 7.2, up: 2.85, orbit: 9.5, mini: o.mini || '#4E78B4',
      rear: [[0.8, -0.4, ZR], [-0.8, -0.4, ZR]], pipes: PIPES.map(v => [v[0], v[1] - 0.42, v[2] - 0.09]),
      aura: o.aura || ['#EAF6FF', '#BFE0F7', '#A9CDEB', '#73B2D5'], ice: !o.id };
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
    add(shell, RND(slab([[1.8, 0.15], [1.99, 0.17], [1.99, 0.2], [1.8, 0.19]], -0.8, 0.8, 0)), black, 0, 0, 0, { ink: 0.015 });   // splitter
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.58, -1.98, { ink: 0.012 });
    add(shell, B(1.46, 0.06, 0.26), black, 0, 1.28, -1.7, { ink: 0.015 });                   // the roof wing over the tailgate
    for (const s of [1, -1]) add(shell, B(0.05, 0.14, 0.2), black, s * 0.7, 1.22, -1.6, { ink: false });
    const pipe = tube(0.05, 0.13, 12); pipe.rotateX(Math.PI / 2);
    for (const x of [-0.45, 0.45]) add(shell, pipe, trim, x, 0.27, -2.0, { ink: 0.012 });
    /* her real stickers, drawn from his photos of 26-27 Nov 2026: the bonnet stripe (green with the 96 and the palm, the white shemagh,
       the red Sadu), the «تمن 1/8» plate on each door, the red Sadu teeth under the rear plate and the small arch badge beside it.
       They hang on the body group (not the shell), so the kit's merge step leaves their pictures alone. */
    if (typeof document !== 'undefined') {
      const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      const dm = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return [t, new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })]; };
      const palm = (g, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = g.fillStyle = '#F4F4F0'; g.lineCap = 'round'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(0, 6); g.lineTo(0, -22); g.stroke(); g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(i * 9, -44, i * 15, -24 + Math.abs(i) * 3); g.stroke(); }
        g.lineWidth = 4.5; for (const s of [1, -1]) { g.beginPath(); g.moveTo(-s * 44, 2); g.quadraticCurveTo(0, 34, s * 46, -6); g.stroke(); g.beginPath(); g.moveTo(-s * 38, -3); g.lineTo(-s * 48, 8); g.stroke(); } g.restore(); };
      const stripe = cv(384, 512), plate = cv(256, 176), teeth = cv(256, 32), badge = cv(64, 64);
      const [sT, sM] = dm(stripe), [pT, pM] = dm(plate), [tT, tM] = dm(teeth), [bT, bM] = dm(badge);
      const paintAll = () => {
        let g = stripe.getContext('2d'); const W = 384, H = 512, a = 128;
        g.fillStyle = '#1F9A4C'; g.fillRect(0, 0, a, H); g.fillStyle = '#F4F4F0'; g.fillRect(8, 0, 3, H); g.fillRect(a - 12, 0, 3, H);
        palm(g, a / 2, 70, 0.8); palm(g, a / 2, 372, 1); g.font = '800 54px "Saira Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#F4F4F0'; g.fillText('96', a / 2, 205);
        g.fillStyle = '#E9EAEE'; g.fillRect(a, 0, a, H); g.strokeStyle = '#6F7690'; g.lineWidth = 2.2;                      // the shemagh: a white field with a small grey-blue lattice
        for (let y = -8; y < H + 16; y += 16) for (let x = a + 8; x < 2 * a; x += 16) { g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 7, y); g.lineTo(x, y + 7); g.lineTo(x - 7, y); g.closePath(); g.stroke(); g.fillStyle = '#6F7690'; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
        g.fillStyle = '#6F7690'; g.fillRect(a, 0, 3, H); g.fillRect(2 * a - 3, 0, 3, H);
        g.fillStyle = '#1A1012'; g.fillRect(2 * a, 0, a, H);                                                                   // the Sadu: red teeth down both edges, diamonds down the middle
        for (const [x0, dir] of [[2 * a + 4, 1], [3 * a - 4, -1]]) { g.fillStyle = '#C8202C'; g.fillRect(dir > 0 ? x0 : x0 - 30, 0, 30, H); g.fillStyle = '#F4F4F0'; for (let y = 0; y < H; y += 16) { g.beginPath(); g.moveTo(x0 + dir * 8, y); g.lineTo(x0 + dir * 26, y + 8); g.lineTo(x0 + dir * 8, y + 16); g.closePath(); g.fill(); } }
        for (let y = 26; y < H; y += 52) { const cx = 2.5 * a; for (const [r, c] of [[24, '#F4F4F0'], [18, '#C8202C'], [11, '#F4F4F0'], [5, '#1A1012']]) { g.fillStyle = c; g.beginPath(); g.moveTo(cx, y - r); g.lineTo(cx + r, y); g.lineTo(cx, y + r); g.lineTo(cx - r, y); g.closePath(); g.fill(); }
          g.fillStyle = '#C8202C'; for (const s of [1, -1]) { g.beginPath(); g.moveTo(cx + s * 30, y + 26 - 9); g.lineTo(cx + s * 21, y + 26); g.lineTo(cx + s * 30, y + 26 + 9); g.closePath(); g.fill(); } }
        sT.needsUpdate = true;
        g = plate.getContext('2d'); g.fillStyle = '#EFE6CF'; g.fillRect(0, 0, 256, 176); g.strokeStyle = '#1A1012'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 170);                 // the door plate: «تمن» in the red block, 1/8 beside it
        g.fillStyle = '#B5121B'; g.fillRect(12, 12, 96, 152); g.fillStyle = '#F4F4F0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 50px "Lalezar", "Tajawal", sans-serif'; g.fillText('تمن', 60, 92);
        g.fillStyle = '#1A1012'; g.font = '800 92px "Saira Condensed", "Arial Narrow", sans-serif'; g.fillText('1/8', 180, 96); pT.needsUpdate = true;
        g = teeth.getContext('2d'); g.fillStyle = '#17191D'; g.fillRect(0, 0, 256, 32); g.fillStyle = '#C8202C'; g.fillRect(0, 16, 256, 16); for (let x = 0; x < 256; x += 20) { g.beginPath(); g.moveTo(x, 17); g.lineTo(x + 10, 1); g.lineTo(x + 20, 17); g.closePath(); g.fill(); } tT.needsUpdate = true;
        g = badge.getContext('2d'); g.fillStyle = '#17191D'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#C8202C'; g.beginPath(); g.moveTo(12, 60); g.lineTo(12, 30); g.arc(32, 30, 20, Math.PI, 0); g.lineTo(52, 60); g.closePath(); g.fill();
        g.fillStyle = '#F4F4F0'; g.beginPath(); g.arc(32, 26, 7, 0, 7); g.fill(); g.fillStyle = '#17191D'; g.beginPath(); g.moveTo(10, 62); g.quadraticCurveTo(32, 34, 54, 62); g.closePath(); g.fill(); bT.needsUpdate = true;
      };
      paintAll(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(paintAll).catch(() => {});   // the lettering is drawn again once the page's own fonts are in
      const dec = new THREE.Group(); dec.position.y = -RIDE; body.add(dec);
      { const prof = [[0.8, 0.892], [1.35, 0.78], [1.8, 0.66]], yAt = z => { for (let i = 1; i < prof.length; i++) if (z <= prof[i][0]) { const p = prof[i - 1], q = prof[i]; return p[1] + (q[1] - p[1]) * (z - p[0]) / (q[0] - p[0]); } return prof[prof.length - 1][1]; };
        const P = [], U = [], I = [], N = 10, z0 = 0.8, z1 = 1.8, hw = 0.4;
        for (let i = 0; i <= N; i++) { const z = z0 + (z1 - z0) * i / N, y = yAt(z) + 0.024; P.push(-hw, y, z, hw, y, z); U.push(0, 1 - i / N, 1, 1 - i / N); if (i < N) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); dec.add(new THREE.Mesh(g, sM)); }
      for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.275), pM); m.position.set(s * (HW + 0.016), 0.62, -0.2); m.rotation.y = s * Math.PI / 2; dec.add(m); }
      { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.06), tM); m.position.set(0, 0.485, -1.995); m.rotation.y = Math.PI; dec.add(m);
        const b = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), bM); b.position.set(0.36, 0.58, -1.995); b.rotation.y = Math.PI; dec.add(b); }
    }
    const wh = [];
    for (const [x, z] of [[0.77, ZF], [-0.77, ZF], [0.77, ZR], [-0.77, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.24, '#F2F2EE', 6, '#C8102E'));
    VIS.tamn = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.1, 4.3], back: 6.2, up: 2.6, orbit: 8.2, mini: '#1B1D21',
      rear: [[0.77, -RIDE + 0.02, ZR], [-0.77, -RIDE + 0.02, ZR]], pipes: [[0.45, 0.27 - RIDE, -2.05], [-0.45, 0.27 - RIDE, -2.05]],
      aura: ['#FFFFFF', '#E8E8E4', '#C8102E', '#5A0A14'] };
    return car;
  }

  /* ---- 16 Dec 2026: the five cars of the billiards that had no body of their own (before: kit bodies repainted) ---- */
  // RUF (the two in the billiards, yellow and red): a 911-shape rear-engined coupe, round lamps on raised front wings, wide hips,
  // the side intakes before the rear wheels. The yellow one is smooth with no wing (the Yellowbird look), the red one has the ducktail.
  function buildRuf(id, hex, mini, duck) {
    const { car, body, shell } = carBase(id), L = lampMats();
    const paint = paintM(hex), glass = glassM('#1A2530'), black = mat('#141518'), chrome = chromeMat(),
      plate = mat('#FFFFFF'), trim = mat('#3B3E44'), dark = mat('#101113');
    const ZF = 1.25, ZR = -1.02, WR = 0.32, AR = 0.36, HW = 0.84, TP = [0.84, 1.27, 0.22], RIDE = C.CARS[id].ride;
    const RND = g => rounded(g, HW, 1.75, 0.3, -1.95, 0.16);
    add(shell, RND(slab([[-2.18, 0.36], [-2.12, 0.2], [-1.55, 0.18], arch(ZR, WR, AR, 0.18), arch(ZF, WR, AR, 0.18), [1.72, 0.18], [1.96, 0.21],
      [2.05, 0.3], [2.07, 0.42], [2.02, 0.52], [1.8, 0.58], [1.3, 0.66], [0.75, 0.78], [0.3, 0.82], [-0.6, 0.85], [-1.45, 0.85],
      [-1.85, 0.8], [-2.08, 0.7], [-2.18, 0.56]], -HW, HW, 0.07)), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.012, AR + 0.004, 0.18), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    for (const s of [1, -1]) {
      // the raised front wings that carry the lamps, and the wide rear hips
      add(shell, RND(slab([[1.97, 0.36], [2.0, 0.54], [1.9, 0.64], [1.55, 0.69], [1.0, 0.77], [0.7, 0.8], [0.7, 0.36]], ...X(s, 0.48, HW + 0.02), 0.04)), paint, 0, 0, 0);
      add(shell, slab(flare(ZR, WR, AR + 0.03, 0.18, 0.66, 0.76, 0.24), ...X(s, 0.8, 0.95), 0.04), paint, 0, 0, 0);
      add(shell, slab(flare(ZF, WR, AR + 0.03, 0.18, 0.48, 0.6, 0.16), ...X(s, 0.8, 0.9), 0.02), paint, 0, 0, 0);
      const lamp = tube(0.1, 0.08, 20); lamp.rotateX(Math.PI / 2 - 0.55);
      add(shell, lamp, chrome, s * 0.64, 0.62, 1.84); const lens = tube(0.085, 0.02, 20); lens.rotateX(Math.PI / 2 - 0.55); add(shell, lens, L.w, s * 0.64, 0.645, 1.875);
      add(shell, slab([[0.74, 0.82], [0.12, 1.25], [0.02, 1.25], [0.62, 0.82]], ...X(s, 0.62, 0.74), 0, TP), paint, 0, 0, 0);                 // A pillar
      add(shell, slab([[-0.55, 0.85], [-0.52, 1.27], [-0.66, 1.27], [-0.7, 0.85]], ...X(s, 0.62, 0.74), 0, TP), paint, 0, 0, 0);            // B pillar
      add(shell, slab([[-1.82, 0.82], [-1.15, 1.13], [-1.0, 1.22], [-1.05, 1.0], [-1.25, 0.85]], ...X(s, 0.62, 0.74), 0, TP), paint, 0, 0, 0); // the fat rear quarter
      for (const z of [0.6, -0.5]) add(shell, B(0.012, 0.5, 0.014), dark, s * (HW + 0.001), 0.52, z, { ink: false });
      add(shell, B(0.03, 0.13, 0.36), black, s * (HW + 0.0), 0.48, -0.42, { ink: false });                                                 // the intake before the rear wheel
      add(shell, B(0.16, 0.09, 0.13), paint, s * 0.88, 0.88, 0.6); add(shell, B(0.1, 0.04, 0.06), black, s * 0.78, 0.86, 0.6, { ink: false });
      add(shell, slab([[-0.75, 0.15], [0.85, 0.15], [0.85, 0.21], [-0.75, 0.21]], ...X(s, 0.8, 0.88), 0.012), black, 0, 0, 0);
      add(shell, B(0.22, 0.1, 0.05), black, s * 0.5, 0.3, 2.04, { ry: s * 0.25 });                                                          // the bumper's corner intakes
      add(shell, B(0.12, 0.05, 0.03), mat('#F2A23A', { emissive: '#B86410', emissiveIntensity: 0.3 }), s * 0.6, 0.42, 2.04, { ry: s * 0.25 });
      add(shell, B(0.2, 0.08, 0.04), L.red, s * 0.56, 0.66, -2.15, { ry: -s * 0.15 });
    }
    add(shell, slab([[0.75, 0.78], [0.1, 1.22], [-0.25, 1.27], [-0.75, 1.255], [-1.2, 1.1], [-1.82, 0.84], [-1.82, 0.78]], -0.72, 0.72, 0.05, TP), glass, 0, 0, 0);
    add(shell, slab([[0.15, 1.19], [0.1, 1.226], [-0.25, 1.276], [-0.75, 1.262], [-1.12, 1.13]], -0.73, 0.73, 0, TP), paint, 0, 0, 0);
    add(shell, B(1.0, 0.07, 0.05), L.red, 0, 0.66, -2.17); add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.5, -2.18);                       // the red band across the tail, the plate
    add(shell, B(0.62, 0.12, 0.05), black, 0, 0.3, 2.05); add(shell, B(0.5, 0.12, 0.02), plate, 0, 0.42, 2.07);
    add(shell, merge([0, 1, 2, 3, 4].map(i => { const g = B(0.5, 0.012, 0.04); g.translate(0, 0.82 - i * 0.03, -1.95 - i * 0.04); return g; })), black, 0, 0, 0);  // the engine-lid grille
    if (duck) add(shell, slab([[-1.78, 0.81], [-2.2, 0.8], [-2.25, 0.9], [-2.0, 0.88], [-1.85, 0.84]], -0.72, 0.72, 0.015), paint, 0, 0, 0);
    add(shell, RND(slab([[-2.2, 0.16], [-1.85, 0.16], [-1.85, 0.28], [-2.2, 0.32]], -0.78, 0.78, 0)), black, 0, 0, 0);
    const pipe = tube(0.05, 0.14, 12); pipe.rotateX(Math.PI / 2);
    for (const x of [-0.12, 0.12]) add(shell, pipe, trim, x, 0.25, -2.2);
    const wh = [];
    for (const [x, z] of [[0.75, ZF], [-0.75, ZF], [0.82, ZR], [-0.82, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, z > 0 ? 0.24 : 0.3, '#D5D8DC', 5, '#C8102E'));
    VIS[id] = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.3, 4.6], back: 6.8, up: 2.6, orbit: 9, mini: mini,
      rear: [[0.82, -RIDE + 0.02, ZR], [-0.82, -RIDE + 0.02, ZR]], pipes: [[0.12, 0.25 - RIDE, -2.28], [-0.12, 0.25 - RIDE, -2.28]],
      aura: ['#FFF6D8', hex, hex, '#5A2A0A'] };
    return car;
  }

  // «سوبربان ٩٦» the 1996 Suburban (GMT400): long and square, dark Suburban green, the GOLD stripe LOW on the body, chrome bumpers,
  // silver six-spokes, and the 96 year plate on the grille (the 3D print kit's canon, 29 Oct 2026).
  function buildSuburban() {
    const { car, body, shell } = carBase('suburban'), L = lampMats();
    const paint = paintM('#24573A'), glass = glassM('#1A2530'), black = mat('#141518'), chrome = chromeMat(), grey = mat('#3A3C40'),
      plate = mat('#FFFFFF'), dark = mat('#101113'), gold = gloss('#C9A24A', 0xfff0c0, 90, 0.12);
    const ZF = 1.85, ZR = -1.5, WR = 0.39, AR = 0.43, HW = 0.97, TP = [1.18, 1.86, 0.06], RIDE = C.CARS.suburban.ride;
    add(shell, rounded(slab([[-2.8, 0.56], [-2.75, 0.48], [-2.0, 0.47], arch(ZR, WR, AR, 0.47), arch(ZF, WR, AR, 0.47), [2.32, 0.47], [2.68, 0.5],
      [2.75, 0.62], [2.77, 1.0], [2.72, 1.1], [2.0, 1.13], [1.2, 1.17], [-2.78, 1.18], [-2.8, 1.06]], -HW, HW, 0.05), HW, 2.4, 0.08, -2.5, 0.05), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.014, AR + 0.004, 0.47), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    add(shell, slab([[1.18, 1.17], [0.6, 1.8], [0.38, 1.85], [-2.7, 1.86], [-2.77, 1.8], [-2.77, 1.17]], -0.92, 0.92, 0.04, TP), glass, 0, 0, 0);
    add(shell, slab([[0.45, 1.81], [0.38, 1.855], [-2.7, 1.866], [-2.78, 1.82], [-2.78, 1.79]], -0.93, 0.93, 0.01, TP), paint, 0, 0, 0);
    const runs = [[-2.74, ZR - AR - 0.03], [ZR + AR + 0.03, ZF - AR - 0.03], [ZF + AR + 0.03, 2.7]];
    for (const s of [1, -1]) {
      add(shell, slab([[1.2, 1.17], [0.62, 1.81], [0.5, 1.81], [1.06, 1.17]], ...X(s, 0.83, 0.935), 0, TP), paint, 0, 0, 0);                 // A pillar
      for (const z of [-0.28, -1.5]) add(shell, slab([[z + 0.07, 1.18], [z + 0.07, 1.85], [z - 0.07, 1.85], [z - 0.07, 1.18]], ...X(s, 0.83, 0.935), 0, TP), black, 0, 0, 0);
      add(shell, slab([[-2.55, 1.18], [-2.55, 1.85], [-2.79, 1.82], [-2.79, 1.18]], ...X(s, 0.83, 0.935), 0, TP), paint, 0, 0, 0);           // D pillar
      for (const r of runs) { const g = B(0.012, 0.05, r[1] - r[0]); add(shell, g, gold, s * (HW + 0.004), 0.64, (r[0] + r[1]) / 2, { ink: false }); }   // the gold stripe, low
      for (const z of [0.85, -0.3, -1.55]) add(shell, B(0.012, 0.6, 0.014), dark, s * (HW + 0.001), 0.86, z, { ink: false });
      for (const z of [0.4, -0.9]) add(shell, B(0.02, 0.04, 0.18), chrome, s * (HW + 0.006), 1.05, z, { ink: false });
      add(shell, B(0.12, 0.26, 0.2), black, s * 1.05, 1.32, 1.0); add(shell, B(0.12, 0.05, 0.08), black, s * 0.97, 1.26, 1.0, { ink: false });
      add(shell, B(0.3, 0.12, 0.05), L.w, s * 0.62, 0.97, 2.76); add(shell, B(0.12, 0.12, 0.05), mat('#F2A23A', { emissive: '#B86410', emissiveIntensity: 0.3 }), s * 0.86, 0.97, 2.74);
      add(shell, B(0.03, 0.42, 0.12), L.red, s * (HW - 0.02), 1.0, -2.8);
      add(shell, tube(0.025, 2.7), chrome, s * 0.72, 1.93, -1.15, { rx: Math.PI / 2 });                                                     // roof rails
      for (const z of [0.2, -2.5]) add(shell, B(0.06, 0.07, 0.06), black, s * 0.72, 1.9, z, { ink: false });
    }
    add(shell, B(1.5, 0.34, 0.05), black, 0, 0.88, 2.76); add(shell, merge([0, 1, 2, 3].map(i => { const g = B(1.44, 0.025, 0.02); g.translate(0, 0.76 + i * 0.08, 2.785); return g; })), chrome, 0, 0, 0);
    add(shell, B(1.56, 0.04, 0.05), chrome, 0, 1.06, 2.77); add(shell, B(0.06, 0.32, 0.05), chrome, 0, 0.88, 2.79);
    add(shell, slab([[2.6, 0.44], [2.84, 0.48], [2.84, 0.64], [2.6, 0.64]], -HW, HW, 0.02), chrome, 0, 0, 0);                                 // chrome bumpers
    add(shell, slab([[-2.92, 0.44], [-2.7, 0.44], [-2.7, 0.62], [-2.92, 0.6]], -HW, HW, 0.02), chrome, 0, 0, 0);
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.54, 2.85); add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.8, -2.81);
    add(shell, B(0.012, 0.6, 0.012), dark, 0, 0.88, -2.805, { ink: false });                                                                   // the barn doors' split
    if (typeof document !== 'undefined') {                                                                                                   // the 96 year plate on the grille
      const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
      const draw = () => { g.fillStyle = '#C9A24A'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#24573A'; g.fillRect(5, 5, 118, 54); g.fillStyle = '#E9D08A';
        g.font = '800 46px "Saira Condensed", "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('96', 64, 35); t.needsUpdate = true; };
      const t = new THREE.CanvasTexture(c); draw(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw).catch(() => {});
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.13), new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      m.position.set(0, 0.88 - RIDE, 2.82); body.add(m);
    }
    const pipe = tube(0.045, 0.3, 10); pipe.rotateX(Math.PI / 2); add(shell, pipe, grey, 0.6, 0.42, -2.7);
    const wh = [];
    for (const [x, z] of [[0.85, ZF], [-0.85, ZF], [0.85, ZR], [-0.85, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.29, '#CDD2D8', 6, null));
    VIS.suburban = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.6, 6.0], back: 8.6, up: 3.4, orbit: 11, mini: '#24573A',
      rear: [[0.85, -RIDE + 0.02, ZR], [-0.85, -RIDE + 0.02, ZR]], pipes: [[0.6, 0.42 - RIDE, -2.86]], aura: ['#F6E7B0', '#C9A24A', '#2F7A4C', '#173826'] };
    return car;
  }

  // «سوبرا خالي عارف» Khali Arif's 1988 Supra A70: dark maroon, the long wedge nose with the pop-up lamps folded down, the glass
  // liftback, the black rubbing strip along the sides, the full-width tail lamps, silver mesh wheels.
  function buildA70() {
    const { car, body, shell } = carBase('a70'), L = lampMats();
    const paint = paintM('#5E1624'), glass = glassM('#1A2530'), black = mat('#141518'), trim = mat('#3B3E44'),
      plate = mat('#FFFFFF'), dark = mat('#101113');
    const ZF = 1.36, ZR = -1.24, WR = 0.32, AR = 0.36, HW = 0.86, TP = [0.86, 1.29, 0.18], RIDE = C.CARS.a70.ride;
    const RND = g => rounded(g, HW, 2.0, 0.16, -2.1, 0.12);
    add(shell, RND(slab([[-2.32, 0.38], [-2.25, 0.21], [-1.75, 0.19], arch(ZR, WR, AR, 0.19), arch(ZF, WR, AR, 0.19), [1.85, 0.19], [2.25, 0.23],
      [2.33, 0.33], [2.32, 0.46], [2.18, 0.56], [1.6, 0.66], [0.9, 0.77], [0.3, 0.81], [-1.0, 0.85], [-1.9, 0.87], [-2.28, 0.86], [-2.33, 0.64]], -HW, HW, 0.05)), paint, 0, 0, 0);
    for (const zw of [ZF, ZR]) add(shell, slab(band(zw, WR, WR + 0.012, AR + 0.004, 0.19), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
    add(shell, slab([[0.88, 0.78], [0.05, 1.24], [-0.35, 1.29], [-0.95, 1.27], [-2.12, 0.9], [-2.12, 0.8]], -0.74, 0.74, 0.04, TP), glass, 0, 0, 0);
    add(shell, slab([[0.1, 1.21], [0.05, 1.245], [-0.35, 1.296], [-0.95, 1.277], [-1.05, 1.245]], -0.75, 0.75, 0, TP), paint, 0, 0, 0);
    add(shell, slab([[-2.1, 0.88], [-2.3, 0.88], [-2.32, 0.93], [-2.12, 0.92]], -0.72, 0.72, 0.01), paint, 0, 0, 0);                       // the small lip on the liftback
    for (const s of [1, -1]) {
      add(shell, slab([[0.9, 0.78], [0.08, 1.25], [-0.02, 1.25], [0.78, 0.78]], ...X(s, 0.64, 0.76), 0, TP), paint, 0, 0, 0);
      add(shell, slab([[-0.62, 0.84], [-0.58, 1.29], [-0.74, 1.29], [-0.78, 0.84]], ...X(s, 0.64, 0.76), 0, TP), black, 0, 0, 0);
      add(shell, slab([[-2.12, 0.86], [-1.05, 1.24], [-0.97, 1.24], [-1.25, 0.84]], ...X(s, 0.64, 0.76), 0, TP), paint, 0, 0, 0);
      add(shell, B(0.03, 0.05, 3.9), black, s * (HW + 0.006), 0.5, 0.02, { ink: false });                                                   // the rubbing strip
      for (const z of [0.66, -0.78]) add(shell, B(0.012, 0.52, 0.014), dark, s * (HW + 0.001), 0.56, z, { ink: false });
      add(shell, B(0.42, 0.012, 0.36), dark, s * 0.5, 0.617, 1.9, { rx: -0.17, ink: false });                                              // the folded pop-up lamp lids
      add(shell, B(0.4, 0.008, 0.34), paint, s * 0.5, 0.624, 1.9, { rx: -0.17 });
      add(shell, B(0.3, 0.06, 0.04), mat('#F2A23A', { emissive: '#B86410', emissiveIntensity: 0.3 }), s * 0.55, 0.42, 2.31, { ry: s * 0.12 });
      add(shell, B(0.16, 0.09, 0.12), black, s * 0.9, 0.88, 0.78); add(shell, B(0.08, 0.04, 0.06), black, s * 0.82, 0.85, 0.78, { ink: false });
      add(shell, slab([[-0.9, 0.15], [0.95, 0.15], [0.95, 0.21], [-0.9, 0.21]], ...X(s, 0.82, 0.88), 0.012), black, 0, 0, 0);
    }
    add(shell, B(1.56, 0.11, 0.04), L.red, 0, 0.7, -2.33); add(shell, B(0.6, 0.11, 0.045), black, 0, 0.7, -2.335);                           // the full-width tail lamps
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.5, -2.34); add(shell, B(0.7, 0.08, 0.05), black, 0, 0.27, 2.32); add(shell, B(0.5, 0.11, 0.02), plate, 0, 0.38, 2.34);
    add(shell, RND(slab([[-2.36, 0.17], [-1.95, 0.17], [-1.95, 0.32], [-2.36, 0.36]], -0.82, 0.82, 0)), black, 0, 0, 0);
    const pipe = tube(0.05, 0.14, 12); pipe.rotateX(Math.PI / 2); add(shell, pipe, trim, 0.5, 0.24, -2.36);
    const wh = [];
    for (const [x, z] of [[0.78, ZF], [-0.78, ZF], [0.78, ZR], [-0.78, ZR]]) wh.push(wheel(car, x, WR - RIDE, z, WR, 0.25, '#D5D8DC', 'mesh', null));
    VIS.a70 = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.3, 4.9], back: 7.0, up: 2.7, orbit: 9.3, mini: '#5E1624',
      rear: [[0.78, -RIDE + 0.02, ZR], [-0.78, -RIDE + 0.02, ZR]], pipes: [[0.5, 0.24 - RIDE, -2.43]], aura: ['#FFE3E6', '#B03A4E', '#5E1624', '#2A0A10'] };
    return car;
  }
  const buildSaab = () => buildZarqa({ id: 'saab', paint: 0xFFC530, mini: '#FFC530', rim: '#1B1C1F', vents: true, door: '3', aura: ['#FFF6D0', '#FFD966', '#FFC530', '#8A5A00'] });

  const BUILD = { habtain: buildHabtain, zarqa: buildZarqa, habba: buildHabba, jeep: buildJeep, sawda: buildSawda, banafsaji: buildBanafsaji, burtuqali: buildBurtuqali, tamn: buildTamn,
    saab: buildSaab, ruf_y: () => buildRuf('ruf_y', '#F5C518', '#F5C518', false), ruf_r: () => buildRuf('ruf_r', '#D62828', '#D62828', true), suburban: buildSuburban, a70: buildA70 };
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
