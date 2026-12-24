// Arco 3D de proyectos. Solo dibuja mientras algo se mueve.
const root = document.querySelector('[data-sala]');
if (root) {
  root.classList.add('js');
  const esc = root.querySelector('.sp-s'), nro = root.querySelector('[data-n]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const its = [...root.querySelectorAll('.sp-p')].map((el) => ({ el, id: el.dataset.id, cat: el.dataset.cat, idx: 0, to: 0, a: 1 }));
  let lista = its, meta = 0, pos = 0, corre = 0, auto = !quieto, w = 0, arr = null, movido = false;
  const mod = (a, n) => ((a % n) + n) % n;
  const gira = () => lista.length > 8; // con pocos proyectos el arco tiene principio y fin
  const dist = (i, p) => { const n = lista.length, d = i - p; return gira() ? mod(d + n / 2, n) - n / 2 : d; };
  const dibujar = () => {
    const paso = w < 420 ? 30 : 27, R = w * (w < 420 ? 2.02 : 2.35);
    its.forEach((t) => {
      const d = dist(t.idx, pos), th = Math.max(-80, Math.min(80, d * paso)) * Math.PI / 180, c = Math.max(0, 1 - Math.abs(d));
      const ver = t.a > .02 && Math.abs(d) < 2.75;
      t.el.style.visibility = ver ? '' : 'hidden'; if (!ver) return;
      t.el.style.transform = `translate3d(${(Math.sin(th) * R).toFixed(1)}px,0,${((1 - Math.cos(th)) * R * .62 - 210 + c * 210).toFixed(1)}px) rotateY(${(-th * 52).toFixed(2)}deg)`;
      t.el.style.opacity = (t.a * Math.min(1, (2.75 - Math.abs(d)) * 1.6)).toFixed(3);
      t.el.style.filter = `brightness(${(.5 + c * .5).toFixed(3)})`;
    });
  };
  const marcar = () => {
    const act = lista[mod(Math.round(meta), lista.length)];
    its.forEach((t) => { const on = t === act; t.el.classList.toggle('on', on); t.el.tabIndex = lista.includes(t) ? 0 : -1; });
    root.querySelectorAll('[data-ficha]').forEach((f) => f.classList.toggle('on', f.dataset.ficha === act.id));
    nro.textContent = `${lista.indexOf(act) + 1} de ${lista.length}`;
  };
  const tic = () => {
    const k = quieto ? 1 : .11; let vivo = !!arr;
    pos += (meta - pos) * k; if (Math.abs(meta - pos) > .001) vivo = true; else pos = meta;
    its.forEach((t) => { const a = lista.includes(t) ? 1 : 0; t.idx += (t.to - t.idx) * k; t.a += (a - t.a) * k; if (Math.abs(t.to - t.idx) > .002 || Math.abs(a - t.a) > .005) vivo = true; else { t.idx = t.to; t.a = a; } });
    dibujar(); corre = vivo ? requestAnimationFrame(tic) : 0;
  };
  const mover = () => { if (!corre) corre = requestAnimationFrame(tic); };
  const ir = (n) => { meta = gira() ? n : Math.max(0, Math.min(lista.length - 1, n)); marcar(); mover(); };
  const irA = (id) => { let i = lista.findIndex((t) => t.id === id); if (i < 0) { filtrar('Todos'); i = lista.findIndex((t) => t.id === id); } if (i >= 0) ir(meta + dist(i, meta)); };
  const filtrar = (c) => {
    const act = lista[mod(Math.round(meta), lista.length)]?.id;
    lista = its.filter((t) => c === 'Todos' || t.cat === c); lista.forEach((t, i) => { t.to = i; });
    root.querySelectorAll('[data-cat][aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === c)));
    const i = Math.max(0, lista.findIndex((t) => t.id === act)); pos = meta = i; marcar(); mover();
  };
  root.querySelectorAll('.sp-f button').forEach((b) => { b.onclick = () => { auto = false; filtrar(b.dataset.cat); }; });
  root.querySelectorAll('[data-paso]').forEach((b) => { b.onclick = () => { auto = false; const n = Math.round(meta) + +b.dataset.paso; ir(gira() ? n : mod(n, lista.length)); }; });
  const mostrar = (id) => { auto = false; irA(id); scrollTo({ top: root.getBoundingClientRect().top + scrollY - 90, behavior: quieto ? 'instant' : 'smooth' }); };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) mostrar(b.dataset.ir); });
  its.forEach((t) => { t.el.onclick = (e) => { if (movido && e.detail) return; auto = false; irA(t.id); }; });
  esc.addEventListener('pointerdown', (e) => { if (e.button) return; arr = { x: e.clientX, p: pos, t: performance.now(), ux: e.clientX, v: 0 }; movido = false; });
  addEventListener('pointermove', (e) => { if (!arr) return; const dx = e.clientX - arr.x; if (!movido && Math.abs(dx) > 6) { movido = true; auto = false; } if (!movido) return; const n = performance.now(); arr.v = (e.clientX - arr.ux) / Math.max(8, n - arr.t); arr.ux = e.clientX; arr.t = n; meta = arr.p - dx / (w * .8); if (!gira()) meta = Math.max(-.35, Math.min(lista.length - .65, meta)); pos = meta; mover(); });
  const soltar = () => { if (!arr) return; const v = arr.v; arr = null; if (movido) ir(Math.round(meta - Math.max(-1.2, Math.min(1.2, v * .9)))); };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  esc.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); auto = false; ir(Math.round(meta) + d); } });
  let visto = false; new IntersectionObserver((e) => { visto = e[0].isIntersecting; }, { threshold: .5 }).observe(esc);
  esc.addEventListener('pointerenter', () => { esc.dataset.h = 1; }); esc.addEventListener('pointerleave', () => { delete esc.dataset.h; });
  setInterval(() => { if (auto && visto && !document.hidden && !esc.dataset.h && scrollY < 200) ir(Math.round(meta) + 1); }, 4200);
  new ResizeObserver(() => { w = its[0].el.offsetWidth; mover(); }).observe(esc);
  addEventListener('hashchange', () => { if (location.hash.startsWith('#p-')) mostrar(location.hash.slice(3)); });
  w = its[0].el.offsetWidth; its.forEach((t, i) => { t.idx = t.to = i; });
  const h = location.hash.startsWith('#p-') ? location.hash.slice(3) : ''; const ini = its.findIndex((t) => t.id === (h || root.dataset.inicio));
  pos = meta = Math.max(0, ini); marcar(); dibujar(); if (h && ini >= 0) setTimeout(() => mostrar(h), 60);
}
