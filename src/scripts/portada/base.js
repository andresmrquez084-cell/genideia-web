// Portada del inicio: escena, luces de estudio, arrastre con inercia y pie con el rubro.
import { SECTORES, captura } from '../../data/prototipos';
// three.js se carga recién cuando la página ya se puede leer.
let listo;
const cargarThree = () => (listo ||= new Promise((ok, mal) => { const s = document.createElement('script'); s.src = '/vendor/three-0.160.0.min.js'; s.fetchPriority = 'high'; s.onload = () => ok(window.THREE); s.onerror = () => mal(new Error('No cargó la portada 3D')); document.head.append(s); }));
export const RUBROS = SECTORES.map((s) => ({ n: s.n, href: s.href, img: captura(s.l[0]) + '.webp' }));
const mod = (a, n) => ((a % n) + n) % n;
export const N = RUBROS.length, suave = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10)), mez = (a, b, k) => a + (b - a) * k, azar = (i) => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };

export function portada(armar) {
  const root = document.querySelector('[data-portada]'); if (!root) return; const hero = root.parentElement, cv = root.querySelector('canvas'), pie = hero.querySelector('.pp');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, inicio = N - 1;
  pie.innerHTML = `<div class="pp-n"><button type="button" class="pp-f" data-d="-1" aria-label="Rubro anterior"><svg viewBox="0 0 24 24"><path d="M14.500 5.500 8 12l6.500 6.500"/></svg></button><p aria-live="polite"></p><button type="button" class="pp-f" data-d="1" aria-label="Rubro siguiente"><svg viewBox="0 0 24 24"><path d="M9.500 5.500 16 12l-6.500 6.500"/></svg></button><a class="pp-a">Probar el sistema</a></div><div class="pp-b">${RUBROS.map((r, i) => `<button type="button" data-i="${i}" aria-label="${r.n}"><i></i></button>`).join('')}</div>`;
  const nom = pie.querySelector('p'), link = pie.querySelector('a'), bar = [...pie.querySelectorAll('.pp-b button')];
  // e.p: posición continua (1 = un rubro); e.giro: arrastre en curso
  const e = { p: inicio, v: 0, meta: inicio, pausa: 13, giro: 0, mx: 0, my: 0, tx: 0, ty: 0, sel: inicio, t: 0, dt: 0, w: 1, h: 1, mob: false, quieto, px: 0, py: 0, dentro: false };
  let espera = 0, tomado = null, cambio = () => {};
  const pone = (k) => { e.meta = k; const i = mod(k, N); if (i === e.sel && nom.textContent) return; e.sel = i; nom.textContent = RUBROS[i].n; link.href = RUBROS[i].href; bar.forEach((b, j) => b.classList.toggle('on', j === i)); cambio(i); };
  pie.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; espera = -6; if (b.dataset.d) pone(e.meta + +b.dataset.d); else { let d = mod(+b.dataset.i - mod(e.meta, N), N); if (d > N / 2) d -= N; pone(e.meta + d); } });
  hero.addEventListener('pointerdown', (ev) => { if (ev.button || ev.target.closest('a,button')) return; tomado = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, p: e.p, ux: ev.clientX, ut: performance.now(), v: 0, m: 0 }; });
  addEventListener('pointermove', (ev) => { const r = cv.getBoundingClientRect(); e.px = (ev.clientX - r.left) / r.width * 2 - 1; e.py = 1 - (ev.clientY - r.top) / r.height * 2; e.dentro = ev.pointerType === 'mouse' && ev.clientY < r.bottom && !ev.target.closest?.('.hm-txt,.pp,header'); if (ev.pointerType === 'mouse') { e.tx = e.px; e.ty = e.py; }
    if (!tomado || ev.pointerId !== tomado.id) return; const dx = ev.clientX - tomado.x; if (!tomado.m && Math.abs(dx) > 6) { tomado.m = 1; hero.classList.add('agarra'); getSelection()?.removeAllRanges(); }
    if (tomado.m) { const ah = performance.now(), dtt = Math.max(1, ah - tomado.ut); tomado.v = mez(tomado.v, (ev.clientX - tomado.ux) / dtt, .4); tomado.ux = ev.clientX; tomado.ut = ah; e.giro = dx / (e.mob ? 230 : 380); } }, { passive: true });
  const suelta = () => { if (!tomado) return; const q = tomado; tomado = null; hero.classList.remove('agarra'); if (!q.m) return; espera = -5; const tiro = e.giro + q.v * (e.mob ? .5 : .35), pasos = Math.max(-2, Math.min(2, Math.round(-tiro * 1.25))); e.vuelve = e.giro; e.giro = 0; pone(e.meta + pasos); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  hero.addEventListener('dragstart', (ev) => ev.preventDefault());
  addEventListener('keydown', (ev) => { if (!hero.contains(document.activeElement) || !/^Arrow(Left|Right)$/.test(ev.key)) return; espera = -6; pone(e.meta + (ev.key === 'ArrowRight' ? 1 : -1)); });

  pone(inicio);
  requestAnimationFrame(() => setTimeout(() => cargarThree().then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 400); S.environment = estudio(T, R);
    const x = armar({ T, R, S, cam, e, halo: halo(T) }); cambio = (i) => x.cambia(i); cambio(e.sel);
    const mide = () => { e.w = root.clientWidth; e.h = root.clientHeight; e.mob = e.w <= 980; R.setSize(e.w, e.h, false); cam.aspect = e.w / e.h; cam.updateProjectionMatrix(); x.mide?.(); }; new ResizeObserver(mide).observe(root); mide();
    let vis = true, ant = performance.now(); new IntersectionObserver((q) => { vis = q[0].isIntersecting; }).observe(root);
    const paso = (ms) => { requestAnimationFrame(paso); if (!vis || document.hidden) { ant = ms; return; } const dt = Math.min(.04, (ms - ant) / 1000); ant = ms; e.dt = dt; e.t += dt;
      if (!quieto && !tomado?.m && !e.espera) { espera += dt; if (espera > e.pausa) { espera = 0; pone(e.meta + 1); } } bar.forEach((b, j) => b.firstChild.style.setProperty('--k', j === e.sel ? Math.max(0, Math.min(1, espera / e.pausa)) : 0));
      // resorte amortiguado: llega sin rebotar ni sacudirse
      if (!tomado?.m) { const w = 5.2, d = e.meta - e.p; e.v += (w * w * d - 2 * w * e.v) * dt; e.p += e.v * dt; if (quieto) { e.p = e.meta; e.v = 0; } }
      const k = 1 - Math.exp(-dt * 4); e.mx += (e.tx - e.mx) * k; e.my += (e.ty - e.my) * k; if (e.vuelve) e.vuelve *= Math.exp(-dt * 6);
      x.paso(dt); R.render(S, cam); if (!root.classList.contains('listo')) root.classList.add('listo'); };
    R.compile(S, cam); requestAnimationFrame(paso);
  }).catch((er) => { // sin 3D queda la captura de cada sistema, con los mismos controles
    console.warn(er); const im = document.createElement('img'); im.alt = ''; root.append(im); root.classList.add('plano'); cambio = (i) => { im.src = RUBROS[i].img; }; cambio(e.sel); }), 60));
}
// Luces de estudio para que vidrio y metal tengan reflejos reales, sin archivos extra.
function estudio(T, R) { const s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x050b18, side: T.BackSide })).translateY(0)); s.children[0].scale.setScalar(40);
  [[0xffffff, 9, 0, 14, 4, 12, .3, 7], [0x8fdcff, 7, -15, 4, 5, .3, 11, 9], [0x007bff, 9, 15, 2, -4, .3, 12, 9], [0x00c8ff, 5, 0, 3, -16, 16, 5, .3], [0xffffff, 3, 6, 7, 16, 5, 3, .3], [0x0a3f8f, 2, 0, -13, 0, 20, .3, 20]].forEach(([c, k, x, y, z, a, b, d]) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.scale.set(a, b, d); s.add(m); });
  const p = new T.PMREMGenerator(R), r = p.fromScene(s, .03).texture; p.dispose(); return r; }
function halo(T) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.32)'); g.addColorStop(.7, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new T.CanvasTexture(c), pl = new T.PlaneGeometry(1, 1);
  return (col, op, w, h = w) => { const m = new T.Mesh(pl, new T.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.scale.set(w, h, 1); return m; }; }
// Rectángulo de puntas redondas, con espesor y canto suave.
export function losa(T, w, h, r, d, bis = .04) { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); if (!d) return new T.ShapeGeometry(s, 10); const g = new T.ExtrudeGeometry(s, { depth: d - bis * 2, bevelSize: bis, bevelThickness: bis, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(d - bis * 2) / 2); return g; }
export function cara(T, w, h, r) { const g = losa(T, w, h, r, 0), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
