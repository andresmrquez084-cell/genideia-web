/* El salón en 3D, visto por tres cámaras de techo. Todo por código: no hay video ni imágenes de personas reales. */
const Salon = (() => {
  const T = THREE, M = [[1, 2, -5.2, -3.5], [2, 4, -2.2, -3.5], [3, 4, 1, -3.5], [4, 2, 3.9, -3.5], [5, 6, -4.9, -.2], [6, 4, -1.5, -.2], [7, 4, 1.6, -.2], [8, 4, -5, 3.1], [9, 6, -1.7, 3.1], [10, 2, 1.5, 3.1]];
  const CAMS = [{ k: 'a', n: 'Salón fondo', p: [6.6, 3.5, 1.6], l: [-.3, 0, -2.3], f: 54, m: [1, 2, 3, 4, 6, 7] }, { k: 'b', n: 'Ventanal', p: [3.6, 3.5, 4.7], l: [-1.9, 0, .9], f: 57, m: [5, 6, 8, 9, 10] }, { k: 'c', n: 'Entrada', p: [2.6, 3.2, -.6], l: [5.9, .5, 3.3], f: 62, m: [] }];
  const PUERTA = [6.7, 4.1], w2 = c => c === 6 ? 1.05 : c === 4 ? .72 : .45;
  let R, sc, cam, cv, gente = [], mozo, sombra;
  /* une geometrías pintadas en una sola malla */
  function une(parts) { let n = 0; const g = parts.map(([geo, col, p, r]) => { let q = geo.index ? geo.toNonIndexed() : geo.clone(); const m = new T.Matrix4().compose(new T.Vector3(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(1, 1, 1)); q.applyMatrix4(m); n += q.attributes.position.count; return [q, new T.Color(col)]; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0; g.forEach(([q, c]) => { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); for (let i = 0; i < q.attributes.position.count; i++) C.set([c.r, c.g, c.b], (o + i) * 3); o += q.attributes.position.count; q.dispose(); }); const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(P, 3)); b.setAttribute('normal', new T.BufferAttribute(N, 3)); b.setAttribute('color', new T.BufferAttribute(C, 3)); return b; }
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), malla = p => { const m = new T.Mesh(une(p), mat); m.castShadow = m.receiveShadow = true; return m; };
  const box = (a, b, c) => new T.BoxGeometry(a, b, c), cyl = (a, b, h, s = 14) => new T.CylinderGeometry(a, b, h, s), esf = (r, s = 16) => new T.SphereGeometry(r, s, 12);
  let num = 3;
  /* cada persona tiene dos cuerpos: uno sentado, liviano, y otro con huesos para caminar */
  function persona(mozo) {
    const g = new T.Group(), o = mozo ? { m: 0, piel: '#cf9670', pelo: '#1c130e', rem: '#f1ede2', pan: '#1d1b19', zap: '#17130f', alto: 1.02 } : Gente.alguien(num += 7), p = Gente.crea(o), s = new T.Group(); if (!mozo) s.add(Gente.quieta(o, num % 3)); g.add(s, p); s.visible = false;
    if (mozo) { const d = new T.Mesh(new T.CylinderGeometry(.165, .2, .5, 22, 1, true, -1.25, 2.5), Gente.mat('#23211e', .9, 1)); d.position.set(0, -.16, .012); d.scale.z = .92; d.castShadow = true; p.h[0].add(d); }
    Object.assign(g, { s, p, f: num % 60, paso: num }); return g;
  }
  let letra; const cartel = (n, c) => { const x = letra.image.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1024, 192); x.strokeStyle = '#1c1a17'; x.lineWidth = 10; x.strokeRect(12, 12, 1000, 168); x.fillStyle = '#1c1a17'; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 128; x.font = `900 ${z}px Archivo`; z = Math.min(z, z * 930 / x.measureText(n).width); x.font = `900 ${z}px Archivo`; x.fillText(n, 512, 102); letra.needsUpdate = true; };
  const canv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  function sala() {
    const piso = canv(256, 256, x => { for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#c9bfa8' : '#63433a'; x.fillRect(i * 64, j * 64, 64, 64); x.fillStyle = `rgba(0,0,0,${.02 + (i * 3 + j * 5) % 4 * .02})`; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = '#00000030'; for (let i = 0; i < 5; i++) { x.strokeRect(i * 64, -1, 0, 260); x.strokeRect(-1, i * 64, 260, 0); } }); piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(8, 5.9);
    const f = new T.Mesh(new T.PlaneGeometry(14, 10.4), new T.MeshStandardMaterial({ map: piso, roughness: .55 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f);
    const V = '#24433a', C = '#d8c79c', W = '#5a3521', p = [];
    [[14, .1, 0, -5.2], [14, .1, 0, 5.2], [.1, 10.4, -7, 0], [.1, 10.4, 7, 0]].forEach(([a, b, x, z]) => { p.push([box(a, 1.2, b), V, [x, .6, z]], [box(a, 2.6, b), C, [x, 2.5, z]], [box(a + .04, .07, b + .06), W, [x, 1.22, z]]); });
    p.push([box(1.1, 1.1, 3.6), W, [6.2, .55, -3.2]], [box(1.3, .07, 3.8), '#d8d2c6', [6.15, 1.13, -3.2]], [box(.3, .05, 3.2), W, [6.8, 1.9, -3.2]], [box(.3, .05, 3.2), W, [6.8, 2.35, -3.2]]);
    for (let i = 0; i < 15; i++)[1.93, 2.38].forEach((y, k) => p.push([cyl(.02, .045, .3, 8), ['#2f4b2c', '#6d1f1c', '#a8742a', '#d9d4c4'][(i + k) % 4], [6.8, y + .15, -4.6 + i * .2]]));
    [-4.6, -1.6, 1.4].forEach(x => p.push([box(1.9, 1.7, .05), W, [x, 2.15, 5.13]])); [[-3.4, -5.13, '#a33a28'], [-.5, -5.13, '#d59a2b'], [2.4, -5.13, '#2f5a6b']].forEach(([x, z, c]) => p.push([box(1.2, .85, .05), W, [x, 2.2, z]], [box(1.05, .7, .06), c, [x, 2.2, z]], [box(.6, .25, .065), '#efe4c6', [x, 2.2, z]]));
    p.push([box(.06, 2.3, 1.7), W, [6.95, 1.15, 4.1]], [box(1.3, .02, 1.6), '#3a3a38', [5.9, .012, 4.1]], [box(.5, 1.1, .4), W, [4.4, .55, 4.75]], [box(.5, .03, .4), '#efb62f', [4.4, 1.12, 4.75], [.3, 0, 0]], [cyl(.22, .17, .4), '#a3492f', [6.5, .2, 1.4]]); for (let i = 0; i < 9; i++) p.push([new T.ConeGeometry(.09, .9, 5), '#3f6b3b', [6.5 + Math.cos(i * .7) * .12, .8, 1.4 + Math.sin(i * .7) * .12], [Math.sin(i * .7) * .45, 0, -Math.cos(i * .7) * .45]]);
    M.forEach(([n, c, x, z]) => { const w = w2(c) * 2; p.push([box(w, .05, .82), '#f4efe2', [x, .75, z]], [box(w + .01, .16, .83), '#eae2cf', [x, .68, z]], [cyl(.05, .05, .7), '#2a211b', [x, .35, z]], [box(w * .6, .04, .5), '#2a211b', [x, .02, z]], [cyl(.03, .04, .12, 8), '#b43a26', [x, .83, z]]); sillas(n).forEach(([sx, sz, r]) => { const d = r ? -1 : 1; p.push([cyl(.21, .2, .045, 16), '#7b4a29', [sx, .46, sz]], [box(.38, .1, .035), '#7b4a29', [sx, .86, sz - d * .2]], ...[[-.16, -.18], [.16, -.18]].map(([a]) => [cyl(.018, .018, .88, 6), '#5a3521', [sx + a, .44, sz - d * .19]]), ...[-.14, .14].map(a => [cyl(.018, .018, .46, 6), '#5a3521', [sx + a, .23, sz + d * .14]])); for (let k = 0; k < 1; k++) p.push([cyl(.12, .12, .012, 18), '#ffffff', [sx, .783, z + (sz > z ? .24 : -.24)]], [cyl(.035, .025, .12, 10), '#c9d6d6', [sx + .17, .84, z + (sz > z ? .2 : -.2)]]); }); });
    sc.add(malla(p));
    letra = canv(1024, 192, () => { }); const lt = new T.Mesh(new T.PlaneGeometry(6.1, 1.144), new T.MeshStandardMaterial({ map: letra, roughness: .7 })); lt.position.set(-1.9, 3.21, -5.12); sc.add(lt); cartel('Bodegón Tranvía', '#efb62f');
    const lz = new T.MeshBasicMaterial({ color: '#ffe2a6' }), vid = new T.MeshBasicMaterial({ color: '#1d2b3c' }); [-4.6, -1.6, 1.4].forEach(x => { const v = new T.Mesh(new T.PlaneGeometry(1.7, 1.5), vid); v.position.set(x, 2.15, 5.09); v.rotation.y = Math.PI; sc.add(v); });
    const lam = []; M.forEach(([n, , x, z]) => { if (z < -1.5) return; lam.push([new T.CylinderGeometry(.05, .2, .2, 18, 1, true), '#1c1a17', [x, 2.95, z]], [cyl(.008, .008, .9, 5), '#1c1a17', [x, 3.45, z]]); const b = new T.Mesh(esf(.07, 10), lz); b.position.set(x, 2.87, z); sc.add(b); }); const l = malla(lam); l.castShadow = false; l.material = mat.clone(); l.material.side = T.DoubleSide; sc.add(l);
  }
  const sillas = n => { const [, c, x, z] = M[n - 1], k = c / 2, l = []; for (let i = 0; i < k; i++) { const sx = x + (i - (k - 1) / 2) * .66; l.push([sx, z - .68, 0], [sx, z + .68, 1]); } return l; };
  function init(c) {
    cv = c; R = new T.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.32; sc = new T.Scene(); sc.background = new T.Color('#171310'); cam = new T.PerspectiveCamera(60, 1, .1, 40);
    sc.add(new T.HemisphereLight('#f3eee4', '#4a4139', 1.3)); const s = new T.DirectionalLight('#fff0d8', 1.9); s.position.set(2.5, 9, 2); s.castShadow = true; s.shadow.mapSize.set(1536, 1536); Object.assign(s.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 16 }); s.shadow.bias = -.0006; s.shadow.normalBias = .03; sc.add(s); [-4, 0, 3.6].forEach(x => { const p = new T.PointLight('#ffc877', 9, 8, 1.8); p.position.set(x, 2.3, -.4); sc.add(p); });
    sala(); mozo = persona(true); mozo.position.set(5.2, 0, -1.2); mozo.ruta = []; mozo.p.visible = true; sc.add(mozo);
  }
  const ruta = (de, a) => { const cz = z => z > 1.4 ? 1.5 : -1.9; const v = [de]; if (Math.abs(de[0] - a[0]) > .6) { const pz = Math.abs(de[0]) > 3.9 && de[0] > 0 ? cz(a[1]) : cz(de[1]); v.push([Math.min(de[0], 4.6), pz], [a[0] + (a[2] || 0), pz]); if (cz(a[1]) !== pz) v.push([3, pz], [3, cz(a[1])], [a[0] + (a[2] || 0), cz(a[1])]); } v.push([a[0], a[1]]); return v.slice(1); };
  const espera = i => [5.9 - (i % 3) * .62, 3.35 - Math.floor(i / 3) * .72];
  const api = {
    M, CAMS, init, marca: cartel,
    /* gente en la puerta */
    llega(id, n) { for (let i = 0; i < n; i++) { const p = persona(); p.gid = id; p.position.set(PUERTA[0], 0, PUERTA[1]); p.ruta = []; sc.add(p); gente.push(p); } api.fila(); },
    fila() { let i = 0; gente.filter(p => p.est === undefined).forEach(p => { const [x, z] = espera(i++); p.ruta = [[x, z]]; p.mira = -2.2 + (i % 4) * .7; }); },
    sienta(id, mesa, ya) { const s = sillas(mesa); gente.filter(p => p.gid === id).forEach((p, i) => { const [x, z, r] = s[i % s.length]; p.est = mesa; p.fin = [x, z, r ? Math.PI : 0]; p.ruta = ya ? [] : ruta([p.position.x, p.position.z], [x, z]); p.demora = i * .35; if (ya) { p.position.set(x, 0, z); posar(p); } }); api.fila(); },
    levanta(mesa) { gente.filter(p => p.est === mesa).forEach((p, i) => { p.est = 0; p.fin = null; p.s.visible = false; p.p.visible = true; p.ruta = ruta([p.position.x, p.position.z], PUERTA); p.demora = i * .3; p.sale = true; }); },
    seVa(id) { gente.filter(p => p.gid === id).forEach(p => { p.est = 0; p.ruta = [PUERTA]; p.sale = true; }); api.fila(); },
    atiende(mesa) { const [, , x, z] = M[mesa - 1]; mozo.ruta = ruta([mozo.position.x, mozo.position.z], [x + w2(M[mesa - 1][1]) + .45, z]); mozo.pausa = 2.5; },
    vacia() { gente.forEach(p => sc.remove(p)); gente = []; },
    mueve(dt, t) {
      if (!mozo.ruta.length) { mozo.pausa = (mozo.pausa ?? 1) - dt; if (mozo.pausa < 0) { const [, c, x, z] = M[Math.floor(Math.random() * 10)]; mozo.ruta = Math.random() < .3 ? ruta([mozo.position.x, mozo.position.z], [5.2, -1.2]) : ruta([mozo.position.x, mozo.position.z], [x + w2(c) + .45, z]); mozo.pausa = 1.5 + Math.random() * 3; } }
      for (const p of [mozo, ...gente]) {
        if (p.demora > 0) { p.demora -= dt; if (!p.s.visible) Gente.pose.parado(p.p, t); continue; } const r = p.ruta?.[0];
        if (r) { const dx = r[0] - p.position.x, dz = r[1] - p.position.z, d = Math.hypot(dx, dz), v = dt * (p === mozo ? 1.7 : 2.3); if (d <= v) { p.position.set(r[0], 0, r[1]); p.ruta.shift(); if (!p.ruta.length) { if (p.sale) { sc.remove(p); p.fuera = true; } else posar(p); } } else { p.position.x += dx / d * v; p.position.z += dz / d * v; let g = Math.atan2(dx, dz) - p.rotation.y; g = Math.atan2(Math.sin(g), Math.cos(g)); p.rotation.y += g * Math.min(1, dt * 9); } p.paso += v * 4.3; Gente.pose.camina(p.p, p.paso, 1); }
        else if (!p.s.visible) Gente.pose.parado(p.p, t);
        else { p.s.rotation.x = Math.sin(t * .8 + p.f) * .025; p.s.rotation.y = Math.sin(t * .5 + p.f * 2) * .16; }
      } gente = gente.filter(p => !p.fuera);
    },
    dibuja(k, w, h) { const c = CAMS[k]; if (w) R.setSize(w, h, false); cam.aspect = cv.width / cv.height; cam.fov = cam.aspect < 1.45 ? c.f + 6 : c.f; cam.position.set(...c.p); cam.lookAt(...c.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); R.render(sc, cam); },
    dpr: v => R.setPixelRatio(v),
    /* recuadro de una mesa en la imagen, en porcentaje */
    caja(n) { let q; if (n) { const [, c, x, z] = M[n - 1], a = w2(c) + .12; q = [[x - a, x + a, 0, 1.28, z - .95, z + .95]]; } else { const l = gente.filter(p => p.est === undefined && !p.ruta.length); if (!l.length) return null; const X = l.map(p => p.position.x), Z = l.map(p => p.position.z); q = [[Math.min(...X) - .3, Math.max(...X) + .3, 0, 1.85, Math.min(...Z) - .3, Math.max(...Z) + .3]]; } const v = new T.Vector3(), b = q[0]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { v.set(b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2 & 1)]).project(cam); if (v.z > 1) return null; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } x0 = Math.max(x0, -.985); x1 = Math.min(x1, .985); y0 = Math.max(y0, -.97); y1 = Math.min(y1, .97); return { l: (x0 + 1) * 50, t: (1 - y1) * 50, w: (x1 - x0) * 50, h: (y1 - y0) * 50 }; }
  };
  const posar = p => { if (p.fin) { p.s.visible = true; p.p.visible = false; p.rotation.y = p.fin[2]; } else if (p.mira !== undefined) p.rotation.y = p.mira; };
  return api;
})();
