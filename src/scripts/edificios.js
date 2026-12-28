// Edificios de vidrio y luz para la maqueta de la portada.
let listo;
export const cargarThree = () => (listo ||= new Promise((ok, mal) => { const s = document.createElement('script'); s.src = '/vendor/three-0.160.0.min.js'; s.fetchPriority = 'high'; s.onload = () => ok(window.THREE); s.onerror = () => mal(new Error('No cargó la maqueta 3D')); document.head.append(s); }));

export function edificios(T) {
  // Cuatro materiales para todo: vidrio, sólido, ventana encendida y borde de luz.
  const mats = {
    v: new T.MeshPhysicalMaterial({ color: 0x1b5fae, metalness: .15, roughness: .16, transparent: true, opacity: .42, clearcoat: 1, clearcoatRoughness: .1, side: T.DoubleSide, depthWrite: false }),
    s: new T.MeshStandardMaterial({ color: 0x10284f, metalness: .55, roughness: .34 }),
    c: new T.MeshStandardMaterial({ color: 0xb9dcff, metalness: .25, roughness: .3 }),
    l: new T.MeshBasicMaterial({ color: 0xa8f1ff, toneMapped: false }), a: new T.MeshBasicMaterial({ color: 0x0a7cf0, toneMapped: false }),
  };
  const linea = new T.LineBasicMaterial({ color: 0x45d3ff, transparent: true, opacity: .62, blending: T.AdditiveBlending, depthWrite: false });
  const CAJA = new T.BoxGeometry(1, 1, 1), CIL = new T.CylinderGeometry(.5, .5, 1, 24), PIR = new T.ConeGeometry(.72, 1, 4), NUB = new T.IcosahedronGeometry(.5, 1);
  const o = new T.Object3D();
  // Junta todas las piezas de un edificio en pocas mallas para que ande fluido en celular.
  const taller = () => { const p = { v: [], s: [], c: [], l: [], a: [], e: [] };
    const pieza = (m, g, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, borde = true) => { o.position.set(x, y + h / 2, z); o.scale.set(w, h, d); o.rotation.set(rx, ry, rz); o.updateMatrix(); p[m].push(g.toNonIndexed().applyMatrix4(o.matrix)); if (borde && m !== 'l' && m !== 'a') p.e.push(new T.EdgesGeometry(g, 24).applyMatrix4(o.matrix)); };
    return { box: (m, ...a) => pieza(m, CAJA, ...a), cil: (m, x, y, z, r, h, rx, rz) => pieza(m, CIL, x, y, z, r * 2, h, r * 2, rx, 0, rz, false), pir: (m, x, y, z, w, h) => pieza(m, PIR, x, y, z, w, h, w, 0, Math.PI / 4), nub: (m, x, y, z, r) => pieza(m, NUB, x, y, z, r, r, r, 0, 0, 0, false),
      armar() { const g = new T.Group(); for (const k in p) { if (!p[k].length) continue; const n = p[k].reduce((t, q) => t + q.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let i = 0; p[k].forEach((q) => { P.set(q.attributes.position.array, i * 3); if (q.attributes.normal) N.set(q.attributes.normal.array, i * 3); i += q.attributes.position.count; }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); g.add(k === 'e' ? new T.LineSegments(G, linea) : new T.Mesh(G, mats[k])); } return g; } }; };
  const base = (t, w = 7, d = 6) => { t.box('s', 0, -.02, 0, w, .22, d); };
  const camion = (t, x, z, k = 1) => { t.box('c', x, .3 * k, z - .35 * k, .95 * k, 1.05 * k, 1.9 * k); t.box('s', x, .3 * k, z + .98 * k, .9 * k, .82 * k, .66 * k); t.box('l', x, .72 * k, z + 1.32 * k, .7 * k, .26 * k, .03); [-.28, .28].forEach((q) => t.box('l', x + q * k, .4 * k, z + 1.33 * k, .16 * k, .09 * k, .04)); };
  const modelos = {
    consultorio(t) { base(t); t.box('v', 0, .2, 0, 4.8, 2, 3.8); t.box('v', -.5, 2.2, -.2, 3.5, 1.7, 3.1); [-1.6, -.5, .6].forEach((x) => t.box('l', x, 2.65, 1.37, .62, .8, .04)); [-1.5, -.2].forEach((x) => t.box('a', x, .65, 1.92, 1, 1, .04)); t.box('l', 1.5, .2, 1.93, .85, 1.45, .04); t.box('c', 0, 1.82, 2.25, 4.9, .09, .95, .28); t.box('s', 0, .2, -.6, 3, .55, .6); },
    local(t) { base(t); t.box('v', 0, .2, 0, 5.2, 2.7, 3.6); t.box('l', -1, .5, 1.83, 2.6, 1.35, .04); t.box('a', 1.6, .2, 1.83, .95, 1.75, .04); for (let i = 0; i < 9; i++) t.box(i % 2 ? 's' : 'c', -2.3 + i * .575, 2.05, 2.25, .55, .09, 1.1, .32); t.box('c', 0, 2.9, 1.5, 5.3, .16, .5); [-1.9, -1.2, -.4].forEach((x, i) => t.cil('c', x, .22, .7, .2, .5 + i * .2)); t.box('a', .4, 3.05, 1.5, 2.2, .5, .12); },
    gimnasio(t) { base(t); t.box('v', 0, .2, 0, 5.2, 3, 3.8); for (let i = 0; i < 4; i++) t.box(i === 3 ? 'l' : 'a', -1.88 + i * 1.25, .5, 1.93, 1, 2, .04); t.box('s', 0, 3.2, 0, 5.4, .22, 4); o.rotation.set(0, 0, 0); t.cil('c', 0, 2.8, 0, .1, 3.1, 0, Math.PI / 2); [-1.35, 1.35].forEach((x) => { t.cil('c', x, 4.22, 0, .82, .26, 0, Math.PI / 2); t.cil('a', x * .82, 4.24, 0, .55, .2, 0, Math.PI / 2); }); },
    genideia(t) { t.box('s', 0, -.02, 0, 6.6, .3, 6.6); t.box('a', 0, .29, 0, 5.4, .03, 5.4); t.box('s', 0, .3, 0, 4, .5, 4); for (let i = 0; i < 6; i++) { const w = 3 - i * .17; t.box('v', 0, .85 + i * 1.12, 0, w, .98, w); t.box('l', 0, .8 + i * 1.12, 0, w * .98, .05, w * .98); } t.box('l', 0, .8, 0, .5, 6.9, .5); t.cil('c', 0, 7.5, 0, .05, 1.7); },
    galpon(t) { base(t, 7.4); t.box('v', 0, .2, -.4, 6.2, 2.2, 3.8); for (let i = 0; i < 4; i++) t.box('v', -2.32 + i * 1.55, 2.2, -.4, 1.5, .8, 3.8, 0, 0, .3); [-1.95, 0, 1.95].forEach((x, i) => t.box(i === 1 ? 'l' : 'a', x, .2, 1.53, 1.45, 1.5, .04)); [[-2.5, 2.25], [-1.7, 2.4], [2.3, 2.3]].forEach((q) => { t.box('c', q[0], .2, q[1], .66, .55, .66); t.box('c', q[0], .76, q[1], .5, .42, .5); }); [-2, -.9, .3, 1.5].forEach((x, i) => t.box('s', x, .2, -1, .8, .8 + i % 2 * .6, .8)); },
    camiones(t) { base(t, 7.4); t.box('v', -2.2, .2, -1.4, 2.4, 2.2, 2.2); t.box('c', -2.2, 2.4, -1.4, 2.6, .14, 2.4); t.box('l', -2.2, .7, -.28, 1.6, .7, .04); camion(t, -1.7, 1.2); camion(t, .3, .5); camion(t, 2.3, .5); [-.7, 1.3, 3.2].forEach((x) => t.box('a', x, .2, .5, .06, .02, 3)); },
    estudio(t) { base(t, 7); t.box('s', 0, .2, 0, 5.6, .3, 4.4); t.box('s', 0, .5, 0, 5.2, .25, 4); t.box('v', 0, .75, -.5, 4, 2.3, 2.6); [-2, -1.2, -.4, .4, 1.2, 2].forEach((x) => t.cil('c', x, .75, 1.5, .17, 2.3)); t.box('l', 0, .75, .85, .9, 1.7, .04); [-1.35, 1.35].forEach((x) => t.box('a', x, 1.1, .85, .8, 1.2, .04)); t.box('c', 0, 3.05, 0, 5.3, .22, 4.1); [[4.6, 0], [3.2, .34], [1.7, .68]].forEach((q) => t.box('v', 0, 3.27 + q[1], 0, q[0], .34, 3.8)); },
  };
  // resplandor suave (textura propia, sin postproceso)
  const cg = document.createElement('canvas'); cg.width = cg.height = 128; const x2 = cg.getContext('2d'), gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128); const tex = new T.CanvasTexture(cg);
  const luz = (c, op) => new T.MeshBasicMaterial({ map: tex, color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  return { mats, CAJA, taller, modelos, tex, luz };
}
