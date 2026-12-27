// "Armá tu sistema": el visitante pone su negocio, su rubro y lo que lo complica; la maqueta y las demos se arman con eso.
// Nada de lo que escribe se guarda ni se envía: solo viaja si toca el botón de WhatsApp.
import { RUBROS, PROBLEMAS } from '../data/arma.js';
import { SISTEMAS, montar } from './sistemas.js';
import { cargarThree, edificios } from './edificios.js';
const root = document.querySelector('[data-arma]');
if (root) {
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = { nombre: '', rubro: root.dataset.rubro || 'tienda', prob: ['mensajes'], ver: 'rubro' };
  const rub = () => RUBROS.find((r) => r.id === st.rubro), nom = () => st.nombre.trim() || 'Tu negocio';
  let escena3d = null;

  // ---- qué sistema y qué módulo resuelve cada cosa, según el rubro
  const on = (r, s, f) => r.querySelectorAll(s).forEach((x) => { x.onclick = () => f(x); });
  const resuelve = (id) => { const r = st.rubro, R = rub(); if (id === 'rubro') return [R.sis, SISTEMAS[R.sis].ini];
    return { mensajes: r === 'pedidos' ? ['pedidos', 'wa'] : ['asistente', 'chat'], agenda: r === 'socios' ? ['socios', 'act'] : ['asistente', 'agenda'], stock: ['ventas', 'productos'], cobros: r === 'socios' ? ['socios', 'pagos'] : ['clientes', 'cobrar'],
      tablero: { socios: ['socios', 'centro'], viajes: ['viajes', 'uni'], camaras: ['camaras', 'resumen'], pedidos: ['pedidos', 'inf'], genideia: ['crm', 'hoy'] }[r] || ['ventas', 'resumen'] }[id]; };

  const pinta = (demo = true) => {
    $$('[data-rub]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rub === st.rubro)));
    $$('[data-prob]').forEach((b) => b.setAttribute('aria-pressed', String(st.prob.includes(b.dataset.prob))));
    $('.as-placa').textContent = nom(); $('.as-tit').textContent = st.nombre.trim() ? `El sistema de ${nom()}` : 'Tu sistema';
    const act = PROBLEMAS.filter((p) => st.prob.includes(p.id)); if (!st.prob.includes(st.ver)) st.ver = 'rubro';
    $('.as-tabs').innerHTML = [{ id: 'rubro', n: rub().n }, ...act].map((p) => `<button type="button" data-ver="${p.id}" aria-pressed="${p.id === st.ver}">${p.n}</button>`).join('');
    on(root, '[data-ver]', (b) => { st.ver = b.dataset.ver; pinta(); root.querySelector(`[data-ver="${st.ver}"]`).focus({ preventScroll: true }); });
    const [sis, vista] = resuelve(st.ver), Z = SISTEMAS[sis], z = $('.as-z');
    $('.as-sub').textContent = Z.resumen; $('.as-org').textContent = `Sector: ${Z.origen}. Datos de ejemplo.`;
    if (demo) { z.innerHTML = '<div></div>'; montar(z.firstChild, sis, { marca: st.nombre.trim() ? nom() : '', vista, variante: st.rubro === 'viajes' ? 'taller' : 'salud' }); }
    const msg = `Hola Andrés, armé mi sistema en la web.\n${st.nombre.trim() ? `Negocio: ${nom()}\n` : ''}Rubro: ${rub().n}\n${act.length ? `Lo que me complica: ${act.map((x) => x.p.toLowerCase()).join(', ')}.\n` : ''}Quiero verlo sobre mi caso.`;
    $('.as-msg').textContent = msg; $('.as-wa').href = 'https://wa.me/59892302941?text=' + encodeURIComponent(msg);
    escena3d?.();
  };
  let tn; $('#as-n').addEventListener('input', (e) => { st.nombre = e.target.value.slice(0, 24); $('.as-placa').textContent = nom(); clearTimeout(tn); tn = setTimeout(() => { pinta(false); const m = $('.si-marca'); if (m) m.textContent = st.nombre.trim() ? nom() : SISTEMAS[resuelve(st.ver)[0]].origen; }, 180); });
  $('form').addEventListener('submit', (e) => { e.preventDefault(); document.activeElement?.blur(); });
  on(root, '[data-rub]', (b) => { st.rubro = b.dataset.rub; st.ver = 'rubro'; pinta(); });
  on(root, '[data-prob]', (b) => { const id = b.dataset.prob; if (st.prob.includes(id)) st.prob = st.prob.filter((x) => x !== id); else { st.prob.push(id); st.ver = id; } pinta(); });
  pinta();

  // ---- maqueta: se carga cuando la sección está por aparecer
  const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); cargarThree().then(escena).catch((x) => { console.warn(x); root.classList.add('plano'); }); }, { rootMargin: '500px' }); io.observe(root);

  function escena(T) {
    const caja = $('.as-esc'), cv = $('.as-esc canvas'), labs = $('.as-labs');
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 2, 300), AZ = .5;
    S.add(new T.HemisphereLight(0x9fd8ff, 0x04102a, 1.1)); const k1 = new T.DirectionalLight(0xbfe6ff, 2.6); k1.position.set(-12, 22, 9); S.add(k1); const k2 = new T.DirectionalLight(0x007bff, 3); k2.position.set(16, 8, -14); S.add(k2);
    const { mats, CAJA, taller, modelos, luz } = edificios(T), plano1 = new T.PlaneGeometry(1, 1);
    const halo = new T.Mesh(plano1, luz(0x0088ff, .8)); halo.rotation.x = -Math.PI / 2; halo.scale.setScalar(24); S.add(halo);
    const gr = new T.GridHelper(60, 40, 0x0e4f93, 0x0c2a52); gr.position.y = -.05; gr.material.transparent = true; gr.material.opacity = .3; S.add(gr);
    // cartel con el nombre del negocio
    const cc = document.createElement('canvas'); cc.width = 1280; cc.height = 256; const cx = cc.getContext('2d'), ct = new T.CanvasTexture(cc); ct.anisotropy = 8;
    const cartel = new T.Mesh(new T.PlaneGeometry(9, 1.8), new T.MeshBasicMaterial({ map: ct, transparent: true, toneMapped: false, depthTest: false })); cartel.renderOrder = 5; S.add(cartel);
    let ult = null; const rotulo = () => { const n = nom(); if (n === ult) return; ult = n; let f = 132; cx.clearRect(0, 0, 1280, 256); do { cx.font = `700 ${f}px Montserrat, Poppins, sans-serif`; f -= 4; } while (cx.measureText(n).width > 1120 && f > 40); const w = cx.measureText(n).width + 110; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = 'rgba(6,18,38,.86)'; cx.strokeStyle = '#19c4ff'; cx.lineWidth = 5; cx.shadowColor = '#00a8ff'; cx.shadowBlur = 26; cx.beginPath(); cx.roundRect(640 - w / 2, 40, w, 176, 44); cx.fill(); cx.stroke(); cx.shadowBlur = 22; cx.fillStyle = '#fff'; cx.fillText(n, 640, 132); ct.needsUpdate = true; };
    document.fonts?.ready.then(() => { ult = null; rotulo(); });
    // módulos: uno por problema, en arco delante del edificio
    const icono = {
      mensajes(t) { t.box('v', 0, .75, 0, 2, 1.2, .5); t.box('c', -.55, .45, 0, .4, .4, .3, 0, 0, .7); [-.5, 0, .5].forEach((x) => t.box('l', x, 1.25, .28, .24, .24, .06)); },
      agenda(t) { t.box('v', 0, .4, 0, 1.8, 1.7, .4); t.box('a', 0, 1.7, .05, 1.8, .4, .42); for (let i = 0; i < 6; i++) t.box(i === 3 ? 'l' : 'c', -.52 + (i % 3) * .52, .62 + (i > 2 ? .52 : 0), .22, .3, .3, .05); },
      stock(t) { t.box('c', -.5, .3, 0, .9, .8, .9); t.box('v', .52, .3, 0, .9, .8, .9); t.box('v', 0, 1.12, 0, .9, .8, .9); t.box('l', 0, 1.42, .46, .5, .16, .03); },
      cobros(t) { [0, 1, 2, 3].forEach((i) => t.cil(i % 2 ? 'a' : 'c', -.4, .3 + i * .27, 0, .62, .22)); t.cil('l', .62, .85, .1, .66, .14, Math.PI / 2, 0); t.cil('s', .62, .88, .19, .46, .1, Math.PI / 2, 0); },
      tablero(t) { [[-.7, .7], [0, 1.25], [.7, 1.8]].forEach(([x, h], i) => t.box(i === 2 ? 'l' : i ? 'a' : 'c', x, .3, 0, .46, h, .46)); },
    };
    const mods = PROBLEMAS.map((p, i) => { const an = AZ + (i - 2) * .74, x = Math.sin(an) * 7.6, z = Math.cos(an) * 7.6, g = new T.Group(), b = taller(); b.box('s', 0, 0, 0, 2.6, .24, 2.2); const base = b.armar(); base.position.set(x, 0, z); base.rotation.y = an; S.add(base);
      const t = taller(); icono[p.id](t); g.add(t.armar()); g.position.set(x, 0, z); g.rotation.y = an; S.add(g); const h = new T.Mesh(plano1, luz(0x00b4ff, 0)); h.rotation.x = -Math.PI / 2; h.position.set(x, .06, z); h.scale.setScalar(6); S.add(h);
      const L = 7.6 - 3.4, v = new T.Mesh(CAJA, new T.MeshBasicMaterial({ color: 0x19a8ff, transparent: true, opacity: .1 })); v.position.set(Math.sin(an) * (3.4 + L / 2 - .6), .02, Math.cos(an) * (3.4 + L / 2 - .6)); v.rotation.y = an; v.scale.set(.09, .03, L - 1); S.add(v); const pu = new T.Mesh(plano1, luz(0x9ff0ff, 0)); pu.rotation.x = -Math.PI / 2; pu.scale.setScalar(1.7); S.add(pu);
      const l = document.createElement('button'); l.type = 'button'; l.className = 'mq-l'; l.textContent = p.n; l.onclick = () => { st.ver = p.id; pinta(); }; labs.append(l); return { id: p.id, an, x, z, g, h, v, pu, l, e: 0, f: i * .21 }; });
    const ALTO = { genideia: 9.4, socios: 6.2, turnos: 4.9, tienda: 4.9, pedidos: 4.4, viajes: 4, camaras: 4.6 }; const hechos = {}; let ed = null, esc0 = 0, w = 1, h = 1, vis = true, ant = 0, t = 0, mx = 0, alto = 5;
    escena3d = () => { rotulo(); const id = st.rubro; if (ed !== hechos[id] || !ed) { if (ed) S.remove(ed); if (!hechos[id]) { const x = taller(); modelos[id](x); hechos[id] = x.armar(); } ed = hechos[id]; S.add(ed); esc0 = quieto ? 1 : 0; } };
    escena3d();
    const mide = () => { w = caja.clientWidth; h = caja.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }; new ResizeObserver(mide).observe(caja); mide();
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(caja); caja.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mx = e.offsetX / w - .5; });
    const v3 = new T.Vector3(), ease = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
    const paso = (ms) => { requestAnimationFrame(paso); if (!vis || document.hidden) return; const dt = Math.min(.05, (ms - ant) / 1000); ant = ms; if (!quieto) t += dt; const k = quieto ? 1 : 1 - Math.exp(-dt * 4);
      esc0 = Math.min(1, esc0 + dt * 1.7); const q = Math.max(.001, ease(esc0)); const f = st.rubro === 'genideia' ? .74 : 1; ed.scale.set(f, q * f, f); alto += (ALTO[st.rubro] * (f < 1 ? .92 : 1) - alto) * k;
      const D = Math.max(35, 47 / cam.aspect * 1.04), az = AZ + (quieto ? 0 : Math.sin(t * .3) * .1 + mx * .16); cam.position.set(Math.sin(az) * Math.cos(.46) * D, 2.2 + Math.sin(.46) * D, Math.cos(az) * Math.cos(.46) * D); cam.lookAt(0, 2.2, 0);
      cartel.position.set(0, alto + .9 + (quieto ? 0 : Math.sin(t * 1.2) * .08), 0); cartel.quaternion.copy(cam.quaternion);
      mods.forEach((m, i) => { const a = st.prob.includes(m.id) ? 1 : 0; m.e += (a - m.e) * k; m.g.scale.setScalar(Math.max(.001, m.e)); m.g.position.y = (1 - m.e) * 2.5; m.g.visible = m.e > .02; m.h.material.opacity = m.e * (m.id === st.ver ? .95 : .4); m.v.material.opacity = .1 + m.e * .8; const s = quieto ? .5 : (t * .42 + m.f) % 1, r = 6.4 - s * 3; m.pu.position.set(Math.sin(m.an) * r, .1, Math.cos(m.an) * r); m.pu.material.opacity = m.e * Math.sin(s * Math.PI);
        v3.set(m.x, 3.1, m.z).project(cam); const bw = m.l.offsetWidth; m.l.style.transform = `translate(${Math.min(w - bw - 4, Math.max(4, (v3.x + 1) / 2 * w - bw / 2)).toFixed(1)}px,${((1 - v3.y) / 2 * h - 16).toFixed(1)}px)`; m.l.style.visibility = m.e > .5 && (w > 520 || m.id === st.ver) ? 'visible' : 'hidden'; m.l.classList.toggle('on', m.id === st.ver); });
      R.render(S, cam); caja.classList.add('listo'); };
    requestAnimationFrame(paso);
  }
}
