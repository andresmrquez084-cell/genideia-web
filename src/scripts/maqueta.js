// Maqueta 3D de la portada. three.js se carga recién cuando la página ya se puede leer.
import { DEMOS } from './demos.js';
const THREE_URL = '/vendor/three-0.160.0.min.js';
const WA = 'https://wa.me/59892302941';
const LUGARES = [
  ['turnos', 'Estética', -10.5, -7.5], ['tienda', 'Comercio', 0, -11.5], ['socios', 'Gimnasio', 10.5, -7.5], ['genideia', 'GENIDEIA', 0, 0],
  ['pedidos', 'Distribuidora', -10.5, 5.5], ['viajes', 'Transporte', 0, 10.5], ['camaras', 'Hospedaje', 10.5, 5.5],
];
const root = document.querySelector('[data-maqueta]');
if (root) {
  const hero = root.parentElement, cv = root.querySelector('canvas'), labs = root.querySelector('.mq-labs'), pan = root.querySelector('.mq-pan');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let foco = null;
  labs.innerHTML = LUGARES.map((l) => `<button type="button" class="mq-l" data-id="${l[0]}">${l[1]}</button>`).join('');
  const cerrar = () => { const v = foco; foco = null; hero.classList.remove('foco'); pan.hidden = true; labs.querySelector(`[data-id="${v}"]`)?.focus({ preventScroll: true }); };
  const abrir = (id) => {
    foco = id; const d = DEMOS[id];
    pan.innerHTML = `<div class="mq-cab"><h2>${d ? d.titulo : 'Así trabajamos nosotros'}</h2><p>${d ? d.bajada : 'GENIDEIA funciona con los sistemas que construye.'}</p></div><div class="mq-z">${d ? '<div></div>' : '<ul class="mq-lista"><li><b>CRM comercial, en uso</b>Email, WhatsApp e Instagram en una ficha por empresa.</li><li><b>GENIDEIA OS, en desarrollo</b>Clientes, proyectos, diagnósticos y contratos.</li><li><b>Content OS, privado</b>Ideas, guiones y resultados de cada pieza.</li></ul>'}</div><div class="mq-pie"><small>${d ? 'Datos de ejemplo' : 'Se muestran en reunión'}</small><a class="px-btn p sm" href="${WA}" target="_blank" rel="noopener noreferrer">Quiero algo así</a></div><button type="button" class="mq-x">Volver</button>`;
    if (d) d.mount(pan.querySelector('.mq-z>div'));
    hero.classList.add('foco'); pan.hidden = false; pan.scrollTop = 0; pan.querySelector('.mq-x').onclick = cerrar; pan.focus({ preventScroll: true });
    if (innerWidth <= 980) scrollTo({ top: scrollY + pan.getBoundingClientRect().top - 88, behavior: quieto ? 'instant' : 'smooth' });
  };
  labs.querySelectorAll('button').forEach((b) => { b.onclick = () => abrir(b.dataset.id); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && foco) cerrar(); });
  const plano = () => root.classList.add('plano');
  const cargar = () => { const s = document.createElement('script'); s.src = THREE_URL; s.fetchPriority = 'high'; s.onload = () => { try { escena(window.THREE); } catch (e) { console.warn(e); plano(); } }; s.onerror = plano; document.head.append(s); };
  requestAnimationFrame(() => setTimeout(cargar, 60)); // el título ya se pintó; no espera imágenes ni fuentes

  function escena(T) {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 2, 700); S.fog = new T.Fog(0x0a0f1a, 58, 104);
    S.add(new T.HemisphereLight(0x9fd8ff, 0x04102a, 1.1));
    const k1 = new T.DirectionalLight(0xbfe6ff, 2.6); k1.position.set(-12, 22, 9); S.add(k1);
    const k2 = new T.DirectionalLight(0x007bff, 3.2); k2.position.set(16, 8, -14); S.add(k2);
    const nucleo = new T.PointLight(0x00c8ff, 260, 34, 1.7); nucleo.position.set(0, 5, 0); S.add(nucleo);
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
      turnos(t) { base(t); t.box('v', 0, .2, 0, 4.8, 2, 3.8); t.box('v', -.5, 2.2, -.2, 3.5, 1.7, 3.1); [-1.6, -.5, .6].forEach((x) => t.box('l', x, 2.65, 1.37, .62, .8, .04)); [-1.5, -.2].forEach((x) => t.box('a', x, .65, 1.92, 1, 1, .04)); t.box('l', 1.5, .2, 1.93, .85, 1.45, .04); t.box('c', 0, 1.82, 2.25, 4.9, .09, .95, .28); t.box('s', 0, .2, -.6, 3, .55, .6); },
      tienda(t) { base(t); t.box('v', 0, .2, 0, 5.2, 2.7, 3.6); t.box('l', -1, .5, 1.83, 2.6, 1.35, .04); t.box('a', 1.6, .2, 1.83, .95, 1.75, .04); for (let i = 0; i < 9; i++) t.box(i % 2 ? 's' : 'c', -2.3 + i * .575, 2.05, 2.25, .55, .09, 1.1, .32); t.box('c', 0, 2.9, 1.5, 5.3, .16, .5); [-1.9, -1.2, -.4].forEach((x, i) => t.cil('c', x, .22, .7, .2, .5 + i * .2)); t.box('a', .4, 3.05, 1.5, 2.2, .5, .12); },
      socios(t) { base(t); t.box('v', 0, .2, 0, 5.2, 3, 3.8); for (let i = 0; i < 4; i++) t.box(i === 3 ? 'l' : 'a', -1.88 + i * 1.25, .5, 1.93, 1, 2, .04); t.box('s', 0, 3.2, 0, 5.4, .22, 4); o.rotation.set(0, 0, 0); t.cil('c', 0, 2.8, 0, .1, 3.1, 0, Math.PI / 2); [-1.35, 1.35].forEach((x) => { t.cil('c', x, 4.22, 0, .82, .26, 0, Math.PI / 2); t.cil('a', x * .82, 4.24, 0, .55, .2, 0, Math.PI / 2); }); },
      genideia(t) { t.box('s', 0, -.02, 0, 6.6, .3, 6.6); t.box('a', 0, .29, 0, 5.4, .03, 5.4); t.box('s', 0, .3, 0, 4, .5, 4); for (let i = 0; i < 6; i++) { const w = 3 - i * .17; t.box('v', 0, .85 + i * 1.12, 0, w, .98, w); t.box('l', 0, .8 + i * 1.12, 0, w * .98, .05, w * .98); } t.box('l', 0, .8, 0, .5, 6.9, .5); t.cil('c', 0, 7.5, 0, .05, 1.7); },
      pedidos(t) { base(t, 7.4); t.box('v', 0, .2, -.4, 6.2, 2.2, 3.8); for (let i = 0; i < 4; i++) t.box('v', -2.32 + i * 1.55, 2.2, -.4, 1.5, .8, 3.8, 0, 0, .3); [-1.95, 0, 1.95].forEach((x, i) => t.box(i === 1 ? 'l' : 'a', x, .2, 1.53, 1.45, 1.5, .04)); [[-2.5, 2.25], [-1.7, 2.4], [2.3, 2.3]].forEach((q) => { t.box('c', q[0], .2, q[1], .66, .55, .66); t.box('c', q[0], .76, q[1], .5, .42, .5); }); [-2, -.9, .3, 1.5].forEach((x, i) => t.box('s', x, .2, -1, .8, .8 + i % 2 * .6, .8)); },
      viajes(t) { base(t, 7.4); t.box('v', -2.2, .2, -1.4, 2.4, 2.2, 2.2); t.box('c', -2.2, 2.4, -1.4, 2.6, .14, 2.4); t.box('l', -2.2, .7, -.28, 1.6, .7, .04); camion(t, -1.7, 1.2); camion(t, .3, .5); camion(t, 2.3, .5); [-.7, 1.3, 3.2].forEach((x) => t.box('a', x, .2, .5, .06, .02, 3)); },
      camaras(t) { base(t, 7); [[-1.7, -1.4], [1.6, -1.4], [-1.7, 1.5], [1.6, 1.5]].forEach((q, i) => { t.box('v', q[0], .2, q[1], 2, 1.2, 1.8); t.pir('v', q[0], 1.4, q[1], 2.1, 1); t.box(i % 3 ? 'l' : 'a', q[0] + .35, .55, q[1] + .92, .6, .5, .04); t.box('s', q[0] - .5, .2, q[1] + .92, .45, .9, .04); }); t.cil('c', 0, .2, 0, .07, 3.3); t.box('c', 0, 3.3, .3, .45, .4, .95, .25); t.cil('l', 0, 3.27, .8, .12, .1, Math.PI / 2 + .25); },
    };
    const mundo = new T.Group(), grupos = {}, blancos = [], halos = {};
    // resplandor suave (textura propia, sin postproceso)
    const cg = document.createElement('canvas'); cg.width = cg.height = 128; const x2 = cg.getContext('2d'), gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128); const tex = new T.CanvasTexture(cg);
    const luz = (c, op) => new T.MeshBasicMaterial({ map: tex, color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    const plano1 = new T.PlaneGeometry(1, 1);
    LUGARES.forEach(([id, , x, z]) => { const t = taller(); modelos[id](t); const g = t.armar(); g.position.set(x, 0, z); mundo.add(g); grupos[id] = g;
      const h = new T.Mesh(plano1, luz(0x0088ff, id === 'genideia' ? .75 : .42)); h.rotation.x = -Math.PI / 2; h.position.set(x, .05, z); h.scale.setScalar(id === 'genideia' ? 19 : 14); S.add(h); halos[id] = h;
      const b = new T.Mesh(CAJA, new T.MeshBasicMaterial({ visible: false })); b.position.set(x, id === 'genideia' ? 4 : 2, z); b.scale.set(7, id === 'genideia' ? 8 : 4.5, 6.4); b.userData.id = id; S.add(b); blancos.push(b); });
    const aro = new T.Mesh(new T.TorusGeometry(1.35, .07, 12, 64), mats.l), aro2 = new T.Mesh(new T.TorusGeometry(1.75, .025, 8, 72), mats.a); aro.position.y = aro2.position.y = 9.2; mundo.add(aro, aro2);
    S.add(mundo);
    // reflejo: la misma maqueta espejada debajo de un piso oscuro translúcido
    const reflejo = mundo.clone(); reflejo.scale.y = -1; reflejo.position.y = -.1; reflejo.children.slice(-2).forEach((q) => { q.visible = false; }); reflejo.traverse((q) => { q.renderOrder = -2; }); S.add(reflejo);
    // el piso se desvanece hacia los bordes para no cortar las luces del fondo
    const cf = document.createElement('canvas'); cf.width = cf.height = 256; const x3 = cf.getContext('2d'), gf = x3.createRadialGradient(128, 128, 0, 128, 128, 128); gf.addColorStop(0, '#fff'); gf.addColorStop(.32, '#fff'); gf.addColorStop(1, '#000'); x3.fillStyle = gf; x3.fillRect(0, 0, 256, 256); const fade = new T.CanvasTexture(cf);
    const piso = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshBasicMaterial({ color: 0x0a0f1a, transparent: true, opacity: .88, alphaMap: fade, depthWrite: false })); piso.rotation.x = -Math.PI / 2; piso.position.y = -.06; piso.renderOrder = -1; S.add(piso);
    const grilla = new T.GridHelper(120, 80, 0x0e4f93, 0x0c2a52); grilla.position.y = -.03; grilla.material.transparent = true; grilla.material.opacity = .34; S.add(grilla);
    // conexiones: rutas de luz con ángulos rectos entre el centro y cada rubro
    const rutas = LUGARES.filter((l) => l[0] !== 'genideia').map((l, i) => { const [, , x, z] = l; const pts = Math.abs(x) < 1 ? [[0, Math.sign(z) * 3.3], [0, z - Math.sign(z) * 3]] : [[Math.sign(x) * 3.3, Math.sign(z) * 1.6], [x * .5, Math.sign(z) * 1.6], [x * .5, z], [x - Math.sign(x) * 3.6, z]]; let largo = 0; const tr = pts.slice(1).map((b, j) => { const a = pts[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = new T.Mesh(CAJA, new T.MeshBasicMaterial({ color: 0x0a6fd6, transparent: true, opacity: .8 })); m.position.set((a[0] + b[0]) / 2, .02, (a[1] + b[1]) / 2); m.scale.set(Math.abs(b[0] - a[0]) + .1, .03, Math.abs(b[1] - a[1]) + .1); S.add(m); const r = { a, b, d, i: largo }; largo += d; return r; });
      const pul = [0, .5].map((f) => { const m = new T.Mesh(plano1, luz(0x7fe9ff, 1)); m.rotation.x = -Math.PI / 2; m.scale.setScalar(2.4); S.add(m); return { m, f: f + i * .13 }; }); return { id: l[0], tr, largo, pul }; });
    // polvo de luz
    const np = 260, pp = new Float32Array(np * 3); for (let i = 0; i < np; i++) { const q = Math.sin(i * 127.1) * 43758.5, w = Math.sin(i * 311.7) * 24634.6, e = Math.sin(i * 74.7) * 12345.6; pp[i * 3] = (q - Math.floor(q) - .5) * 60; pp[i * 3 + 1] = (w - Math.floor(w)) * 15; pp[i * 3 + 2] = (e - Math.floor(e) - .5) * 60; }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); const polvo = new T.Points(pg, new T.PointsMaterial({ color: 0x69d8ff, size: .11, map: tex, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false })); S.add(polvo);

    const ALTO = { genideia: 12.6, socios: 6, turnos: 4.1, tienda: 4.6, pedidos: 4.2, viajes: 3.8, camaras: 4.7 };
    let w = 1, h = 1, mx = 0, my = 0, hov = null, vis = true, ant = 0, t = 0;
    const cur = { x: 0, y: 1, z: 0, d: 88, az: .95, el: .62, ox: 0, oy: 0 }, met = {};
    const objetivo = () => { const mob = w <= 980; const al = h / w;
      if (foco) { const l = LUGARES.find((q) => q[0] === foco), g = foco === 'genideia'; Object.assign(met, { x: l[2], y: g ? 4.6 : 1.6, z: l[3], d: g ? 40 : 29, az: .62, el: .4, ox: mob ? 0 : .23, oy: mob ? .3 : .02 }); }
      else Object.assign(met, mob ? { x: 0, y: 1, z: 0, d: Math.min(190, 68 * al), az: .3, el: .8, ox: 0, oy: -.265 } : { x: 0, y: 1.5, z: 0, d: Math.max(72, 122 * al), az: .72, el: .5, ox: -.2, oy: -.01 }); };
    const v = new T.Vector3();
    const mide = () => { w = root.clientWidth; h = root.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; objetivo(); if (quieto || !cur.ok) { const d0 = met.d; Object.assign(cur, met); if (!quieto) { cur.d = d0 * 1.35; cur.az += .5; } cur.ok = 1; } };
    const ro = new ResizeObserver(mide); ro.observe(root); mide();
    const etiquetas = () => [...labs.children].forEach((b, i) => { const l = LUGARES[i]; v.set(l[2], w <= 980 && l[0] === 'genideia' ? 3 : ALTO[l[0]], l[3]).project(cam); const bw = b.offsetWidth, x = Math.min(w - bw - 8, Math.max(8, (v.x + 1) / 2 * w - bw / 2)); b.style.transform = `translate(${x.toFixed(1)}px,${((1 - v.y) / 2 * h - 18).toFixed(1)}px)`; b.classList.toggle('on', hov === l[0]); });
    const ray = new T.Raycaster(), pt = new T.Vector2(); const pega = (e) => { const r = cv.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); return ray.intersectObjects(blancos)[0]?.object.userData.id || null; };
    hero.addEventListener('click', (e) => { if (e.target.closest('a,button,.mq-pan')) return; if (foco) return cerrar(); const id = pega(e); if (id) abrir(id); });
    hero.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / w - .5; my = e.clientY / h - .5; hov = foco || e.target.closest('.hm-txt') ? null : e.target.dataset.id || pega(e); hero.style.cursor = hov ? 'pointer' : ''; });
    const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; }); io.observe(root);
    const paso = (ms) => { requestAnimationFrame(paso); if (!vis || document.hidden) return; const dt = Math.min(.05, (ms - ant) / 1000); ant = ms; if (!quieto) t += dt; objetivo(); const k = quieto ? 1 : 1 - Math.exp(-dt * 2.6); for (const q in met) cur[q] += (met[q] - cur[q]) * k;
      const az = cur.az + (quieto ? 0 : Math.sin(t * .16) * .07 + mx * .1), el = cur.el - (quieto ? 0 : my * .05);
      cam.position.set(cur.x + Math.sin(az) * Math.cos(el) * cur.d, cur.y + Math.sin(el) * cur.d, cur.z + Math.cos(az) * Math.cos(el) * cur.d); cam.lookAt(cur.x, cur.y, cur.z);
      S.fog.near = cur.d * .82; S.fog.far = cur.d * 1.6; cam.setViewOffset(w, h, cur.ox * w, cur.oy * h, w, h);
      aro.rotation.set(1.1, t * .7, 0); aro2.rotation.set(1.5, -t * .5, .4);
      for (const id in halos) { const a = id === hov || id === foco ? 1 : id === 'genideia' ? .7 + Math.sin(t * 1.4) * .08 : .36, m = halos[id].material; m.opacity += (a - m.opacity) * Math.min(1, dt * 7 + (quieto ? 1 : 0)); }
      rutas.forEach((r) => r.pul.forEach((p) => { const s = ((t * .16 + p.f) % 1) * r.largo, q = r.tr.find((y) => s <= y.i + y.d) || r.tr[r.tr.length - 1], f = (s - q.i) / q.d; p.m.position.set(q.a[0] + (q.b[0] - q.a[0]) * f, .09, q.a[1] + (q.b[1] - q.a[1]) * f); }));
      polvo.rotation.y = t * .012; nucleo.intensity = 250 + Math.sin(t * 1.4) * 50; etiquetas(); R.render(S, cam); if (!root.classList.contains('listo')) root.classList.add('listo'); };
    requestAnimationFrame(paso);
  }
}
