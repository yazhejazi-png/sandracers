<script>/* «جدة ثري دي» piece 1: «الزرقا», copied word for word from the dune game (game_ideas/dune_stage/src/game.js, block
   "// ---------- the cars ----------" down to buildZarqa(), as tested there on 30 Oct 2026; «حبتين» and «حبة ونص» left out).
   Never edit the dune game: change this copy. window.ZarqaCar.build() returns the car group (nose at +z, ground at y 0 when
   the group sits at y = ride) and its VIS entry (wheels, body, camera numbers). */
(function () {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const C = { CARS: { zarqa: { ride: 0.42 } } };           // C.CARS[id].ride from the dune game's core.js
  const DOOR_96 = window.DUNE_DOOR_96 || '';
  const VIS = {};
  function steps(vals) {                                   // the toon light steps
    const t = new THREE.DataTexture(new Uint8Array(vals), vals.length, 1, THREE.LuminanceFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return t;
  }

  // ---------- the cars ----------
  // His note after his first race (30 Oct): the cars must look like the real ones. Each body is drawn from the real car's
  // side profile (metres, ground at y 0, nose at +z), pushed across the car with rounded edges, arches cut over the wheels,
  // the cabin narrowing to the roof; the ink outline is the part pushed out along its smoothed normals.
  const GR3 = () => steps([110, 185, 255]);
  let TOON, GRC;
  const chromeMat = () => mat('#AEB7C1', { gradientMap: GRC });   // chrome: cool grey with hard steps, metal under the warm sun
  const INK = () => VIS.ink || (VIS.ink = new THREE.MeshBasicMaterial({ color: '#1B120B', side: THREE.BackSide }));
  function mat(hex, o) { return new THREE.MeshToonMaterial(Object.assign({ color: hex, gradientMap: TOON }, o || {})); }
  const lampMats = () => ({ w: mat('#FFF6DD', { emissive: '#FFE9B8', emissiveIntensity: 0.6 }), red: mat('#D3262B', { emissive: '#B0141A', emissiveIntensity: 0.35 }) });
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const SHELLS = new Map();
  function inkShell(geo, t) {                              // the outline: each corner moved out so every face sits t further out
    const key = geo.uuid + ':' + t;
    if (SHELLS.has(key)) return SHELLS.get(key);
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), keys = new Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const k = keys[i] = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3);
      let a = sum.get(k); if (!a) sum.set(k, a = [0, 0, 0, 0]);
      a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); a[3]++;
    }
    for (let i = 0; i < p.count; i++) {
      const a = sum.get(keys[i]), x = a[0] / a[3], y = a[1] / a[3], z = a[2] / a[3], l2 = Math.max(0.3, x * x + y * y + z * z);
      p.setXYZ(i, p.getX(i) + x / l2 * t, p.getY(i) + y / l2 * t, p.getZ(i) + z / l2 * t);
    }
    SHELLS.set(key, g);
    return g;
  }
  function add(parent, geo, m, x, y, z, o) {                // a part with its ink outline
    o = o || {};
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    if (o.rx) mesh.rotation.x = o.rx; if (o.ry) mesh.rotation.y = o.ry; if (o.rz) mesh.rotation.z = o.rz;
    parent.add(mesh);
    if (o.ink !== false) {
      const hull = new THREE.Mesh(inkShell(geo, o.ink || 0.03), INK());
      hull.userData.ink = true;
      mesh.add(hull);
    }
    return mesh;
  }
  function merge(list) {                                    // many small parts as one mesh (fewer draw calls)
    const parts = list.map(g => (g.index ? g.toNonIndexed() : g));
    const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let o = 0;
    for (const g of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    return g;
  }
  function outline(pts) {                                   // [z, y] points, and arcs {a: [cz, cy, r, from, to, clockwise]}
    const sh = new THREE.Shape();
    pts.forEach((p, i) => {
      if (p.a) sh.absarc(p.a[0], p.a[1], p.a[2], p.a[3], p.a[4], p.a[5]);
      else if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]);
    });
    return sh;
  }
  const lean = (yw, y0, r) => Math.asin(clamp((yw - y0) / r, -0.95, 0.95));
  // a wheel arch cut into a bottom edge at height y0, travelled from the back to the front: up and over the wheel
  const arch = (zw, yw, r, y0) => { const d = lean(yw, y0, r); return { a: [zw, yw, r, Math.PI + d, -d, true] }; };
  const archBack = (zw, yw, r, y0) => { const d = lean(yw, y0, r); return { a: [zw, yw, r, -d, Math.PI + d, false] }; };
  function band(zw, yw, ri, ro, y0) {                       // a ring round the top of the wheel (the dark arch liner)
    const d = lean(yw, y0, ro), e = lean(yw, y0, ri);
    return [[zw - ro * Math.cos(d), y0], arch(zw, yw, ro, y0), [zw + ri * Math.cos(e), y0], archBack(zw, yw, ri, y0)];
  }
  function flare(zw, yw, ri, y0, half, top, cut) {          // a squared flare round the wheel
    return [[zw - half, y0], [zw - half, top - cut], [zw - half + cut * 0.75, top], [zw + half - cut * 0.75, top], [zw + half, top - cut],
            [zw + half, y0], [zw + ri * Math.cos(lean(yw, y0, ri)), y0], archBack(zw, yw, ri, y0)];
  }
  function slab(pts, x0, x1, bev, taper) {                  // the profile pushed across the car from x0 to x1, its edges rounded
    const w = x1 - x0, b = Math.min(bev || 0, w * 0.45);
    const g = new THREE.ExtrudeGeometry(outline(pts), { depth: Math.max(0.002, w - 2 * b), bevelEnabled: b > 0, bevelThickness: b,
      bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 16 });
    g.rotateY(-Math.PI / 2);                                 // profile z → car z, the push → across the car
    g.translate(x1 - b, 0, 0);
    if (taper) {                                             // the cabin narrows toward the roof (tumblehome)
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - taper[2] * clamp((p.getY(i) - taper[0]) / (taper[1] - taper[0]), 0, 1)));
      g.computeVertexNormals();
    }
    return g;
  }
  function rounded(g, hw, zf, df, zr, dr) {                 // round the nose and the tail seen from above
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), k = Math.pow(Math.min(1, Math.abs(x) / hw), 3);
      if (z > zf) p.setZ(i, z - df * k * Math.min(1, (z - zf) / 0.35));
      else if (z < zr) p.setZ(i, z + dr * k * Math.min(1, (zr - z) / 0.35));
    }
    p.needsUpdate = true; g.computeVertexNormals();
    return g;
  }
  const X = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);       // the same part on the right (s 1) or the left (s -1)
  const tube = (r, l, seg) => new THREE.CylinderGeometry(r, r, l, seg || 8);
  function tyreGeo(r, rim, w) {                             // the tyre's cross-section turned round the axle
    const pts = [[rim, -w * 0.44], [r - (r - rim) * 0.3, -w * 0.5], [r - 0.025, -w * 0.47], [r, -w * 0.32], [r, w * 0.32], [r - 0.025, w * 0.47],
                 [r - (r - rim) * 0.3, w * 0.5], [rim, w * 0.44]];
    const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 26);
    g.rotateZ(Math.PI / 2);
    return g;
  }
  function wheel(parent, x, y, z, r, wd, rimCol, style, caliper) {   // style: 'y5' five double spokes, or a count of spokes
    const side = Math.sign(x), pivot = new THREE.Group(), spin = new THREE.Group();
    pivot.position.set(x, y, z); pivot.add(spin); parent.add(pivot);
    const y5 = style === 'y5', rim = r * (y5 ? 0.72 : 0.6);
    add(spin, tyreGeo(r, rim, wd), VIS.tyre, 0, 0, 0, { ink: 0.022 });
    const barrel = tube(rim, wd * 0.5, 20); barrel.rotateZ(Math.PI / 2);
    add(spin, barrel, VIS.barrel, 0, 0, 0, { ink: false });
    const parts = [], n = y5 ? 5 : style;
    for (let i = 0; i < n; i++) for (const da of y5 ? [-0.13, 0.13] : [0]) {
      const g = B(0.035, rim * 0.94, rim * (y5 ? 0.14 : 0.26)); g.translate(0, rim * 0.47, 0); g.rotateX((i / n) * Math.PI * 2 + da);
      parts.push(g);
    }
    const hub = tube(rim * 0.26, 0.06, 12); hub.rotateZ(Math.PI / 2); parts.push(hub);
    const ring = new THREE.TorusGeometry(rim * 0.97, 0.018, 4, 28); ring.rotateY(Math.PI / 2); parts.push(ring);
    add(spin, merge(parts), mat(rimCol), side * (wd / 2 - 0.012), 0, 0, { ink: false });
    if (caliper) add(pivot, B(0.06, r * 0.42, r * 0.36), mat(caliper), side * (wd / 2 - 0.06), r * 0.3, r * 0.22, { ink: false });
    return { pivot, spin, r };
  }
  function carBase(id) {                                    // car (the physics point) > body (leans and squats) > shell (ground at y 0)
    const car = new THREE.Group(), body = new THREE.Group(), shell = new THREE.Group();
    car.add(body); body.add(shell); shell.position.y = -C.CARS[id].ride;
    return { car, body, shell };
  }

  function buildZarqa() {                                  // «الزرقا»: his M2 (G87) in ice blue: black roof and bonnet, white wheels, red calipers, his 96 on the doors
    const { car, body, shell } = carBase('zarqa'), L = lampMats();
    const ice = mat('#A9CDEB'), carbon = mat('#17181B'), glass = mat('#1A2530'), plate = mat('#FFFFFF'), trim = mat('#3B3E44'), dark = mat('#101113');
    const ZF = 1.36, ZR = -1.39, WR = 0.34, AR = 0.375, HW = 0.93, TP = [0.9, 1.4, 0.14];
    const RND = g => rounded(g, HW, 1.95, 0.16, -2.0, 0.12);
    add(shell, RND(slab([[-2.33, 0.34], [-2.25, 0.22], [-2.02, 0.2], arch(ZR, WR, AR, 0.2), arch(ZF, WR, AR, 0.2), [1.98, 0.2], [2.2, 0.24],
      [2.28, 0.36], [2.3, 0.56], [2.25, 0.69], [2.1, 0.765], [1.4, 0.845], [0.66, 0.9], [-0.3, 0.935], [-1.3, 0.965], [-1.66, 0.985],
      [-2.0, 1.0], [-2.15, 1.005], [-2.25, 0.96], [-2.31, 0.84], [-2.34, 0.6]], -HW, HW, 0.06)), ice, 0, 0, 0);
    for (const zw of [ZF, ZR]) {
      add(shell, slab(band(zw, WR, WR + 0.012, AR + 0.004, 0.2), -HW + 0.012, HW - 0.012, 0), dark, 0, 0, 0, { ink: false });
      for (const s of [1, -1]) add(shell, slab(flare(zw, WR, AR + 0.04, 0.2, 0.53, 0.7, 0.13), ...X(s, 0.9, 0.958), 0.015), ice, 0, 0, 0, { ink: 0.02 });   // the boxy arches
    }
    // the cabin: glass, the black roof, black front and middle pillars, the rear pillar with its kink
    add(shell, slab([[0.72, 0.86], [-0.08, 1.335], [-0.42, 1.392], [-0.82, 1.385], [-1.16, 1.29], [-1.7, 0.975], [-1.7, 0.86]], -0.76, 0.76, 0.05, TP), glass, 0, 0, 0);
    add(shell, slab([[-0.021, 1.3], [-0.08, 1.339], [-0.42, 1.397], [-0.82, 1.39], [-1.124, 1.3]], -0.77, 0.77, 0, TP), carbon, 0, 0, 0, { ink: 0.02 });
    for (const s of [1, -1]) {
      add(shell, slab([[0.75, 0.86], [-0.05, 1.34], [-0.15, 1.34], [0.63, 0.86]], ...X(s, 0.68, 0.775), 0, TP), carbon, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-0.68, 0.9], [-0.62, 1.385], [-0.78, 1.385], [-0.84, 0.9]], ...X(s, 0.7, 0.775), 0, TP), carbon, 0, 0, 0, { ink: 0.015 });
      add(shell, slab([[-1.72, 0.965], [-1.13, 1.3], [-1.04, 1.28], [-1.08, 1.12], [-1.2, 0.99], [-1.3, 0.965]], ...X(s, 0.69, 0.775), 0, TP), ice, 0, 0, 0, { ink: 0.015 });
      for (const z of [0.5, -0.82]) add(shell, B(0.012, 0.64, 0.014), dark, s * (HW + 0.001), 0.57, z, { ink: false });   // the long coupé door
      add(shell, B(0.02, 0.035, 0.15), carbon, s * (HW + 0.005), 0.8, -0.6, { ink: false });
      add(shell, B(0.2, 0.11, 0.17), carbon, s * 1.0, 0.97, 0.52);                          // mirrors
      add(shell, B(0.1, 0.04, 0.06), carbon, s * 0.92, 0.93, 0.52, { ink: false });
      add(shell, slab([[-0.86, 0.165], [0.83, 0.165], [0.83, 0.24], [-0.86, 0.24]], ...X(s, 0.9, 0.955), 0.012), carbon, 0, 0, 0, { ink: 0.015 });   // side skirts
      // the nose: the big kidneys and their slats, the corner intakes, the thin eyes
      const kid = add(shell, B(0.34, 0.29, 0.04), carbon, s * 0.2, 0.585, 2.3, { rx: -0.22, ink: 0.015 });
      add(kid, merge([0, 1, 2].map(i => { const g = B(0.3, 0.022, 0.02); g.translate(0, -0.08 + i * 0.08, 0.022); return g; })), trim, 0, 0, 0, { ink: false });
      add(shell, B(0.3, 0.2, 0.05), carbon, s * 0.64, 0.34, 2.24, { ry: s * 0.22, ink: 0.015 });
      add(shell, B(0.035, 0.18, 0.04), trim, s * 0.64, 0.34, 2.262, { ry: s * 0.22, ink: false });
      add(shell, B(0.34, 0.075, 0.05), L.w, s * 0.63, 0.675, 2.18, { ry: s * 0.33, rz: -s * 0.05, ink: 0.015 });
      add(shell, B(0.3, 0.018, 0.03), L.w, s * 0.63, 0.716, 2.17, { ry: s * 0.33, ink: false });
      // the tail: slim lamps round the corners, the quad pipes
      add(shell, B(0.44, 0.085, 0.05), L.red, s * 0.6, 0.86, -2.285, { ry: -s * 0.16, ink: 0.015 });
      add(shell, B(0.05, 0.085, 0.2), L.red, s * 0.905, 0.86, -2.13, { ink: false });
      add(shell, B(0.07, 0.04, 0.02), mat('#8E1B1B'), s * 0.82, 0.38, -2.31, { ink: false });  // reflectors
    }
    add(shell, B(0.74, 0.1, 0.05), carbon, 0, 0.26, 2.285, { ink: 0.015 });               // lower intake
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.39, 2.31, { ink: 0.012 });                 // plates: blank, plate white
    add(shell, RND(slab([[2.02, 0.175], [2.32, 0.2], [2.32, 0.225], [2.02, 0.215]], -0.86, 0.86, 0)), carbon, 0, 0, 0, { ink: 0.015 });   // splitter
    add(shell, RND(slab([[2.13, 0.755], [1.4, 0.848], [0.66, 0.905], [0.66, 0.875], [1.4, 0.82], [2.1, 0.73]], -0.84, 0.84, 0)), carbon, 0, 0, 0, { ink: 0.015 });   // black bonnet
    add(shell, slab([[1.9, 0.795], [1.2, 0.872], [0.7, 0.918], [0.7, 0.89], [1.2, 0.85], [1.9, 0.775]], -0.3, 0.3, 0), carbon, 0, 0, 0, { ink: 0.012 });   // its power dome
    add(shell, slab([[-2.04, 0.995], [-2.17, 1.005], [-2.2, 1.032], [-2.06, 1.022]], -0.74, 0.74, 0), carbon, 0, 0, 0, { ink: 0.012 });   // lip spoiler
    add(shell, RND(slab([[-2.37, 0.18], [-2.0, 0.18], [-2.0, 0.3], [-2.37, 0.36]], -0.8, 0.8, 0)), carbon, 0, 0, 0, { ink: 0.015 });   // diffuser
    add(shell, merge([-0.24, -0.1, 0.1, 0.24].map(x => { const g = B(0.02, 0.1, 0.28); g.translate(x, 0.22, -2.22); return g; })), trim, 0, 0, 0, { ink: false });
    add(shell, B(0.52, 0.12, 0.02), plate, 0, 0.62, -2.35, { ink: 0.012 });
    const pipe = tube(0.05, 0.14, 12); pipe.rotateX(Math.PI / 2);
    for (const x of [-0.52, -0.37, 0.37, 0.52]) add(shell, pipe, trim, x, 0.27, -2.38, { ink: 0.012 });
    if (DOOR_96) {                                         // his roshan 96, both doors
      const tex = new THREE.TextureLoader().load(DOOR_96);
      const dm = new THREE.MeshToonMaterial({ map: tex, transparent: true, gradientMap: TOON });
      const dg = new THREE.PlaneGeometry(0.5, 0.428);
      for (const s of [-1, 1]) { const d = new THREE.Mesh(dg, dm); d.position.set(s * (HW + 0.006), 0.56, -0.12); d.rotation.y = s * Math.PI / 2; shell.add(d); }
    }
    const wh = [];
    for (const [x, z] of [[0.8, ZF], [-0.8, ZF], [0.8, ZR], [-0.8, ZR]]) wh.push(wheel(car, x, WR - 0.42, z, WR, 0.27, '#F4F4F2', 'y5', '#C8102E'));
    VIS.zarqa = { red: L.red, wheels: wh, front: [wh[0], wh[1]], body, shadow: [2.4, 5.0], back: 7.2, up: 2.85, orbit: 9.5, mini: '#A9CDEB',
      rear: [[0.8, -0.4, ZR], [-0.8, -0.4, ZR]], pipes: [[0.37, 0.27 - 0.42, -2.46], [-0.37, 0.27 - 0.42, -2.46], [0.52, 0.27 - 0.42, -2.46], [-0.52, 0.27 - 0.42, -2.46]],
      aura: ['#EAF6FF', '#BFE0F7', '#A9CDEB', '#73B2D5'], ice: true };
    return car;
  }

  window.ZarqaCar = {
    ride: C.CARS.zarqa.ride,
    build() {                                              // as buildCars() in the dune game, for her alone
      TOON = GR3(); GRC = steps([45, 130, 255]);
      VIS.tyre = mat('#1D1D1F'); VIS.barrel = mat('#2B2D31');
      const car = buildZarqa();
      return { car, vis: VIS.zarqa };
    },
  };
})();
</script>
