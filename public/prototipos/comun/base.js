/* Lo que comparten los prototipos de gestión: fechas desde hoy, plata, avisos y clics. Cada uno define V (pantallas) y A (acciones). */
const $ = (s, r = document) => r.querySelector(s), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), chica = () => matchMedia('(max-width:819px)').matches;
const HOY0 = new Date(); HOY0.setHours(12, 0, 0, 0); const F = n => { const d = new Date(HOY0); d.setDate(d.getDate() + n); return d; }, MES = 'enero febrero marzo abril mayo junio julio agosto setiembre octubre noviembre diciembre'.split(' '), DSE = 'domingo lunes martes miércoles jueves viernes sábado'.split(' ');
const fc = n => `${F(n).getDate()} ${MES[F(n).getMonth()].slice(0, 3)}`, fl = n => `${DSE[F(n).getDay()]} ${F(n).getDate()} de ${MES[F(n).getMonth()]}`, cap = t => t[0].toUpperCase() + t.slice(1), num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.'), usd = n => `US$ ${num(n)}`;
const cuando = n => n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : n > 0 ? `en ${n} días` : `hace ${-n} días`, habil = n => { while ([0, 6].includes(F(n).getDay())) n++; return n; }, habilA = n => { while ([0, 6].includes(F(n).getDay())) n--; return n; };
let tto; const toast = t => { if (Guia.activo) return; const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tto); tto = setTimeout(() => e.classList.remove('on'), 3600); };
let vis; function pinta() {
  const m = $('#hoja'), k = U.v + (U.id ?? ''), y = m.scrollTop, li = $('.li', m)?.scrollTop || 0, inf = $('.inf', m)?.scrollTop || 0; m.className = 'v-' + U.v + (U.ab ? ' ab' : ''); m.innerHTML = V[U.v](); m.scrollTop = vis === k ? y : 0; if ($('.li', m)) $('.li', m).scrollTop = li; if ($('.inf', m)) $('.inf', m).scrollTop = vis === k ? inf : 0; vis = k;
  const b = TABS().map(([k, t, n]) => `<button data-a="v" data-k="${k}" aria-pressed="${U.v === k}">${t}${n ? ` <i>${n}</i>` : ''}</button>`).join('');
  $('#cab').innerHTML = `<h1 style="font-size:${Guia.talla(NEG.n, chica() ? 190 : 220, chica() ? 21 : 24, 14, 1, .56)}px">${esc(NEG.n)}</h1><nav>${b}</nav>${typeof EXTRA === 'function' ? EXTRA() : ''}<button class="g-mk" data-g="marca">Tu marca</button>`; $('#tabs').innerHTML = b; despues?.();
}
let despues = null; /* lleva a la vista un bloque, dentro de la columna que se desplaza */
const ver = s => { const e = $(s); if (!e) return; let m = e.parentElement; while (m.id !== 'hoja' && !(getComputedStyle(m).overflowY === 'auto' && m.scrollHeight > m.clientHeight)) m = m.parentElement; m.scrollTop += e.getBoundingClientRect().top - m.getBoundingClientRect().top - 12; };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.k, b); });
matchMedia('(max-width:819px)').addEventListener('change', () => pinta());
