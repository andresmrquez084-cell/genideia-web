/* Ejercicios en 3D: manos y pies van a un punto exacto y el cuerpo acompaña. El músculo que trabaja se pinta en rojo. */
const Ej = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), lp = (a, b, p) => a + (b - a) * p, box = (...a) => new T.BoxGeometry(...a), cyl = (r, h, n = 24) => new T.CylinderGeometry(r, r, h, n);
  const M = new T.Matrix4(), Q = new T.Quaternion();
  /* lleva la muñeca (i = 3 o 5) o el tobillo (i = 7 o 10) al punto t; el codo o la rodilla se abre hacia w */
  function lleva(g, i, t, w) {
    const h = g.h, br = i < 7, s = i === 3 || i === 7 ? 1 : -1; h[0].updateMatrix(); M.copy(h[0].matrix); if (br) { h[1].updateMatrix(); M.multiply(h[1].matrix); } const I = M.clone().invert(), o = h[i].position, tl = t.clone().applyMatrix4(I).sub(o), pl = w.clone().transformDirection(I);
    const r1 = h[i + 1].position.clone(), r2 = br ? V(.029 * s, -.255, .034) : h[i + 2].position.clone(), a = r1.length(), b = r2.length(), d = Math.min(tl.length(), a + b - .002), u = tl.normalize(), k = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))); pl.addScaledVector(u, -pl.dot(u)).normalize();
    const cd = u.clone().multiplyScalar(a * k).addScaledVector(pl, a * Math.sqrt(1 - k * k)), f = u.clone().multiplyScalar(d).sub(cd).normalize(); h[i].quaternion.setFromUnitVectors(r1.normalize(), cd.normalize()); h[i + 1].quaternion.setFromUnitVectors(r2.normalize(), f.applyQuaternion(Q.copy(h[i].quaternion).invert()));
    if (!br) { h[i + 2].quaternion.setFromRotationMatrix(M).multiply(h[i].quaternion).multiply(h[i + 1].quaternion).invert(); if (g.pt?.[i]) h[i + 2].quaternion.multiply(Q.setFromEuler(new T.Euler(g.pt[i], 0, 0))); }
  }
  const cero = g => { g.pt = null; g.h.forEach((b, i) => { b.rotation.set(0, 0, 0); if (!i) b.position.set(0, .95, 0); }); };
  const cadera = (g, y, z, r, tor = 0, cab = 0) => { cero(g); g.h[0].position.set(0, y, z); g.h[0].rotation.x = r; g.h[1].rotation.x = tor; g.h[2].rotation.x = cab; };
  const pies = (g, x, z = 0, w = [.35, 0, 1]) => [[7, 1], [10, -1]].forEach(([i, s]) => lleva(g, i, V(s * x, .09, z), V(s * w[0], w[1], w[2])));
  const manos = (g, x, y, z, w) => [[3, 1], [5, -1]].forEach(([i, s]) => lleva(g, i, V(s * x, y, z), V(s * w[0], w[1], w[2])));
  const pto = (g, x, y, z) => { const h = g.h; h[0].updateMatrix(); h[1].updateMatrix(); return V(x, y, z).applyMatrix4(M.copy(h[0].matrix).multiply(h[1].matrix)); };
  /* p va de 0 a 1 */
  const POSE = {
    sent(g, p) { cadera(g, lp(.93, .53, p), lp(0, -.27, p), .42 * p, .06 + .4 * p, -.55 * p); pies(g, .17); const b = pto(g, 0, .3, -.12); manos(g, .37, b.y - .02, b.z, [.5, -1, -.5]); return b; },
    muerto(g, p) { cadera(g, lp(.935, .63, p), lp(0, -.26, p), .78 * p, .02 + .34 * p, -.6 * p); pies(g, .12, 0, [.2, 0, 1]); const s = pto(g, .175, .28, 0), y = s.y - .5; manos(g, .27, y, lp(.12, .13, p), [1, 0, -.4]); return V(0, y - .055, lp(.14, .15, p)); },
    remo(g, p) { cadera(g, .84, -.2, .62, .38, -.5); pies(g, .13, 0, [.2, 0, 1]); const s = pto(g, .175, .28, 0), y = lp(s.y - .5, .97, p), z = lp(s.z, .13, p); manos(g, .27, y, z, [.35, .8, -1]); return V(0, y - .05, z + .02); },
    banca(g, p) { cadera(g, .555, .12, -Math.PI / 2, 0, .12); pies(g, .25, .52, [.25, 1, .1]); const y = lp(1.03, .74, p); manos(g, .32, y, lp(-.32, -.24, p), [1, -.35, .35]); return V(0, y + .055, lp(-.32, -.24, p)); },
    hombro(g, p) { cadera(g, .94, 0, 0, -.05, .02); pies(g, .13); const y = lp(1.44, 1.87, p), z = lp(.17, .02, Math.max(0, p - .55) / .45); manos(g, .27, y, z, [.5, -1, .55]); return V(0, y + .06, z + .01); },
    vuelo(g, p) { cadera(g, .94, 0, .04, .04); pies(g, .11); const a = lp(.16, 1.5, p); manos(g, .18 + .5 * Math.sin(a), 1.4 - .5 * Math.cos(a), .06, [0, .2, -1]); },
    curl(g, p) { cadera(g, .94, 0, 0, -.02); pies(g, .11); const a = lp(.22, 2.35, p); manos(g, .285, 1.15 - .257 * Math.cos(a), .02 + .257 * Math.sin(a), [.1, -.25, -1]); },
    zancada(g, p) { cadera(g, lp(.865, .56, p), 0, 0, .1 * p); g.pt = { 10: lp(.35, .95, p) }; lleva(g, 7, V(.1, .09, .4), V(.1, 0, 1)); lleva(g, 10, V(-.1, lp(.13, .2, p), -.42), V(-.1, -.4, 1)); const y = g.h[0].position.y - .05; manos(g, .29, y, .03, [.3, 0, -1]); },
    plancha(g, p) { cadera(g, .37 + .012 * p, 0, 1.42, .03, -.38); g.pt = { 7: 1.2, 10: 1.2 }; [[7, 1], [10, -1]].forEach(([i, s]) => lleva(g, i, V(s * .1, .13, -.82), V(0, -1, .2))); const s = pto(g, .175, .28, 0); manos(g, .15, .065, s.z + .24, [.35, -1, -.2]); }
  };
  const E = {
    sent: { n: 'Sentadilla con barra', m: ['cuad', 'glut'], t: 'Cuádriceps y glúteos', s: 4, r: 8, kg: 50, d: 90, a: 'Bajá con el pecho arriba y empujá con todo el pie.', v: .75 },
    muerto: { n: 'Peso muerto', m: ['isq', 'glut', 'lum'], t: 'Isquios, glúteos y espalda baja', s: 3, r: 8, kg: 60, d: 120, a: 'La barra sube pegada a las piernas. Espalda firme.', v: .72 },
    zancada: { n: 'Zancada con mancuernas', m: ['cuad', 'glut'], t: 'Cuádriceps y glúteos', s: 3, r: 10, kg: 10, d: 60, a: 'La rodilla de atrás casi toca el piso.', v: .8, man: 1 },
    banca: { n: 'Press de banca', m: ['pecho', 'tri'], t: 'Pecho y tríceps', s: 4, r: 8, kg: 40, d: 90, a: 'Bajá la barra al pecho y empujá sin despegar la espalda.', v: 1.05 },
    remo: { n: 'Remo con barra', m: ['esp', 'bic'], t: 'Espalda y bíceps', s: 3, r: 10, kg: 35, d: 75, a: 'Llevá la barra al ombligo, con los codos hacia atrás.', v: .8 },
    hombro: { n: 'Press de hombros', m: ['hom', 'tri'], t: 'Hombros y tríceps', s: 3, r: 10, kg: 25, d: 75, a: 'Empujá hacia arriba sin arquear la cintura.', v: .5 },
    vuelo: { n: 'Vuelos laterales', m: ['hom'], t: 'Hombros', s: 3, r: 12, kg: 6, d: 60, a: 'Subí hasta la altura del hombro y bajá lento.', v: .25, man: 1 },
    curl: { n: 'Curl de bíceps', m: ['bic'], t: 'Bíceps', s: 3, r: 12, kg: 9, d: 60, a: 'Los codos quedan quietos al costado del cuerpo.', v: .5, man: 1 },
    plancha: { n: 'Plancha', m: ['core'], t: 'Abdomen', s: 3, r: 30, seg: 1, kg: 0, d: 45, a: 'El cuerpo en línea recta. No dejes caer la cadera.', v: 1.05 }
  };
  /* zonas del cuerpo en reposo */
  const en = (v, a, b, f = .035) => Math.max(0, Math.min(1, (v - a) / f + .5)) * Math.max(0, Math.min(1, (b - v) / f + .5)), Z = {
    cuad: (x, y, z, n) => en(y, .52, .87) * en(x, -.21, .21, .02) * en(n, -.15, 9, .5), isq: (x, y, z, n) => en(y, .5, .83) * en(x, -.21, .21, .02) * en(n, -9, .1, .5), glut: (x, y, z, n) => en(y, .81, .99) * en(z, -9, -.015, .05), lum: (x, y, z, n) => en(y, .99, 1.17) * en(n, -9, -.2, .5) * en(x, -.1, .1), esp: (x, y, z, n) => en(y, 1.1, 1.41) * en(n, -9, -.05, .5) * en(x, -.18, .18),
    pecho: (x, y, z, n) => en(y, 1.235, 1.4) * en(n, .1, 9, .4) * en(x, -.17, .17), core: (x, y, z, n) => en(y, .97, 1.21) * en(n, .1, 9, .5) * en(x, -.13, .13), hom: (x, y) => en(Math.hypot(x - .195, y - 1.4), -1, .075), bic: (x, y, z, n) => en(x, .19, 9) * en(y, 1.17, 1.34) * en(n, .05, 9, .5), tri: (x, y, z, n) => en(x, .18, 9) * en(y, 1.17, 1.36) * en(n, -9, 0, .5)
  };
  function pinta(g, ms) {
    const rojo = new T.Color('#e8261c'); g.traverse(s => { if (!s.isSkinnedMesh) return; s.b0 ||= s.material; s.g0 ||= s.geometry; const G = s.g0, p = G.attributes.position, n = G.attributes.normal, c = new Float32Array(p.count * 3), b = s.b0.color, k = new T.Color(); for (let i = 0; i < p.count; i++) { let w = 0; const x = Math.abs(p.getX(i)), y = p.getY(i); if (y < 1.47) ms.forEach(m => w = Math.max(w, Z[m](m === 'hom' || m === 'bic' || m === 'tri' ? x : p.getX(i), y, p.getZ(i), n.getZ(i)))); k.copy(b).lerp(rojo, w * .92); c.set([k.r, k.g, k.b], i * 3); }
      const q = new T.BufferGeometry(); Object.entries(G.attributes).forEach(([a, v]) => q.setAttribute(a, v)); q.setIndex(G.index); q.setAttribute('color', new T.BufferAttribute(c, 3)); if (s.geometry !== G) s.geometry.dispose(); s.geometry = q; if (s.material === s.b0) { s.material = s.b0.clone(); s.material.vertexColors = true; s.material.color.set('#fff'); } });
  }
  const fier = new T.MeshStandardMaterial({ color: '#c3c6cb', roughness: .28, metalness: .9 }), gom = c => new T.MeshStandardMaterial({ color: c, roughness: .55 }), rueda = (g, x, r, c, e = .055) => { [[r, e, c], [r * .5, e + .012, '#1c1d20'], [r * .2, e + .024, '#d9d6cd']].forEach(([a, h, k]) => { const m = new T.Mesh(cyl(a, h, 44), gom(k)); m.rotation.z = Math.PI / 2; m.position.x = x; m.castShadow = true; g.add(m); }); };
  /* suma los fierros a una persona y devuelve cómo moverla */
  function arma(g, id, cs = ['#c62f2b', '#e0a92e']) {
    const e = E[id], f = new T.Group(); g.add(f); let ba, md;
    if (e.man) { md = [4, 6].map(i => { const d = new T.Group(), b = new T.Mesh(cyl(.014, .15, 12), fier); b.rotation.x = Math.PI / 2; d.add(b); [-.085, .085].forEach(z => { const w = new T.Mesh(cyl(.052, .062, 6), gom('#1c1d20')); w.rotation.x = Math.PI / 2; w.position.z = z; w.castShadow = true; d.add(w); }); g.h[i].add(d); d.position.set(i === 4 ? .032 : -.032, -.295, .045); return d; }); }
    else if (e.kg) { ba = new T.Group(); const b = new T.Mesh(cyl(.0145, 2, 14), fier); b.rotation.z = Math.PI / 2; b.castShadow = true; ba.add(b); const r = id === 'sent' ? .3 : .25; [-1, 1].forEach(s => { rueda(ba, s * .74, r, cs[0]); rueda(ba, s * .805, r * .84, cs[1]); }); f.add(ba); }
    if (id === 'banca') [[.3, .09, 1.2, 0, .41, -.24], [.07, .37, .07, 0, .185, .24], [.07, .37, .07, 0, .185, -.7], [.4, .05, .07, 0, .025, .24], [.4, .05, .07, 0, .025, -.7]].forEach(([a, b, c, x, y, z]) => { const m = new T.Mesh(box(a, b, c), gom('#26272b')); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; f.add(m); });
    if (id === 'plancha') { const m = new T.Mesh(box(.72, .025, 1.9), gom('#4a5a78')); m.position.set(0, .0125, -.12); m.receiveShadow = true; f.add(m); }
    return { mueve(p) { const b = POSE[id](g, p); if (ba && b) ba.position.copy(b); }, saca() { g.remove(f); md?.forEach(d => d.parent.remove(d)); } };
  }
  const ritmo = t => { const x = (t / 3.1) % 1; return x < .52 ? .5 - .5 * Math.cos(x / .52 * Math.PI) : .5 + .5 * Math.cos((x - .52) / .48 * Math.PI); };
  let R, sc, cam, cv, per = {}, act, id0, giro = .7, vg = 0, ar = null;
  function init(c) {
    cv = c; R = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; sc = new T.Scene(); sc.add(new T.HemisphereLight('#f4f7ff', '#6d727c', 1.05)); const s = new T.DirectionalLight('#fff6ea', 3.1); s.position.set(-2.4, 4.4, 3); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -1.6, right: 1.6, top: 1.8, bottom: -1.4, near: 1, far: 9 }); s.shadow.normalBias = .02; s.shadow.radius = 4; const r = new T.DirectionalLight('#e6eeff', 2.6); r.position.set(3, 2.4, -3); sc.add(s, r);
    const f = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({ opacity: .2 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); cam = new T.PerspectiveCamera(27, 1, .1, 20);
    c.addEventListener('pointerdown', e => { ar = e.clientX; c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', e => { if (ar !== null) { giro -= (e.clientX - ar) * .012; ar = e.clientX; vg = 6; } }); ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => ar = null));
  }
  const NM = { cuad: 'Cuádriceps', glut: 'Glúteos', isq: 'Isquios', lum: 'Espalda baja', esp: 'Espalda', pecho: 'Pecho', core: 'Abdomen', hom: 'Hombros', bic: 'Bíceps', tri: 'Tríceps' }, PTO = { cuad: [7, .02, -.2, .075], isq: [7, .02, -.2, -.075], glut: [0, .165, -.03, -.05], lum: [1, .04, .02, -.09], esp: [1, .09, .22, -.1], pecho: [1, .08, .26, .11], core: [1, 0, .04, .1], hom: [3, .03, -.02, .03], bic: [3, .015, -.14, .045], tri: [3, .015, -.14, -.045] };
  const api = {
    E, arma, ritmo,
    pon(c, id, mu) { if (!R) init(c); const k = mu ? 'm' : 'h'; if (id0 === id + k) return; act?.a.saca(); if (act) sc.remove(act.g); const g = per[k] ||= Gente.crea({ m: mu, piel: '#aeb4bd', pelo: '#aeb4bd', rem: '#aeb4bd', pan: '#8f96a1', corto: true, zap: '#4c525c' }); g.h[2].children.forEach(q => { if (q.isMesh) q.visible = false; }); const sk = g.children.filter(q => q.isSkinnedMesh); if (sk[5]) sk[5].visible = false; sc.add(g); pinta(g, E[id].m); act = { g, id, a: arma(g, id, ['#22242a', '#8b8e95']) }; if (id0?.slice(0, -1) !== id) giro = { remo: 1, muerto: .85, banca: .95, plancha: 1.15, zancada: .95, curl: .6 }[id] ?? .6; if (['esp', 'isq'].includes(E[id].m[0])) giro = id === 'remo' ? 2.1 : 2.15; vg = 0; id0 = id + k; },
    dibuja(w, h, t, dt) { if (!act) return; const pr = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) { R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; } act.a.mueve(ritmo(t)); if (ar === null && (vg -= dt) <= 0) giro += Math.sin(t * .35) * dt * .22; const e = E[act.id], bajo = e.v > 1, up = act.id === 'hombro', d = up ? 5.9 : bajo ? 4.3 : 4.7, y = up ? 1.1 : bajo ? .52 : .92; cam.position.set(Math.sin(giro) * d, y + (bajo ? .95 : .55), Math.cos(giro) * d); cam.lookAt(0, y, bajo ? -.12 : 0); cam.fov = cam.aspect < 1.15 ? 32 : 27; cam.updateProjectionMatrix(); R.render(sc, cam); },
    /* dónde cae cada músculo en la pantalla, para señalarlo */
    marcas(w, h) { if (!act) return []; const g = act.g; return E[act.id].m.slice(0, 2).map(m => { const [i, x, y, z] = PTO[m], s = Math.cos(giro) * Math.sign(Math.sin(giro) || 1) >= 0 ? 1 : -1, j = i === 7 && s < 0 ? 10 : i === 3 && s < 0 ? 5 : i, p = V(m === 'glut' ? -x * s : i === 7 || i === 3 ? x * s : x, y, z); g.h[j].localToWorld(p).project(cam); return { m: NM[m], x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h }; }); }
  };
  return api;
})();
