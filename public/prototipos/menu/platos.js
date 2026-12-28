/* Platos 3D hechos por código: geometrías con relieve y color por vértice. Un solo renderer para las fotos de la carta y para la vista girable. */
const Platos = (() => {
  const T = THREE, TAU = Math.PI * 2;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
  const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const sm = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  function noise(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k); return mix(mix(mix(h3(i, j, k), h3(i + 1, j, k), u), mix(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), mix(mix(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), mix(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w); }
  const fbm = (x, y, z) => noise(x, y, z) * .55 + noise(x * 2.1, y * 2.1, z * 2.1) * .3 + noise(x * 4.3, y * 4.3, z * 4.3) * .15;
  const C = h => new T.Color(h), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mat = (o = {}) => new T.MeshPhysicalMaterial({ roughness: .55, vertexColors: true, ...o });
  /* deforma por ruido y pinta cada vértice: paint(x,y,z,n) → [color a, color b, mezcla] */
  function sculpt(geo, { amp = .04, f = 3, off = rnd() * 50, paint, move } = {}) {
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(), v = new T.Vector3(), nn = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const n = fbm(v.x * f + off, v.y * f + off, v.z * f + off), o = v.clone();
      v.x += nn.getX(i) * (n - .5) * amp * 2; v.y += nn.getY(i) * (n - .5) * amp * 2; v.z += nn.getZ(i) * (n - .5) * amp * 2;
      if (move) move(v, n, o); p.setXYZ(i, v.x, v.y, v.z);
      if (paint) { const [a, b, t] = paint(o.x, o.y, o.z, n); c.copy(a).lerp(b, clamp(t)); col.set([c.r, c.g, c.b], i * 3); } else col.set([1, 1, 1], i * 3);
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
  }
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const lathe = (pts, n = 96) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n);
  const plain = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .5, ...o });
  const disc = (r, h, seg = 90, rings = 26) => { // cuerpo macizo con muchas vueltas para poder esculpirlo
    const pts = []; for (let i = 0; i <= rings; i++) pts.push([r * i / rings, h]); for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI; pts.push([r + Math.sin(a) * h * .5, h / 2 + Math.cos(a) * h / 2]); } pts.push([0.001, 0]); return lathe(pts.map(p => [Math.max(.0001, p[0]), p[1]]).reverse(), seg);
  };
  function plate(color = '#f4efe6', r = 1.55, deep = .13) {
    const g = lathe([[.0001, .05], [r * .6, .05], [r * .68, .07], [r * .74, .05 + deep], [r * .98, .09 + deep], [r, .075 + deep], [r * .97, .045 + deep], [r * .74, .0 + deep * .6], [r * .62, 0], [.0001, 0]].reverse(), 128);
    return mesh(g, plain(color, { roughness: .28, clearcoat: .8, clearcoatRoughness: .2, side: T.DoubleSide }));
  }
  function leaf(len = .4, w = .2, a = '#2f6b2a', b = '#6fa045', curl = .25) {
    const g = new T.PlaneGeometry(1, 1, 8, 16), p = g.attributes.position, col = new Float32Array(p.count * 3), c = C(a), d = C(b), e = new T.Color();
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = p.getY(i) + .5, W = Math.pow(Math.sin(Math.PI * Math.pow(t, .8)), .8) * w; p.setXYZ(i, u * W, Math.sin(t * Math.PI) * curl * len + Math.abs(u) * W * .5 + Math.sin(t * 22 + u * 4) * .008, (t - .5) * len); e.copy(c).lerp(d, Math.abs(u) < .16 ? .9 : t * .5 + noise(u * 6, t * 9, 1) * .35); col.set([e.r, e.g, e.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return mesh(g, mat({ side: T.DoubleSide, roughness: .5, sheen: .3 }));
  }
  const place = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
  const crumbs = (g, n, r, y, color, size = .02) => { const m = new T.InstancedMesh(new T.IcosahedronGeometry(size, 0), plain(color, { roughness: .8 }), n), q = new T.Object3D(); for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; q.position.set(Math.cos(a) * d, typeof y === 'function' ? y(d, a) : y, Math.sin(a) * d); q.rotation.set(rnd() * 6, rnd() * 6, 0); q.scale.setScalar(rr(.5, 1.5)); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.castShadow = true; g.add(m); };
  const pool = (r, h, a, b, o = {}) => mesh(sculpt(disc(r, h, 80, 18), { amp: .012, f: 4, paint: (x, y, z, n) => [C(a), C(b), n * 1.5 - .3], move: (v, n, w) => { const d = Math.hypot(w.x, w.z), k = 1 + (noise(Math.atan2(w.z, w.x) * 1.1 + 9, d * .2, 3) - .5) * .28 * (d / r); v.x *= k; v.z *= k; } }), mat({ roughness: .2, clearcoat: .7, ...o }));
  function fries(g, n, cx, cz, r, y0 = .16) { const A = C('#f3c35a'), B = C('#b8701e'); for (let i = 0; i < n; i++) { const L = rr(.5, .82), b = new T.BoxGeometry(.105, .105, L, 3, 3, 10); sculpt(b, { amp: .012, f: 7, paint: (x, y, z, n2) => [A, B, (Math.abs(z) / L > .43 ? .55 : 0) + n2 * .55 - .12] }); const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, o = mesh(b, mat({ roughness: .55, clearcoat: .15 })); place(o, cx + Math.cos(a) * d, y0 + (i / n) * .36, cz + Math.sin(a) * d, rr(-.3, .3), rnd() * TAU, rr(-.25, .25)); g.add(o); } }
  function cherry(r = .15) { return mesh(sculpt(new T.SphereGeometry(r, 26, 18), { amp: .004, f: 5, paint: (x, y, z, n) => [C('#d3281b'), C('#f0683a'), y / r * .35 + n * .4 - .1] }), mat({ roughness: .16, clearcoat: 1 })); }
  function halfCut(r, skin, rim, core, seeds) { // mitad de una fruta: cáscara abajo, corte arriba
    const g = new T.Group(); g.add(mesh(new T.SphereGeometry(r, 34, 18, 0, TAU, Math.PI / 2, Math.PI / 2), plain(skin, { roughness: .35, clearcoat: .4 })));
    const top = new T.CircleGeometry(r, 48, 0, TAU), ring = new T.RingGeometry(.0005, r, 48, 22); top.dispose(); ring.rotateX(-Math.PI / 2);
    sculpt(ring, { amp: .008, f: 16, paint: (x, y, z, n) => { const d = Math.hypot(x, z) / r; return d > .82 ? [C(rim), C(skin), (d - .9) * 9] : [C(core), C(rim), Math.pow(d, 5) * 1.6 + (n - .5) * .5]; } });
    g.add(mesh(ring, mat({ roughness: .25, clearcoat: .7 }), 0, .001)); const m = new T.InstancedMesh(new T.SphereGeometry(r * .035, 6, 5), plain(seeds, { roughness: .4 }), 70), q = new T.Object3D();
    for (let i = 0; i < 70; i++) { const a = rnd() * TAU, d = r * rr(.12, .68); q.position.set(Math.cos(a) * d, .008, Math.sin(a) * d); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } g.add(m); return g;
  }
  const strip = (pts, r, color, o = {}) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 60, r, 10), plain(color, o));

  const MAKE = {
    pizza() {
      const g = new T.Group(); g.add(mesh(lathe([[.0001, .0], [1.72, 0], [1.76, .04], [1.72, .08], [.0001, .08]], 90), plain('#8a5a34', { roughness: .75 })));
      const R = 1.42, crust = C('#e2a552'), burn = C('#5d2c10'), sauce = C('#c3301a'), oil = C('#e8782a'), pale = C('#f3d08a');
      const geo = lathe([...Array.from({ length: 44 }, (_, i) => [Math.max(.0001, i / 43 * 1.2), .17]), [1.24, .21], [1.29, .27], [1.35, .295], [1.4, .27], [1.44, .2], [1.42, .12], [1.3, .09], [.0001, .09]].reverse(), 150);
      sculpt(geo, { amp: .045, f: 3.4, paint: (x, y, z, n) => { const d = Math.hypot(x, z); if (d < 1.2) return [sauce, oil, n * 1.4 - .45]; const b = noise(x * 5, y * 5, z * 5); return b > .66 ? [crust, burn, (b - .62) * 4.6] : [crust, pale, n * 1.3 - .5]; } }); g.add(mesh(geo, mat({ roughness: .5, clearcoat: .25 })));
      for (let i = 0; i < 13; i++) { const a = i * 2.4, d = Math.sqrt((i + .6) / 13) * 1.02, r = rr(.17, .29); g.add(mesh(sculpt(disc(r, .06, 40, 12), { amp: .03, f: 5, paint: (x, y, z, n) => [C('#fff6df'), C('#e0a24a'), Math.max(0, n * 3.4 - 2)], move: (v, n, o) => { const k = 1 + (noise(Math.atan2(o.z, o.x) * 1.3 + i, 1, 2) - .5) * .7; v.x *= k; v.z *= k; const e = Math.hypot(o.x, o.z) / r; v.y += (1 - e * e) * .035; } }), mat({ roughness: .28, clearcoat: .5 }), Math.cos(a) * d, .165, Math.sin(a) * d)); }
      for (let i = 0; i < 7; i++) { const a = i * 2.5 + .7, d = .25 + (i % 4) * .24; g.add(place(leaf(rr(.34, .46), .13, '#1e5a22', '#5b9a3c', .22), Math.cos(a) * d, .25, Math.sin(a) * d, rr(-.15, .15), rnd() * TAU, 0)); }
      crumbs(g, 60, 1.1, .235, '#3b4d1f', .011); return g;
    },
    chivito() {
      const g = new T.Group(); g.add(plate('#eceae2', 1.75)); const B = new T.Group(); B.position.set(-.42, .1, -.1); g.add(B);
      const bun = C('#c9772a'), dark = C('#8a4313'), crumb = C('#f2d8a4');
      B.add(mesh(sculpt(disc(.8, .2, 80, 14), { amp: .015, f: 4, paint: (x, y, z, n) => [Math.hypot(x, z) > .78 ? bun : crumb, dark, n * .5 - .15] }), mat({ roughness: .5 })));
      const ruff = (r, y, a, b, w = .07, k = 15) => { const q = new T.RingGeometry(.05, r, 120, 14); q.rotateX(-Math.PI / 2); sculpt(q, { amp: 0, f: 4, paint: (x, yy, z, n) => [C(a), C(b), Math.pow(Math.hypot(x, z) / r, 4) * .9 + n * .3 - .15], move: v => { const d = Math.hypot(v.x, v.z) / r, t = Math.atan2(v.z, v.x); v.y += (Math.sin(t * k) * w + Math.sin(t * k * 1.7 + 1) * w * .5) * d * d - d * d * d * .06; } }); return mesh(q, mat({ side: T.DoubleSide, roughness: .4, clearcoat: .2 }), 0, y); };
      B.add(ruff(.97, .27, '#a9c95a', '#4b8a2b'));
      for (const [x, z] of [[-.3, .28], [.33, .3], [0, -.36], [.42, -.18], [-.45, -.15]]) B.add(mesh(sculpt(disc(.33, .055, 40, 10), { amp: .006, f: 6, paint: (x2, y, z2, n) => { const d = Math.hypot(x2, z2); return [C('#d8361f'), C('#f2946a'), d < .27 ? n * 1.2 - .3 : 0]; } }), mat({ roughness: .2, clearcoat: .8 }), x, .31, z));
      B.add(mesh(sculpt(disc(.82, .13, 80, 20), { amp: .05, f: 4.5, paint: (x, y, z, n) => [C('#8c5232'), C('#3d1c0f'), n * 1.8 - .5 + (Math.abs(((x * .8 + z * .6) * 4) % 1) < .22 ? .5 : 0)] }), mat({ roughness: .4, clearcoat: .35 }), 0, .37));
      B.add(ruff(.92, .54, '#e79a8c', '#d8776d', .035, 9));
      const ch = new T.BoxGeometry(1.36, .035, 1.36, 34, 1, 34); sculpt(ch, { amp: .004, f: 3, paint: (x, y, z, n) => [C('#f7c544'), C('#eda628'), n], move: v => { const d = Math.hypot(v.x, v.z); if (d > .74) v.y -= (d - .74) * (d - .74) * 2.6 + (d - .74) * .25; } }); const cm = mesh(ch, mat({ roughness: .26, clearcoat: .5 }), 0, .585); cm.rotation.y = .5; B.add(cm);
      for (let i = 0; i < 4; i++) { const s = new T.BoxGeometry(1.7, .03, .2, 60, 1, 6); sculpt(s, { amp: .004, f: 5, paint: (x, y, z, n) => [C('#a93a22'), C('#efb58e'), Math.sin(z * 34 + n * 5) * .6 + .15], move: v => { v.y += Math.sin(v.x * 13 + i) * .028; } }); const m = mesh(s, mat({ roughness: .32, clearcoat: .4 }), 0, .645, -.42 + i * .28); m.rotation.y = rr(-.12, .12); B.add(m); }
      const egg = new T.RingGeometry(.0005, .6, 80, 26); egg.rotateX(-Math.PI / 2); sculpt(egg, { amp: .01, f: 4, paint: (x, y, z, n) => { const d = Math.hypot(x, z) / .6; return [C('#fffaf0'), C('#d79a4b'), d > .9 ? (d - .9) * 7 + n * .3 : 0]; }, move: (v, n, o) => { const k = 1 + (noise(Math.atan2(o.z, o.x) * 1.2 + 5, 1, 2) - .5) * .5; v.x *= k; v.z *= k; v.y -= Math.pow(Math.hypot(o.x, o.z) / .6, 3) * .05; } }); B.add(mesh(egg, mat({ side: T.DoubleSide, roughness: .25, clearcoat: .7 }), .02, .72, .04));
      const yolk = mesh(new T.SphereGeometry(.21, 32, 20), plain('#f59a12', { roughness: .12, clearcoat: 1 }), .06, .73, .06); yolk.scale.y = .55; B.add(yolk);
      const top = lathe(Array.from({ length: 26 }, (_, i) => { const a = i / 25 * Math.PI / 2; return [Math.max(.0001, Math.sin(a) * .84), Math.cos(a) * .5]; }).concat([[.8, -.05], [.0001, -.05]]).reverse(), 90); sculpt(top, { amp: .018, f: 2.6, paint: (x, y, z, n) => [y > .08 ? bun : C('#e6ad62'), dark, y * 1.25 + n * .5 - .3] });
      const tm = mesh(top, mat({ roughness: .3, clearcoat: .6 })); place(tm, -.52, .86, -.5, -.55, 0, .42); B.add(tm);
      for (let i = 0; i < 70; i++) { const a = rnd() * TAU, e = rr(.05, 1.05), s = mesh(new T.SphereGeometry(.024, 8, 6), plain('#f7e6bd', { roughness: .5 })); s.position.set(Math.sin(e) * Math.cos(a) * .845, Math.cos(e) * .505, Math.sin(e) * Math.sin(a) * .845); s.scale.set(1.5, .6, .9); s.rotation.y = rnd() * 6; tm.add(s); }
      const bd = bandera(); place(bd, .1, .7, .18, .02, -.2, -.06); B.add(bd);
      fries(g, 34, .92, .5, .42); return g;
    },
    ojo() {
      const g = new T.Group(); g.add(plate('#3c4240', 1.75)); const grid = (x, z) => Math.min(Math.abs(((x + z * .35) * 3.6 + 90) % 1 - .5), 9);
      const s = disc(.86, .34, 120, 44); sculpt(s, { amp: .05, f: 3, paint: (x, y, z, n) => { const d = Math.hypot(x, z); if (y < .3) return [C('#7a3a22'), C('#3a170c'), n * 1.7 - .3]; const m = grid(x, z) < .13 ? 1 : 0, fat = noise(x * 4 + 3, 1, z * 4) > .7 ? .8 : 0; return m ? [C('#2a0f07'), C('#4a2112'), n * .8] : [C('#94492a'), C('#d79b63'), fat * .7 + n * .5 - .2]; }, move: (v, n, o) => { v.x *= 1.16; v.z *= .84; const t = Math.atan2(o.z, o.x), k = 1 + Math.sin(t * 2 + .6) * .07 + Math.sin(t * 3) * .05; v.x *= k; v.z *= k; if (o.y > .3 && grid(o.x, o.z) < .13) v.y -= .025; } });
      const sm2 = mesh(s, mat({ roughness: .34, clearcoat: .55, clearcoatRoughness: .3 }), -.32, .15, -.18); sm2.rotation.y = .5; g.add(sm2);
      const chi = pool(.3, .07, '#5f7a22', '#a8421c'); chi.position.set(-.3, .49, -.15); g.add(chi); for (let i = 0; i < 90; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * .31, c = mesh(new T.IcosahedronGeometry(rr(.012, .026), 0), plain(['#3f7a26', '#6d9c33', '#c43a1d', '#2f5c1c'][i % 4], { roughness: .4 })); c.position.set(-.3 + Math.cos(a) * d, .575, -.15 + Math.sin(a) * d); g.add(c); }
      for (let i = 0; i < 9; i++) { const w = new T.SphereGeometry(.24, 26, 18); sculpt(w, { amp: .02, f: 5, paint: (x, y, z, n) => [y > .02 ? C('#f3cf74') : C('#b8762c'), C('#8f4a14'), n * 2 - .5], move: v => { v.y *= .72; v.z *= 1.55; if (v.y > .05) v.y = .05 + (v.y - .05) * .3; } }); const a = i / 9 * 1.9 - .25, o = mesh(w, mat({ roughness: .48, clearcoat: .25 })); place(o, .98 * Math.cos(a) + .1, .28 + (i % 3) * .07, .98 * Math.sin(a) + .02, rr(-.3, .3), rr(0, 6), rr(-.5, .5)); g.add(o); }
      for (let i = 0; i < 4; i++) { const c = cherry(.14); c.position.set(-.95 + i * .2, .28, .82 + Math.sin(i * 2) * .1); g.add(c); }
      for (let i = 0; i < 9; i++) g.add(place(leaf(rr(.3, .44), .1, '#285e22', '#77a944', .3), rr(-1.1, -.7), .28 + i * .012, rr(.45, .8), rr(-.4, .4), rnd() * 6, rr(-.4, .4)));
      crumbs(g, 40, .7, .52, '#fffdf5', .013); return g;
    },
    sorrentinos() {
      const g = new T.Group(); g.add(plate('#f3ede2', 1.7, .2)); const sa = pool(1.08, .08, '#e2771f', '#f6b04a'); sa.position.y = .1; g.add(sa);
      const pos = [[0, 0], [.62, .1], [.28, .58], [-.34, .54], [-.63, .02], [-.3, -.55], [.36, -.52]];
      pos.forEach(([x, z], i) => { const r = .33, q = lathe([...Array.from({ length: 20 }, (_, j) => { const t = j / 19 * .78; return [Math.max(.0001, t * r), .2 * Math.pow(Math.cos(t / .78 * Math.PI / 2), .75) + .035]; }), [r * .92, .035], [r * 1.02, .03], [r * 1.02, 0], [.0001, 0]].reverse(), 72); sculpt(q, { amp: .012, f: 5, paint: (a, y, b, n) => [C('#f5d98c'), C('#e3a840'), y * 2.2 + n * .5 - .2], move: (v, n, o) => { const d = Math.hypot(o.x, o.z) / r; if (d > .93) { const k = 1 + Math.sin(Math.atan2(o.z, o.x) * 26) * .035; v.x *= k; v.z *= k; } } }); const m = mesh(q, mat({ roughness: .33, clearcoat: .45, sheen: .2 }), x, .175 + (i === 0 ? .05 : 0), z); m.rotation.set(rr(-.1, .1), rnd() * 6, rr(-.1, .1)); g.add(m);
        const dr = pool(rr(.12, .19), .03, '#ef8f2a', '#ffc266'); dr.position.set(x + .03, .39 + (i === 0 ? .05 : 0), z); g.add(dr); });
      for (let i = 0; i < 5; i++) { const a = i * 1.35; g.add(place(leaf(.46, .1, '#5c7a4a', '#a3b88a', .16), Math.cos(a) * .36, .47, Math.sin(a) * .36, rr(-.2, .2), a, rr(-.2, .2))); }
      for (let i = 0; i < 26; i++) { const f = mesh(new T.PlaneGeometry(rr(.08, .17), rr(.05, .1), 4, 1), plain('#fff3d2', { side: T.DoubleSide, roughness: .5 })); const a = rnd() * TAU, d = Math.sqrt(rnd()) * .85; place(f, Math.cos(a) * d, .43 + rnd() * .05, Math.sin(a) * d, rr(-1.9, -1.2), rnd() * 6, rr(-.4, .4)); g.add(f); }
      for (let i = 0; i < 8; i++) { const a = rnd() * TAU; g.add(place(mesh(sculpt(new T.SphereGeometry(.075, 14, 10), { amp: .05, f: 14, paint: (x, y, z, n) => [C('#b9793f'), C('#6b3b18'), n * 1.6 - .3] }), mat({ roughness: .6 })), Math.cos(a) * rr(.5, .95), .22, Math.sin(a) * rr(.5, .95), 0, rnd() * 6, 0)); } return g;
    },
    higos() {
      const g = new T.Group(); g.add(plate('#dfe6d6', 1.7, .17)); const gr = [['#2f6b2a', '#8fbf55'], ['#4d8a33', '#c3da7c'], ['#5a1f3d', '#9b4a63'], ['#3b7a35', '#a7cc62']];
      for (let i = 0; i < 78; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * .92, [p, q] = gr[i % 4]; g.add(place(leaf(rr(.4, .66), rr(.12, .2), p, q, rr(.15, .4)), Math.cos(a) * d, .15 + (1 - d) * .26 + rnd() * .08, Math.sin(a) * d, rr(-.4, .4), rnd() * 6, rr(-.4, .4))); }
      [[0, .05], [.62, .3], [-.55, .42], [.12, -.68], [-.66, -.35], [.7, -.42], [.08, .78]].forEach(([x, z], i) => { const f = halfCut(.3, '#3d1b3c', '#f2dcc0', '#c22f4d', '#f3d9a0'); place(f, x, .82 - Math.hypot(x, z) * .24, z, .22 + z * .3, rnd() * 6, -x * .35); g.add(f); });
      for (let i = 0; i < 11; i++) { const a = rnd() * TAU, d = rr(.2, .95), c = mesh(sculpt(new T.IcosahedronGeometry(rr(.09, .14), 3), { amp: .07, f: 6, paint: (x, y, z, n) => [C('#fffdf4'), C('#efe2c2'), n] }), mat({ roughness: .65 })); c.position.set(Math.cos(a) * d, .72 - d * .22, Math.sin(a) * d); g.add(c); }
      for (let i = 0; i < 10; i++) { const a = rnd() * TAU, d = rr(.3, 1), c = mesh(sculpt(new T.SphereGeometry(.11, 22, 16), { amp: .06, f: 15, paint: (x, y, z, n) => [C('#c98d4f'), C('#6e3d17'), n * 2 - .5], move: v => { v.y *= .6; v.z *= 1.3; } }), mat({ roughness: .55 })); place(c, Math.cos(a) * d, .7 - d * .22, Math.sin(a) * d, rnd(), rnd() * 6, rnd()); g.add(c); }
      return g;
    },
    provoleta() {
      const g = new T.Group(), iron = { roughness: .5, metalness: .55, clearcoat: .2 }; g.add(mesh(lathe([[.0001, 0], [1.25, 0], [1.36, .3], [1.43, .3], [1.45, .27], [1.33, -.05], [.0001, -.05]].reverse(), 100), plain('#26282a', { ...iron, side: T.DoubleSide })));
      const hd = mesh(new T.BoxGeometry(1.25, .1, .26, 10, 1, 4), plain('#26282a', iron), 1.95, .22); g.add(hd); const hole = mesh(new T.TorusGeometry(.13, .045, 12, 30), plain('#26282a', iron), 2.62, .22); hole.rotation.x = Math.PI / 2; g.add(hole);
      const s = disc(1.17, .19, 130, 44); sculpt(s, { amp: .05, f: 2.8, paint: (x, y, z, n) => { const d = Math.hypot(x, z), b = noise(x * 3.4 + 4, 2, z * 3.4); return b > .52 || d > 1.05 ? [C('#f0b13f'), C('#7d3a0d'), (b - .52) * 3 + (d > 1.05 ? .55 : 0) + n * .3 - .1] : [C('#ffe49a'), C('#f3b94a'), n * 1.6 - .4]; } }); g.add(mesh(s, mat({ roughness: .24, clearcoat: .75, clearcoatRoughness: .15 }), 0, .03));
      for (let i = 0; i < 7; i++) { const a = i * 2.4, d = .2 + (i % 3) * .3, c = halfCut(.15, '#c42a18', '#e8583a', '#e2452a', '#f7cf80'); place(c, Math.cos(a) * d, .34, Math.sin(a) * d, rr(-.25, .25), rnd() * 6, rr(-.25, .25)); g.add(c); }
      for (let i = 0; i < 9; i++) { const a = i * 2.1 + 1, d = .15 + (i % 4) * .23; g.add(place(leaf(rr(.2, .3), .08, '#2c6424', '#79a848', .25), Math.cos(a) * d, .29, Math.sin(a) * d, rr(-.2, .2), rnd() * 6, 0)); }
      crumbs(g, 120, 1.05, .245, '#4c5c23', .012); crumbs(g, 40, 1, .25, '#a52a12', .011); return g;
    },
    flan() {
      const g = new T.Group(); g.add(plate('#f1d9d6', 1.6)); const car = pool(1, .05, '#7a2f06', '#b4560f', { clearcoat: 1, roughness: .08 }); car.position.y = .06; g.add(car);
      const f = lathe([...Array.from({ length: 20 }, (_, i) => [Math.max(.0001, i / 19 * .5), .72]), [.56, .71], [.6, .67], ...Array.from({ length: 16 }, (_, i) => [.61 + i / 15 * .17, .64 - i / 15 * .56]), [.77, .03], [.0001, .02]].reverse(), 110); sculpt(f, { amp: .008, f: 5, paint: (x, y, z, n) => { const t = Math.atan2(z, x), drip = .5 - noise(t * 2.4 + 9, 1, 1) * .42; return y > .62 || y > drip + .1 ? [C('#8a3a08'), C('#c26a18'), n * .9] : [C('#f3cd7c'), C('#e2a94b'), n * 1.1 - .2]; } }); const fm = mesh(f, mat({ roughness: .14, clearcoat: 1, clearcoatRoughness: .08 }), -.12, .08, -.08); g.add(fm);
      const swirl = (x, y, z, a, b, k = 1) => { const pts = []; for (let i = 0; i <= 90; i++) { const t = i / 90, w = t * TAU * 3.2; pts.push([x + Math.cos(w) * (1 - t) * .23 * k, y + t * .34 * k, z + Math.sin(w) * (1 - t) * .23 * k]); } const m = strip(pts, .085 * k, a, { roughness: .35, clearcoat: b }); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 150, .085 * k, 14); g.add(m); const tip = mesh(new T.ConeGeometry(.08 * k, .16 * k, 16), m.material, x, y + .4 * k, z); g.add(tip); };
      const q = mesh(sculpt(new T.SphereGeometry(.27, 40, 26), { amp: .03, f: 3.4, paint: (x, y, z, n) => [C('#a2581f'), C('#6f340d'), n], move: v => { v.y *= .62; v.z *= 1.5 - Math.abs(v.z) * .5; if (v.y > 0) v.y += Math.max(0, .06 - Math.abs(v.x) * .4); } }), mat({ roughness: .16, clearcoat: 1 })); place(q, .86, .22, .5, 0, .9, 0); g.add(q); swirl(-.12, .85, -.08, '#fffaf0', .2, .8); g.add(place(leaf(.3, .1, '#2d7a35', '#86c06a', .3), .1, .98, .02, -.5, .8, .2)); g.add(place(leaf(.26, .09, '#2d7a35', '#86c06a', .3), -.04, 1, .12, -.6, 2, .2)); return g;
    },
    limonada() {
      const g = new T.Group(); g.add(mesh(lathe([[.0001, 0], [.95, 0], [1, .04], [.95, .08], [.0001, .08]], 60), plain('#a87548', { roughness: .7 })));
      const glass = new T.MeshPhysicalMaterial({ color: '#f4fff6', roughness: .04, transparent: true, opacity: .2, clearcoat: 1, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2 }); const gl = mesh(lathe([[.0001, .1], [.5, .1], [.54, .14], [.63, 1.95], [.6, 1.95], [.51, .22], [.0001, .2]], 72), glass); gl.castShadow = false; gl.renderOrder = 3; g.add(gl);
      const liq = lathe([[.0001, .22], [.5, .22], [.583, 1.6], ...Array.from({ length: 12 }, (_, i) => [Math.max(.0001, .58 * (1 - i / 11)), 1.6])], 72); sculpt(liq, { amp: .004, f: 3, paint: (x, y, z, n) => [C('#eef07a'), C('#c9dc62'), y * .5 + n * .3] }); const lq = mesh(liq, mat({ roughness: .1, transparent: true, opacity: .74, clearcoat: .6, depthWrite: false })); lq.renderOrder = 2; g.add(lq);
      const ice = plain('#ffffff', { roughness: .08, transparent: true, opacity: .55, clearcoat: 1 }); for (let i = 0; i < 6; i++) { const c = mesh(new T.BoxGeometry(.27, .27, .27, 2, 2, 2), ice); const a = i * 1.3; place(c, Math.cos(a) * .27, 1.52 + (i % 3) * .09 - (i > 3 ? .4 : 0), Math.sin(a) * .27, rnd() * 3, rnd() * 3, rnd()); c.renderOrder = 1; g.add(c); }
      const slice = r => { const q = new T.CylinderGeometry(r, r, .06, 48, 1), s = new T.Group(); s.add(mesh(q, plain('#e9c61d', { roughness: .4 }))); for (const y of [.032, -.032]) { const f = new T.RingGeometry(.0005, r * .97, 72, 14); f.rotateX(y > 0 ? -Math.PI / 2 : Math.PI / 2); sculpt(f, { amp: 0, paint: (x, yy, z) => { const d = Math.hypot(x, z) / r, k = Math.abs(((Math.atan2(z, x) / TAU * 9) + 9) % 1 - .5); return d > .84 || k > .45 || d < .1 ? [C('#fffbe0'), C('#fff'), 0] : [C('#f6d94a'), C('#fbeb8c'), k * 1.4]; } }); s.add(mesh(f, mat({ roughness: .22, clearcoat: .8, side: T.DoubleSide }), 0, y)); } return s; };
      g.add(place(slice(.36), .57, 1.95, .1, 1.35, 0, .9)); g.add(place(slice(.33), -.16, 1.1, .4, 1.4, 0, .2)); g.add(place(slice(.3), 1.02, .13, .72, .02, 0, .02));
      for (let i = 0; i < 11; i++) g.add(place(leaf(rr(.3, .44), .13, '#1f6e33', '#7cc06a', .28), rr(-.32, .12), 1.74 + i * .04, rr(-.25, .2), rr(-1, .1), rnd() * 6, rr(-.6, .6)));
      const st = mesh(new T.CylinderGeometry(.04, .04, 2.2, 18), plain('#c8325a', { roughness: .5 })); place(st, -.2, 1.55, -.18, -.12, 0, .22); g.add(st); return g;
    }
  };
  const CAM = { pizza: [1.0, 6.4], chivito: [.42, 6.7], ojo: [.78, 5.8], sorrentinos: [.86, 5.6], higos: [.8, 5.5], provoleta: [.85, 6.6], flan: [.45, 5.4], limonada: [.24, 6.2] };

  let R, scene, cam, holder, env; const cache = {};
  /* la banderita del chivito lleva el nombre del local */
  let bn = 'La Higuera', bc = '#4a1531', tela;
  function pintaB() { const c = tela ? tela.image : document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 256; x.fillStyle = bc; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#f2b632'; x.lineWidth = 9; x.strokeRect(17, 17, 478, 222); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = bn.split(' '), l = []; w.forEach(p => { const u = l.at(-1); if (u && (u + ' ' + p).length <= Math.max(9, bn.length / 2.4)) l[l.length - 1] = u + ' ' + p; else l.push(p); }); let s = Math.min(104, 196 / l.length); x.font = `800 ${s}px Archivo`; s *= Math.min(1, 440 / Math.max(...l.map(t => x.measureText(t).width))); x.font = `800 ${s}px Archivo`; l.forEach((t, i) => x.fillText(t, 256, 132 + (i - (l.length - 1) / 2) * s * 1.02)); if (tela) tela.needsUpdate = true; else { tela = new T.CanvasTexture(c); tela.colorSpace = T.SRGBColorSpace; tela.anisotropy = 8; } }
  function bandera() { pintaB(); const g = new T.Group(), p = mesh(new T.CylinderGeometry(.014, .014, 1.5, 10), plain('#e3c390', { roughness: .7 }), 0, .75); g.add(p); const q = new T.PlaneGeometry(.92, .46, 24, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) + .46) * 5) * .035); q.computeVertexNormals(); const m = new T.MeshStandardMaterial({ map: tela, roughness: .8 }), f = new T.Mesh(q, m), r = new T.Mesh(q, m); f.position.set(.47, 1.24, 0); r.position.set(.47, 1.24, 0); m.side = T.FrontSide; const u = q.clone(), uv = u.attributes.uv, ix = u.index.array; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } u.computeVertexNormals(); r.geometry = u; f.castShadow = true; g.add(f, r); return g; }
  function init() {
    if (R) return true;
    try { R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return false; }
    R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .8; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setClearColor(0, 0);
    scene = new T.Scene(); const e = new T.Scene(), box = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); e.add(m); };
    const room = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: '#5f574c', side: T.BackSide })); e.add(room); box('#fff3df', 9, -6, 4, -4, .4, 5, 6); box('#ffffff', 6, 2, 5.8, 2, 7, .3, 4); box('#dfe9ff', 3, 8, 2, 4, .4, 4, 5);
    const pm = new T.PMREMGenerator(R); env = pm.fromScene(e, .03).texture; scene.environment = env;
    const key = new T.DirectionalLight('#ffe9c8', 2.9); key.position.set(-3.2, 5.2, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2 }); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .02; scene.add(key);
    const fl = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: .26 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.055; fl.receiveShadow = true; scene.add(fl);
    cam = new T.PerspectiveCamera(34, 1, .1, 50); holder = new T.Group(); scene.add(holder); return true;
  }
  const model = k => { if (!cache[k]) { seed = 7 + k.length * 131; cache[k] = MAKE[k](); } return cache[k]; };
  function aim(k, pitch, zoom = 1) { const [p, d] = CAM[k], a = pitch ?? p, D = d * zoom, ty = k === 'limonada' ? 1.1 : k === 'chivito' ? .72 : .2; cam.position.set(0, ty + Math.sin(a) * D, Math.cos(a) * D); cam.lookAt(0, ty, 0); }
  function shot(k, w = 480, h = 400) { if (!init()) return ''; const old = holder.children[0], sz = R.getSize(new T.Vector2()), pr = R.getPixelRatio(), ry = holder.rotation.y; holder.clear(); holder.add(model(k)); holder.rotation.y = .35; R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); aim(k, undefined, .93); R.render(scene, cam); let u = R.domElement.toDataURL('image/webp', .9); holder.clear(); if (old) holder.add(old); holder.rotation.y = ry; R.setPixelRatio(pr); R.setSize(sz.x, sz.y, false); return u; }
  /* vista girable: arrastrar gira e inclina, pellizcar o rueda acerca */
  let live = null;
  function view(box, k) {
    stop(); if (!init()) return false; holder.clear(); holder.add(model(k)); const el = R.domElement; el.className = 'gl'; box.append(el);
    const s = { yaw: .35, pitch: CAM[k][0], zoom: 1, vy: .3, drag: null, touched: false, run: true }; live = s; const pt = new Map(); let pd = 0;
    const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); s.wide = Math.max(1, 1.02 / (w / h)); }; fit(); s.ro = new ResizeObserver(fit); s.ro.observe(box);
    el.onpointerdown = e => { el.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); s.touched = true; s.vy = 0; box.classList.add('used'); };
    el.onpointermove = e => { const o = pt.get(e.pointerId); if (!o) return; if (pt.size === 1) { const dx = e.clientX - o[0], dy = e.clientY - o[1]; s.yaw += dx * .011; s.vy = dx * .5; s.pitch = clamp(s.pitch + dy * .008, .08, 1.48); } pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) s.zoom = clamp(s.zoom * pd / d, .5, 1.25); pd = d; } };
    el.onpointerup = el.onpointercancel = e => { pt.delete(e.pointerId); pd = 0; }; el.onwheel = e => { e.preventDefault(); s.zoom = clamp(s.zoom * (1 + e.deltaY * .001), .5, 1.25); };
    let last = performance.now(); (function tick(t) { if (!s.run) return; requestAnimationFrame(tick); const dt = Math.min(.05, ((t || last) - last) / 1000); last = t || last; if (!pt.size) { s.yaw += s.vy * dt; s.vy *= s.touched ? Math.pow(.05, dt) : 1; } holder.rotation.y = s.yaw; aim(k, s.pitch, s.zoom * (s.wide || 1)); R.render(scene, cam); })(); s.set = o => Object.assign(s, o, { touched: true, vy: 0 }); return s;
  }
  function stop() { if (!live) return; live.run = false; live.ro.disconnect(); R.domElement.remove(); live = null; }
  return { marca(n, c) { bn = n; bc = c; if (tela) pintaB(); }, shot, view, stop, current: () => live, keys: Object.keys(MAKE) };
})();
