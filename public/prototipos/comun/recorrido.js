/* Marca propia y recorrido guiado. Cada prototipo pone su texto, sus colores y dónde aparece el nombre; acá solo está la mecánica. */
const Guia = (() => {
  const $ = s => document.querySelector(s), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); let o, ini, bar, paso = null, listo = 0, oye; addEventListener('click', e => oye?.(e), true);
  const alto = e => document.body.style.setProperty('--hg', (e ? e.offsetHeight : 0) + 'px'), suyo = () => o.neg.n !== o.base;
  function abrir(fin) {
    cerrar(); document.body.classList.add('g-abre'); ini.hidden = false; const wa = 'https://wa.me/59892302941?text=' + encodeURIComponent(`Hola, probé ${o.sistema} y lo quiero adaptar a ${suyo() ? o.neg.n : o.tu.replace(/^tu /, 'mi ')}.`);
    ini.innerHTML = fin ? `<h2>Así puede funcionar ${suyo() ? esc(o.neg.n) : o.tu}</h2><p>${o.fin}</p><div class="g-b"><a class="g-ok" href="${wa}" target="_blank" rel="noopener">Lo quiero para ${o.tu.replace(/^tu /, 'mi ')}</a><button type="button" data-g="solo">Seguir probando</button></div>`
      : `<label for="g-n">¿Cómo se llama ${o.tu}?</label><input id="g-n" maxlength="30" autocomplete="off" placeholder="${o.ph}" value="${suyo() ? esc(o.neg.n) : ''}"><div class="g-c" role="group" aria-label="Color">${o.col.map(([c, t], i) => `<button type="button" data-g="color" data-i="${i}" aria-label="${t}" aria-pressed="${(o.neg.c || o.col[0][0]) === c}" style="--c1:${c}"></button>`).join('')}</div><div class="g-b"><button class="g-ok">Ver cómo funciona</button><button type="button" data-g="solo">Explorar por mi cuenta</button></div>`;
    alto(ini);
  }
  function cerrar() { ini.hidden = true; document.body.classList.remove('g-abre'); alto(); }
  function poner() { const p = o.pasos[paso]; bar.hidden = false; bar.innerHTML = `<p>${esc(typeof p.t === 'function' ? p.t() : p.t)}</p><div><button class="g-x" data-g="salir">Salir</button><span aria-label="Paso ${paso + 1} de ${o.pasos.length}">${o.pasos.map((_, i) => `<i class="${i <= paso ? 'o' : ''}"></i>`).join('')}</span><button class="g-ok" data-g="sigue">${p.b || 'Terminar'}</button></div>`; alto(bar); }
  function ir(n) { paso = n; listo = performance.now() + 250; bar.hidden = false; o.pasos[n].go?.(); poner(); $('.g-ok[data-g=sigue]')?.focus({ preventScroll: true }); }
  function salir() { if (paso === null) return; paso = null; bar.hidden = true; document.body.classList.remove('g-guia'); alto(); o.suelta?.(); }
  function sigue() { if (performance.now() < listo) return; if (paso < o.pasos.length - 1) return ir(paso + 1); salir(); abrir(true); }
  function empezar() { document.activeElement?.blur(); cerrar(); document.body.classList.add('g-guia'); o.antes?.(); ir(0); }
  const G = {
    get activo() { return paso !== null; }, get paso() { return paso; }, abrir, salir,
    /* tamaño de letra para que un nombre entre en un ancho y en pocas líneas */
    talla(n, ancho, max, min, lineas = 2, f = .5) { for (let s = max; s > min; s -= 2) { const k = ancho / (s * f); let l = 1, x = 0, mal = false; n.split(' ').forEach(w => { if (w.length > k) mal = true; if (x && x + 1 + w.length > k) { l++; x = w.length; } else x += (x ? 1 : 0) + w.length; }); if (!mal && l <= lineas) return s; } return min; },
    init(cfg) {
      o = cfg; ini = document.createElement('form'); ini.id = 'g-ini'; bar = document.createElement('div'); bar.id = 'g-bar'; bar.hidden = true; bar.setAttribute('role', 'status'); document.body.append(ini, bar);
      ini.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); empezar(); });
      let tm; ini.addEventListener('input', () => { o.neg.n = $('#g-n').value.trim() || o.base; clearTimeout(tm); tm = setTimeout(() => o.marca(), 40); });
      oye = e => {
        const g = e.target.closest('[data-g]');
        if (g) { e.stopImmediatePropagation(); const k = g.dataset.g; if (k === 'marca') { salir(); abrir(); } if (k === 'solo') cerrar(); if (k === 'salir') salir(); if (k === 'sigue') sigue(); if (k === 'color') { const c = o.col[g.dataset.i][0]; o.neg.c = c === o.col[0][0] ? null : c; ini.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', String(b === g))); o.marca(); } return; }
        if (paso === null || !e.isTrusted) return; const b = e.target.closest('button,[data-a],[data-do],a[href]'); if (!b || b.disabled) return; if ([].concat(o.pasos[paso].a || []).some(s => b.matches(s))) { e.preventDefault(); e.stopImmediatePropagation(); return sigue(); } salir();
      };
      addEventListener('keydown', e => e.key === 'Escape' && salir()); addEventListener('resize', () => alto(paso !== null ? bar : ini.hidden ? null : ini)); abrir(); document.fonts?.ready.then(() => !ini.hidden && alto(ini));
    }
  }; return G;
})();
