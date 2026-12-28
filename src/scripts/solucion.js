// Armador de soluciones a medida (/sistemas/#a-medida). Lo que se escribe no se guarda ni se envía: solo viaja en el mensaje de WhatsApp.
import { PIEZAS, CLIENTE, PARECIDO } from '../data/solucion.js';
import { PROTOTIPOS } from '../data/prototipos';
const root = document.querySelector('[data-solucion]');
if (root) {
  const $ = (s) => root.querySelector(s), sel = new Set(['mensajes', 'turnos', 'panel']); let antes = null;
  const pinta = () => {
    const neg = $('#ts-n').value.trim(), mas = $('#ts-m').value.trim(), l = PIEZAS.filter((p) => sel.has(p.id)), c = CLIENTE.find(([r]) => r.test(neg || 'x'))[1];
    root.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', String(sel.has(b.dataset.p))));
    const clave = l.map((p) => p.id).join() + c.un;
    if (clave !== antes?.clave) { $('.ts-l').innerHTML = l.map((p) => `<li class="${antes && !antes.ids.includes(p.id) ? 'n' : ''}"><span>${p.t(c)}</span><div class="mi" aria-hidden="true">${p.m}</div></li>`).join('') || '<li class="v">Elegí al menos una cosa y acá ves cómo quedaría.</li>'; antes = { clave, ids: l.map((p) => p.id) }; }
    const msg = `Hola Andrés, armé una solución en la web.\nMi negocio: ${neg || '(todavía sin completar)'}\n${l.length ? `Quiero que haga: ${l.map((p) => p.n.toLowerCase()).join(', ')}.` : ''}${mas ? `\nAdemás: ${mas}` : ''}`;
    $('.ts-msg').textContent = msg; $('.ts-wa').href = 'https://wa.me/59892302941?text=' + encodeURIComponent(msg);
    const rub = PARECIDO.find(([r]) => r.test(neg))?.[1], pts = PROTOTIPOS.map((p) => ({ p, n: l.filter((x) => x.cerca.includes(p.slug)).length + (l.length && p.sector === rub ? 2.5 : 0) })).sort((a, b) => b.n - a.n)[0], par = $('.ts-par'); par.textContent = '';
    if (pts.n) { const a = document.createElement('a'); a.href = `/sistemas/${pts.p.slug}/`; a.textContent = pts.p.nombre; par.append('Lo más parecido que ya creamos: ', a, '.'); }
  };
  root.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { const id = b.dataset.p; sel.has(id) ? sel.delete(id) : sel.add(id); pinta(); }; });
  $('form').addEventListener('input', pinta); $('form').addEventListener('submit', (e) => { e.preventDefault(); document.activeElement?.blur(); }); pinta();
}
