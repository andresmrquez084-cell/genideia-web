/* La Higuera: carta, cocina, salón y panel comparten un único estado en memoria. Nada se guarda ni se envía. */
const $ = (s, r = document) => r.querySelector(s), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = n => '$ ' + Math.round(n).toLocaleString('es-UY'), MIN = 60000, now = () => Date.now();
const I = { back: '<path d="M15 5l-7 7 7 7"/>', carta: '<path d="M4 5h7v15H4zM13 5h7v15h-7z"/>', ay: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', mesa: '<path d="M3 9h18M6 9v11M18 9v11M8 5h8"/>', camp: '<path d="M4 17h16M6 17a6 6 0 0112 0M12 11V8M10 8h4"/>', ir: '<path d="M4 12h15M13 6l6 6-6 6"/>' };
const lc = t => t.toLowerCase().replace(NEG.n.toLowerCase(), NEG.n), NEG = { n: 'La Higuera', c: null };
const ico = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const P = {
  provoleta: { n: 'Provoleta al hierro', c: 'Entradas', p: 420, t: 9, d: 'Provolone dorado en sartén, tomates asados y orégano fresco. Llega burbujeando.', i: ['Provolone', 'Tomate asado', 'Orégano', 'Ají molido'], v: ['lácteos'], tg: ['compartir', 'vegetariano', 'sin gluten'], v0: 11 },
  higos: { n: 'Ensalada de la higuera', c: 'Entradas', p: 460, t: 7, d: 'Higos maduros, verdes de la huerta, queso de cabra y nueces tostadas.', i: ['Higos', 'Hojas verdes', 'Queso de cabra', 'Nueces'], v: ['lácteos', 'frutos secos'], tg: ['liviano', 'vegetariano', 'sin gluten'], v0: 8 },
  ojo: { n: 'Ojo de bife a la leña', c: 'Principales', p: 890, t: 18, d: 'Trescientos cincuenta gramos a la brasa, chimichurri de la casa y papas doradas al horno.', i: ['Ojo de bife', 'Chimichurri', 'Papas al horno', 'Cherrys'], v: ['carne'], tg: ['contundente', 'sin gluten'], v0: 14 },
  sorrentinos: { n: 'Sorrentinos de calabaza', c: 'Principales', p: 620, t: 13, d: 'Masa casera rellena de calabaza y almendra, manteca de salvia y parmesano.', i: ['Calabaza', 'Salvia', 'Parmesano', 'Avellanas'], v: ['gluten', 'lácteos', 'frutos secos'], tg: ['vegetariano', 'contundente'], v0: 9 },
  pizza: { n: 'Pizza margarita', c: 'Principales', p: 540, t: 11, d: 'Fermentada dos días, salsa de tomate, mozzarella fresca y albahaca. Ocho porciones.', i: ['Salsa de tomate', 'Mozzarella', 'Albahaca', 'Aceite de oliva'], v: ['gluten', 'lácteos'], tg: ['compartir', 'vegetariano'], v0: 17 },
  chivito: { n: 'Chivito La Higuera', c: 'Principales', p: 590, t: 14, d: 'Lomo, jamón, queso, panceta, huevo a la plancha, lechuga y tomate. Con papas fritas.', i: ['Lomo', 'Jamón', 'Queso', 'Panceta', 'Huevo', 'Lechuga', 'Tomate'], v: ['carne', 'gluten', 'lácteos'], tg: ['contundente'], v0: 21 },
  flan: { n: 'Flan con dulce de leche', c: 'Postres', p: 260, t: 4, d: 'El de siempre: huevo, vainilla y caramelo bien tostado. Con crema y dulce de leche.', i: ['Caramelo', 'Crema', 'Dulce de leche'], v: ['lácteos'], tg: ['dulce', 'vegetariano', 'sin gluten'], v0: 12 },
  limonada: { n: 'Limonada con menta', c: 'Bebidas', p: 190, t: 3, d: 'Limón exprimido en el momento, menta de la huerta y mucho hielo. Medio litro.', i: ['Limón', 'Menta', 'Hielo', 'Azúcar'], v: [], tg: ['liviano', 'vegetariano', 'sin gluten'], v0: 26 }
};
const img = k => `img/${k}.webp`, ST = ['Entró a la cocina', 'Lo están preparando', 'Listo para llevar', 'En tu mesa'];
const MESAS = [[1, 14, 20, ''], [2, 38, 20, ''], [3, 62, 20, ''], [4, 17, 47, 'q'], [5, 43, 47, 'q'], [6, 69, 47, 'q'], [7, 20, 75, 'l'], [8, 54, 75, 'l'], [9, 86, 69, ''], [10, 86, 89, '']];
let S, G, id;
const it = (k, q = 1, sin = [], nota = '') => ({ k, q, sin, nota, ok: false });
function reset(mesa = 7) {
  id = 41; const o = (m, items, st, min) => ({ id: id++, m, items, st, t0: now() - min * MIN });
  S = { rol: 'cliente', sel: mesa, out: new Set(), calls: [{ m: 4, x: 'Pide más pan', t: now() - 2 * MIN }], paid: {}, hist: 21, vend: 27840, tp: [], revs: [{ s: 5, x: 'El ojo de bife, en el punto justo.', m: 3 }, { s: 4, x: 'Muy rico todo. La limonada demoró un poco.', m: 9 }, { s: 5, x: 'Los chicos giraron todos los platos antes de pedir.', m: 5 }],
    ord: [o(2, [it('pizza'), it('limonada', 2)], 1, 8), o(5, [it('chivito', 2, ['Tomate']), it('flan')], 1, 12), o(8, [it('ojo', 2), it('higos')], 0, 1), o(4, [it('sorrentinos', 2)], 3, 31), o(10, [it('provoleta'), it('pizza')], 2, 11), o(1, [it('limonada', 2)], 3, 25)] };
  G = { m: mesa, v: 'hola', cat: 'Todo', cart: [], k: null, chat: null, tip: 10, div: 1, met: 'Mercado Pago', star: 0 };
}
const mine = () => S.ord.filter(o => o.m === G.m && o.yo), sum = l => l.reduce((a, x) => a + P[x.k].p * x.q, 0), count = l => l.reduce((a, x) => a + x.q, 0), bill = () => mine().reduce((a, o) => a + sum(o.items), 0);

/* ---------- teléfono del cliente ---------- */
const row = (k, why) => `<button class="pl ${S.out.has(k) ? 'no' : ''}" data-a="plato" data-k="${k}"><img src="${img(k)}" alt="" width="146" height="123"><span><b>${P[k].n}</b><small>${why || P[k].d.split('.')[0] + '.'}</small><span class="pr">${money(P[k].p)}</span><span class="t3">${S.out.has(k) ? 'Se terminó por hoy' : 'Verlo en 3D'}</span></span></button>`;
const tabs = () => `<div class="tabs">${[['carta', 'Carta', 'carta'], ['ayuda', 'Te recomiendo', 'ay'], ['mesa', 'Mi mesa', 'mesa']].map(([v, t, i]) => `<button data-a="ver" data-k="${v}" aria-pressed="${G.v === v}">${ico(i)}${t}${v === 'mesa' && mine().some(o => o.st < 3) ? '<i></i>' : ''}</button>`).join('')}</div>`;
const cartBar = () => G.cart.length ? `<button class="cart" data-a="ver" data-k="pedido"><em>${count(G.cart)}</em>Ver mi pedido<span>${money(sum(G.cart))}</span></button>` : '';
const back = (k = 'carta') => `<button class="ic" data-a="ver" data-k="${k}" aria-label="Volver">${ico('back')}</button>`;
const qty = (n, a, k = '') => `<div class="qt"><button data-a="${a}" data-k="${k}" data-n="-1" aria-label="Uno menos">−</button><span>${n}</span><button data-a="${a}" data-k="${k}" data-n="1" aria-label="Uno más">+</button></div>`;
const SC = {
  hola: () => `<div class="hi"><div class="hi-t"><span class="mesa">Mesa ${G.m}</span><h1 style="font-size:${Guia.talla(NEG.n, 306, NEG.n.length < 13 ? 74 : 62, 34, 3, .43)}px">${esc(NEG.n)}</h1><p>Mirá los platos en 3D, pedí desde acá y pagá cuando quieras.</p></div><img src="img/higos.webp" alt="Ensalada de higos" width="640" height="540"><div class="hi-b"><button class="b cl" data-a="ver" data-k="carta">Ver la carta</button><button class="g-cel" data-g="marca">Poner el nombre de mi restaurante</button></div></div>`,
  carta() {
    const cs = ['Todo', 'Entradas', 'Principales', 'Postres', 'Bebidas'], l = Object.keys(P).filter(k => G.cat === 'Todo' || P[k].c === G.cat);
    return `<div class="top"><h2>La carta</h2><small><b>Mesa ${G.m}</b></small><button class="ic" data-a="llamar" aria-label="Llamar al mozo">${ico('camp')}</button></div><div class="cats">${cs.map(c => `<button data-a="cat" data-k="${c}" aria-pressed="${G.cat === c}">${c}</button>`).join('')}</div><div class="sc">${l.map((k, i) => i ? row(k) : row(k).replace('class="pl', 'class="pl big')).join('')}</div>${cartBar()}${tabs()}`;
  },
  plato() {
    const p = P[G.k], no = S.out.has(G.k);
    return `<div class="v3" id="v3"><button class="ic" data-a="ver" data-k="${G.from || 'carta'}" aria-label="Volver">${ico('back')}</button><img src="${img(G.k)}" alt="${p.n}"><div class="ang"><button data-a="ang" data-k="1.45">De arriba</button><button data-a="ang" data-k=".2">De costado</button><button data-a="ang" data-k="z">De cerca</button></div><span class="gi">Arrastrá para girarlo</span></div>
    <div class="sc"><div class="det"><h2>${p.n}</h2><p>${p.d}</p><span class="tag">${p.t} min${p.v.length ? ' · Contiene ' + p.v.join(', ') : ' · Sin alérgenos'}</span><h3>Ingredientes: tocá lo que no quieras</h3><div class="ing">${p.i.map(x => `<button data-a="sin" data-k="${x}" aria-pressed="${!G.sin.includes(x)}">${x}</button>`).join('')}</div><h3>Algo para avisarle a la cocina</h3><textarea id="nota" rows="1" maxlength="60" placeholder="Ej.: bien cocido, sin sal">${esc(G.nota)}</textarea></div></div>
    <div class="pie">${qty(G.q, 'q')}<button class="b" data-a="sumar" ${no ? 'disabled' : ''}>${no ? 'Se terminó por hoy' : 'Sumar ' + money(p.p * G.q)}</button></div>`;
  },
  pedido: () => `<div class="top">${back()}<h2>Tu pedido</h2></div><div class="sc"><div class="pd">${G.cart.map((x, i) => `<div class="li"><img src="${img(x.k)}" alt=""><div><b>${P[x.k].n}</b>${x.sin.length || x.nota ? `<small>${esc([...x.sin.map(s => 'sin ' + s.toLowerCase()), x.nota].filter(Boolean).join(', '))}</small>` : ''}<span class="pr">${money(P[x.k].p * x.q)}</span></div>${qty(x.q, 'cq', i)}</div>`).join('') || '<div class="vac">Todavía no elegiste nada.<button class="b" data-a="ver" data-k="carta">Ver la carta</button></div>'}${G.cart.length ? `<div class="tt g"><span>Total</span><b>${money(sum(G.cart))}</b></div><small>Se manda a la cocina con el número de tu mesa: ${G.m}.</small>` : ''}</div></div>${G.cart.length ? `<div class="pie"><button class="b" data-a="confirmar">Mandar a la cocina</button></div>` : tabs()}`,
  mesa() {
    const l = mine(); if (!l.length) return `<div class="top"><h2>Mesa ${G.m}</h2></div><div class="sc"><div class="vac">Cuando pidas, acá vas a ver cómo viene tu plato.<button class="b" data-a="ver" data-k="carta">Ver la carta</button><button class="b ln" data-a="llamar">${ico('camp')} Llamar al mozo</button></div></div>${cartBar()}${tabs()}`;
    const chica = matchMedia('(max-width:819px)').matches, pend = l.find(o => o.st < 3);
    return `<div class="top"><h2>Mesa ${G.m}</h2></div><div class="sc"><div class="pd">${l.map(o => `<div class="st"><h3>${ST[o.st]}</h3><small>${o.items.map(x => `${x.q} ${P[x.k].n}`).join(' · ')}</small><div class="pas">${ST.map((_, i) => `<i class="${i < o.st || o.st === 3 ? 'f' : i === o.st ? 'a' : ''}"></i>`).join('')}</div>${o.st < 2 ? `<small>Calculamos unos ${Math.max(...o.items.map(x => P[x.k].t))} minutos</small>` : ''}</div>`).join('')}
    ${pend ? `<div class="hint">${pend.st < 2 ? 'Tu pedido ya está en la pantalla de cocina. Avanzalo desde ahí y mirá cómo cambia acá.' : 'El mozo ya lo tiene en su lista. Entregalo desde el salón.'}${chica ? `<br><button data-a="rol" data-k="${pend.st < 2 ? 'cocina' : 'salon'}">Ir ${pend.st < 2 ? 'a la cocina' : 'al salón'}</button>` : ''}</div>` : ''}
    <div class="tt g"><span>Hasta ahora</span><b>${money(bill())}</b></div><button class="b" data-a="ver" data-k="cuenta" style="margin:8px 0">Ver la cuenta y pagar</button><button class="b ln" data-a="llamar">${ico('camp')} Llamar al mozo</button></div></div>${cartBar()}${tabs()}`;
  },
  ayuda() {
    G.chat ||= { step: 0, w: {}, log: [['', '¡Hola! Contame qué tenés ganas y te digo qué pedir.']] }; const c = G.chat, OP = [['Algo liviano', 'Algo contundente', 'Para compartir', 'Algo dulce'], ['Sin carne', 'Sin gluten', 'Sin lácteos', 'Como de todo'], ['Empezar de nuevo']];
    return `<div class="top"><h2>Te recomiendo</h2></div><div class="sc" id="chs"><div class="ch">${c.log.map(([w, t, k]) => k ? row(k, t) : `<p class="${w}">${esc(t)}</p>`).join('')}</div></div><div class="re">${OP[c.step].map(t => `<button data-a="dice" data-k="${t}">${t}</button>`).join('')}</div><form class="esc" data-f="chat"><input type="text" name="t" placeholder="O escribilo: vegetariano, barato…" aria-label="Escribí qué buscás" autocomplete="off"><button class="b" aria-label="Enviar">${ico('ir')}</button></form>${cartBar()}${tabs()}`;
  },
  cuenta() {
    const b = bill(), t = b * (1 + G.tip / 100);
    return `<div class="top">${back('mesa')}<h2>La cuenta</h2></div><div class="sc"><div class="pd">${mine().flatMap(o => o.items).map(x => `<div class="tt"><span>${x.q} ${P[x.k].n}</span><b>${money(P[x.k].p * x.q)}</b></div>`).join('')}<h3>Propina</h3><div class="ops c4">${[0, 5, 10, 15].map(n => `<button data-a="tip" data-k="${n}" aria-pressed="${G.tip === n}">${n ? n + ' %' : 'Sin'}</button>`).join('')}</div><h3>¿Entre cuántos?</h3><div class="ops c4">${[1, 2, 3, 4].map(n => `<button data-a="div" data-k="${n}" aria-pressed="${G.div === n}">${n}</button>`).join('')}</div><h3>¿Cómo pagás?</h3><div class="ops">${['Mercado Pago', 'Tarjeta', 'Transferencia', 'Efectivo al mozo'].map(n => `<button data-a="met" data-k="${n}" aria-pressed="${G.met === n}">${n}</button>`).join('')}</div><div class="tt g"><span>${G.div > 1 ? 'Cada uno paga' : 'Total'}</span><b>${money(t / G.div)}</b></div>${G.div > 1 ? `<small>Total de la mesa: ${money(t)}</small>` : ''}</div></div><div class="pie"><button class="b" data-a="pagar">${G.met === 'Efectivo al mozo' ? 'Que venga el mozo a cobrar' : 'Pagar ' + money(t)}</button></div>`;
  },
  opinar: () => `<div class="top"><h2>${G.met === 'Efectivo al mozo' ? 'Ya va el mozo' : 'Quedó paga'}</h2></div><div class="sc"><div class="pd"><p>Este pago es de muestra: no se cobró nada. ¿Cómo la pasaste?</p><div class="sta">${[1, 2, 3, 4, 5].map(n => `<button data-a="star" data-k="${n}" class="${n <= G.star ? 'on' : ''}" aria-label="${n} de 5">★</button>`).join('')}</div><textarea id="op" rows="3" maxlength="120" placeholder="Contanos qué te gustó o qué mejorarías">${esc(G.op || '')}</textarea></div></div><div class="pie"><button class="b" data-a="opinar" ${G.star ? '' : 'disabled'}>Dejar mi opinión</button></div>`,
  chau: () => `<div class="hi"><div class="hi-t"><h1>¡Gracias!</h1><p>Tu opinión ya le llegó al encargado, con el número de mesa.</p></div><img src="img/flan.webp" alt="" width="640" height="540"><div class="hi-b"><button class="b cl" data-a="rol" data-k="dueno" style="margin-bottom:10px">Ver lo que ve el dueño</button><button class="b" data-a="reset" style="box-shadow:inset 0 0 0 1.5px #fff8">Empezar de nuevo</button></div></div>`
};
function paintG(keep) {
  const y = keep && $('#g .sc')?.scrollTop, cx = keep && $('#g .cats')?.scrollLeft; if (typeof Platos !== 'undefined') Platos.stop();
  $('#g').innerHTML = SC[G.v](); if (y) $('#g .sc').scrollTop = y; if (cx) $('#g .cats').scrollLeft = cx;
  if (G.v === 'plato') requestAnimationFrame(() => { const b = $('#v3'); if (b && window.THREE && Platos.view(b, G.k)) b.classList.add('ok'); else if (b) { $('.gi', b).remove(); $('.ang', b).remove(); } });
  if (G.v === 'ayuda') $('#chs').scrollTop = 1e6;
}
/* asistente: entiende por palabras y elige sobre los datos de la carta (respeta lo que se terminó) */
function dice(t) {
  const c = G.chat, w = c.w, s = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); c.log.push(['yo', t]);
  if (s === 'empezar de nuevo') { G.chat = null; return paintG(); }
  const had = JSON.stringify(w);
  if (/livian|ensalad|fresc|poco/.test(s)) w.g = 'liviano'; if (/contund|hambre|llen|fuerte/.test(s)) w.g = 'contundente'; if (/compart|entre|picar|amig/.test(s)) w.g = 'compartir'; if (/dulce|postre/.test(s)) w.g = 'dulce'; if (/tomar|bebid|sed|limon/.test(s)) w.b = 1;
  if (/sin carne|vegetar|vegan/.test(s)) w.no = [...(w.no || []), 'carne']; if (/gluten|celiac|harina/.test(s)) w.no = [...(w.no || []), 'gluten']; if (/lacte|lactosa|queso|leche|vegan/.test(s)) w.no = [...(w.no || []), 'lácteos']; if (/nuez|nuece|frutos secos/.test(s)) w.no = [...(w.no || []), 'frutos secos']; if (/como de todo|nada/.test(s)) w.no = w.no || [];
  const mx = s.match(/\d{3,4}/); if (mx) w.max = +mx[0]; if (/barat|econom/.test(s)) w.max = 500; const nm = Object.keys(P).find(k => s.includes(k)); if (nm && !w.b) w.k = nm;
  if (had === JSON.stringify(w) && !/como de todo|nada/.test(s)) { c.log.push(['', 'Eso no lo sé contestar. Te llamo al mozo si querés, o contame si buscás algo liviano, contundente, para compartir o dulce.']); return paintG(); }
  if (c.step === 0 && !w.no && !w.max && !w.k && !w.b) { c.step = 1; c.log.push(['', '¿Hay algo que no comas?']); return paintG(); }
  const okk = k => !S.out.has(k) && !P[k].v.some(v => (w.no || []).includes(v)) && (!w.max || P[k].p <= w.max);
  let l = Object.keys(P).filter(okk), sc = k => (P[k].tg.includes(w.g) ? 5 : 0) + (k === w.k ? 9 : 0) + (w.b && P[k].c === 'Bebidas' ? 8 : 0) + (P[k].c === 'Bebidas' && !w.b ? -2 : 0) + (P[k].c === 'Postres' && w.g !== 'dulce' ? -2 : 0) + P[k].v0 / 30; l.sort((a, b) => sc(b) - sc(a));
  const top = l.filter(k => !w.g || w.b || w.k || P[k].tg.includes(w.g)).slice(0, 2), use = top.length ? top : l.slice(0, 2);
  if (!use.length) c.log.push(['', 'Con esas condiciones no me queda nada en la carta. Lo mejor es que lo hables con el mozo.']);
  else { c.log.push(['', top.length ? 'Yo pediría esto:' : 'Justo así no tengo, pero esto cumple con lo que no comés:']); use.forEach(k => { const r = []; if (P[k].tg.includes(w.g)) r.push({ liviano: 'liviano', contundente: 'llena de verdad', compartir: 'ideal para el medio de la mesa', dulce: 'para cerrar dulce' }[w.g]); (w.no || []).forEach(n => r.push('sin ' + n)); if (w.max) r.push('hasta ' + money(w.max)); if (P[k].v0 > 13) r.push('de lo más pedido hoy'); r.push(`sale en ${P[k].t} min`); const x = [...new Set(r)].join(', '); c.log.push(['', x[0].toUpperCase() + x.slice(1), k]); }); }
  c.step = 2; paintG();
}

/* ---------- pantallas del restaurante ---------- */
const mins = o => Math.floor((now() - o.t0) / MIN), clock = o => { const s = Math.floor((now() - o.t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const late = o => { const lim = Math.max(...o.items.map(x => P[x.k].t)); return mins(o) >= lim ? 'l' : mins(o) >= lim * .7 ? 'w' : ''; };
const estado = m => { if (S.calls.some(c => c.m === m)) return ['llama', '#f2b632']; const l = S.ord.filter(o => o.m === m); if (S.paid[m]) return ['pagó', '#cfe3c4']; if (l.some(o => o.st === 2)) return ['plato listo', '#f08a9d']; if (l.some(o => o.st < 2)) return ['esperando', '#fff']; if (l.length) return ['comiendo', '#a9cf9b']; return ['libre', '#e3e2d6']; };
const VW = {
  cocina() {
    const T = (o, b, a) => `<article class="tk ${o.yo ? 'mio' : ''} ${o.nw ? 'nw' : ''}"><header><b>Mesa ${o.m}</b><time data-o="${o.id}" class="${late(o)}">${clock(o)}</time></header><ul>${o.items.map((x, i) => `<li><button data-a="tachar" data-k="${o.id}" data-n="${i}" class="${x.ok ? 'ok' : ''}"><b>${x.q}</b><span>${P[x.k].n}${x.sin.map(s => `<em>Sin ${s.toLowerCase()}</em>`).join('')}${x.nota ? `<em>${esc(x.nota)}</em>` : ''}</span></button></li>`).join('')}</ul><button class="b" data-a="avanzar" data-k="${o.id}">${b}</button></article>`;
    const col = (st, t, c, b, v) => { const l = S.ord.filter(o => o.st === st).sort((x, y) => x.t0 - y.t0); return `<section style="--c:${c}"><h2>${t}<span>${l.length}</span></h2>${l.map(o => T(o, b)).join('') || `<p class="vacio">${v}</p>`}</section>`; };
    return `<div class="sh"><h1>Cocina</h1><p>Tocá un plato para tacharlo. El pedido de tu teléfono tiene la marca roja.</p></div><div class="kb">${col(0, 'Entraron', '#f2b632', 'Empezar', 'Nada nuevo.')}${col(1, 'En el fuego', '#f08a9d', 'Está listo', 'Nada en preparación.')}${col(2, 'Para llevar', '#8fc47e', 'Lo llevó el mozo', 'Nada esperando.')}</div><div class="hay"><p>¿Se terminó algo? Tocalo y desaparece de la carta en todos los teléfonos.</p><div>${Object.keys(P).map(k => `<button data-a="falta" data-k="${k}" aria-pressed="${!S.out.has(k)}">${P[k].n}</button>`).join('')}</div></div>`;
  },
  salon() {
    const m = S.sel, l = S.ord.filter(o => o.m === m), [n, d] = QR[m - 1], e = estado(m)[0], todo = [...S.calls.map(c => ({ t: c.t, h: `<div class="ta"><div><b>Mesa ${c.m}</b>${esc(c.x)}</div><button class="b sm" data-a="voy" data-k="${S.calls.indexOf(c)}">Hecho</button></div>` })), ...S.ord.filter(o => o.st === 2).map(o => ({ t: o.t0, h: `<div class="ta"><div><b>Mesa ${o.m}</b>Llevar ${o.items.map(x => `${x.q} ${lc(P[x.k].n)}`).join(', ')}</div><button class="b sm" data-a="avanzar" data-k="${o.id}">Entregado</button></div>` }))];
    return `<div class="sh"><h1>Salón</h1><p>Lo que el mozo tiene que hacer ahora, sin pasar por la cocina a preguntar.</p></div><div class="sal"><div><div class="pln"><span style="left:0;right:0;top:0;height:7%">Cocina</span><span style="right:0;top:12%;width:10%;height:38%;writing-mode:vertical-rl;place-content:center">Barra</span>${MESAS.map(([k, x, y, c]) => { const [t, b] = estado(k); return `<button class="tb ${c} ${k === m ? 'sel' : ''} ${t === 'llama' ? 'al' : ''}" style="left:${x}%;top:${y}%;--c:${b}" data-a="sel" data-k="${k}"><b>${k}</b><small>${t}</small></button>`; }).join('')}</div></div>
    <div><div class="bl"><h2>Para hacer ahora</h2>${todo.map(x => x.h).join('') || '<small>Todo al día.</small>'}</div><div class="bl"><h2>Mesa ${m}: ${e}</h2>${l.map(o => `<div class="ta"><div><b>${ST[o.st]}</b>${o.items.map(x => `${x.q} ${P[x.k].n}`).join(', ')}</div><span class="pr">${money(sum(o.items))}</span></div>`).join('')}<div class="qrm"><svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR de la mesa ${m}"><path d="${d}"/></svg><div>El QR de esta mesa: quien lo escanea entra a la carta con la mesa ya puesta.${m !== G.m ? `<br><button class="b sm" style="margin-top:8px" data-a="sentar" data-k="${m}">Sentarme acá</button>` : '<br><b>Tu teléfono está en esta mesa.</b>'}</div></div></div></div></div>`;
  },
  dueno() {
    const act = S.ord.reduce((a, o) => a + sum(o.items), 0), v = S.vend + act, n = S.hist + S.ord.length, seen = k => P[k].v0 + S.ord.flatMap(o => o.items).filter(x => x.k === k).reduce((a, x) => a + x.q, 0), top = Object.keys(P).sort((a, b) => seen(b) - seen(a)).slice(0, 5), mx = seen(top[0]);
    const base = 13 * 21 + S.tp.reduce((a, b) => a + b, 0), prom = base / (21 + S.tp.length), hs = [[12, 38], [13, 82], [14, 56], [20, 44], [21, 92], ['Ahora', Math.min(100, act / 110)]], st = (S.revs.reduce((a, r) => a + r.s, 0) / S.revs.length).toFixed(1).replace('.', ','), len = S.ord.filter(o => o.st < 2).sort((a, b) => a.t0 - b.t0);
    return `<div class="sh"><h1>El día de hoy</h1><p>Lo que ve el encargado, desde donde esté.</p></div><div class="kp"><div><span>Vendido</span><b>${money(v)}</b></div><div><span>Pedidos</span><b>${n}</b></div><div><span>Promedio</span><b>${money(v / n)}</b></div><div><span>Opiniones</span><b>${st}</b></div></div><div class="du"><div><div class="bl"><h2>Cocina: ${Math.round(prom)} min por pedido</h2>${len.map(o => `<div class="ba" style="--w:${Math.min(100, mins(o) / 22 * 100)}%;--c:${{ l: '#c2213f', w: '#d99213', '': '#2c5a37' }[late(o)]}"><span>Mesa ${o.m}</span><i></i><b>${mins(o)} min</b></div>`).join('') || '<small>No hay pedidos en cocina.</small>'}</div><div class="bl"><h2>Lo más pedido</h2>${top.map(k => `<div class="ba" style="--w:${seen(k) / mx * 100}%"><span>${P[k].n}</span><i></i><b>${seen(k)}</b></div>`).join('')}</div></div><div><div class="bl"><h2>Lo que dicen las mesas</h2>${S.revs.map(r => `<div class="rv ${r.nu ? 'nu' : ''}"><b aria-label="${r.s} de 5">${'★'.repeat(r.s)}</b> <small>Mesa ${r.m}${r.nu ? ' · recién' : ''}</small><p>${esc(r.x || 'Sin comentario.')}</p></div>`).join('')}</div><div class="bl"><h2>Ventas por hora</h2><div class="hs">${hs.map(([h, p]) => `<div class="${h === 'Ahora' ? 'ah' : ''}"><i style="--h:${p * .8}%"></i>${h}</div>`).join('')}</div></div></div></div>`;
  }
};
const vista = () => S.rol === 'cliente' ? (S.last || 'cocina') : S.rol;
function paintS() { const v = vista(), e = $('#staff'), y = e.dataset.v === v ? e.scrollTop : 0; e.className = v === 'cocina' ? 'k' : ''; e.dataset.v = v; e.innerHTML = VW[v](); e.scrollTop = y; S.ord.forEach(o => o.nw = false); paintR(); }
function paintR() { const c = { cocina: S.ord.filter(o => o.st < 2).length, salon: S.calls.length + S.ord.filter(o => o.st === 2).length }, sm = matchMedia('(max-width:819px)').matches, on = sm ? S.rol : vista(); document.body.dataset.rol = S.rol; $('#roles').innerHTML = '<span class="m">' + esc(NEG.n) + '</span>' + [['cliente', 'Cliente'], ['cocina', 'Cocina'], ['salon', 'Salón'], ['dueno', 'Dueño']].map(([k, t]) => `<button data-a="rol" data-k="${k}" data-r="${k}" aria-pressed="${on === k}">${t}${c[k] ? `<em>${c[k]}</em>` : ''}</button>`).join('') + '<button class="g-mk" data-g="marca">Tu marca</button>'; }
let tt; const toast = (t, b) => { if (Guia.activo) return; const e = $('#toast'); e.innerHTML = `<span>${t}</span>${b && matchMedia('(max-width:819px)').matches ? `<button data-a="rol" data-k="${b[1]}">${b[0]}</button>` : ''}`; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 4200); };
const go = r => { S.rol = r; if (r !== 'cliente') S.last = r; $('#toast').classList.remove('on'); paintS(); if (r === 'cliente') paintG(true); };
const syncG = () => ['mesa', 'carta', 'cuenta'].includes(G.v) && paintG(true);

const A = {
  rol: k => go(k), ver(k) { G.v = k; paintG(); }, cat(k) { G.cat = k; paintG(); $('#g [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); },
  plato(k) { G.from = G.v === 'ayuda' ? 'ayuda' : 'carta'; Object.assign(G, { v: 'plato', k, q: 1, sin: [], nota: '' }); paintG(); },
  ang(k) { const b = $('#v3'), s = b.v || (b.v = {}); b.classList.add('used'); Platos.set(k === 'z' ? { zoom: .58 } : { pitch: +k, zoom: 1 }); },
  sin(k, n, el) { const on = G.sin.includes(k); G.sin = on ? G.sin.filter(x => x !== k) : [...G.sin, k]; el.setAttribute('aria-pressed', on); },
  q(k, n) { G.q = Math.max(1, Math.min(9, G.q + +n)); $('#g .pie .qt span').textContent = G.q; $('#g .pie .b').textContent = 'Sumar ' + money(P[G.k].p * G.q); },
  sumar() { const nota = $('#nota').value.trim(), s = G.cart.find(x => x.k === G.k && x.nota === nota && String(x.sin) === String(G.sin)); if (s) s.q += G.q; else G.cart.push(it(G.k, G.q, G.sin, nota)); G.v = G.from; paintG(); toast(`${P[G.k].n}: en tu pedido`); },
  cq(k, n) { const x = G.cart[k]; x.q += +n; if (x.q < 1) G.cart.splice(k, 1); paintG(true); },
  confirmar() { const f = G.cart.filter(x => S.out.has(x.k)); if (f.length) { G.cart = G.cart.filter(x => !S.out.has(x.k)); paintG(); return toast(`Se terminó ${lc(P[f[0].k].n)} y lo sacamos de tu pedido`); } S.ord.push({ id: id++, m: G.m, items: G.cart, st: 0, t0: now(), yo: true, nw: true }); S.paid[G.m] = false; G.cart = []; G.v = 'mesa'; paintG(); S.last = 'cocina'; paintS(); toast(`Pedido de la mesa ${G.m} en la cocina`, ['Verlo', 'cocina']); },
  llamar() { if (!S.calls.some(c => c.m === G.m)) S.calls.unshift({ m: G.m, x: 'Llama al mozo', t: now() }); S.sel = G.m; S.last = 'salon'; paintS(); toast('El mozo ya vio tu llamado', ['Ver salón', 'salon']); },
  dice: k => dice(k), tip(k) { G.tip = +k; paintG(true); }, div(k) { G.div = +k; paintG(true); }, met(k) { G.met = k; paintG(true); },
  pagar() { if (G.met === 'Efectivo al mozo') { S.calls.unshift({ m: G.m, x: `Cobrar ${money(bill() * (1 + G.tip / 100))} en efectivo`, t: now() }); S.last = 'salon'; } else { S.paid[G.m] = true; S.last = 'salon'; } S.sel = G.m; G.v = 'opinar'; paintG(); paintS(); },
  star(k) { G.op = $('#op').value; G.star = +k; paintG(); }, opinar() { S.revs.unshift({ s: G.star, x: $('#op').value.trim(), m: G.m, nu: true }); S.last = 'dueno'; G.v = 'chau'; paintG(); paintS(); },
  reset() { reset(G.m); paintG(); paintS(); },
  tachar(k, n) { const x = S.ord.find(o => o.id == k).items[n]; x.ok = !x.ok; paintS(); },
  avanzar(k) { const o = S.ord.find(x => x.id == k); o.st++; if (o.st === 2) S.tp.push(mins(o)); paintS(); syncG(); if (o.yo) toast(o.st === 1 ? 'El cliente ya ve que lo están preparando' : o.st === 2 ? 'Avisamos al salón y al cliente' : 'Entregado en la mesa ' + o.m, o.st === 2 ? ['Ir al salón', 'salon'] : ['Ver teléfono', 'cliente']); },
  falta(k) { const h = S.out.has(k); h ? S.out.delete(k) : S.out.add(k); paintS(); syncG(); toast(h ? `${P[k].n}: de vuelta en la carta` : `${P[k].n}: ya figura como terminado`, ['Ver la carta', 'cliente']); },
  voy(k) { const c = S.calls.splice(k, 1)[0]; if (/^Cobrar/.test(c.x)) S.paid[c.m] = true; paintS(); }, sel(k) { S.sel = +k; paintS(); },
  sentar(k) { G = { ...G, m: +k, v: 'hola', cart: [], chat: null }; go(matchMedia('(max-width:819px)').matches ? 'cliente' : S.rol); paintG(); }
};
Platos.set = o => { const v = Platos.current?.(); v && v.set(o); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.k, b.dataset.n, b); });
document.addEventListener('submit', e => { e.preventDefault(); const t = e.target.elements.t.value.trim(); if (t) dice(t); });
setInterval(() => document.querySelectorAll('time[data-o]').forEach(t => { const o = S.ord.find(x => x.id == t.dataset.o); if (o) { t.textContent = clock(o); t.className = late(o); } }), 1000);
matchMedia('(max-width:819px)').addEventListener('change', () => { paintS(); paintG(true); });
const h = /^#m(\d+)$/.exec(location.hash), m0 = h && +h[1] >= 1 && +h[1] <= 10 ? +h[1] : 7; reset(m0); paintG(); paintS();
/* ---------- tu marca y recorrido ---------- */
const sm = () => matchMedia('(max-width:819px)').matches, mira = r => { S.last = r === 'cliente' ? S.last : r; S.rol = sm() ? r : S.last || 'cocina'; paintS(); paintG(); }, mio = () => S.ord.filter(o => o.yo).at(-1);
Guia.init({
  neg: NEG, base: 'La Higuera', tu: 'tu restaurante', sistema: 'el menú con pedidos en la mesa', ph: 'Escribilo y mirá la carta', fin: 'Lo adaptamos a tu carta, tus precios, tus mesas y tu forma de cobrar.',
  col: [['#4a1531', 'Higo'], ['#1f4a33', 'Verde'], ['#1a3a66', 'Azul'], ['#86301a', 'Teja'], ['#262427', 'Negro']],
  marca() { const c = NEG.c || '#4a1531', d = document.documentElement.style; d.setProperty('--higo', c); d.setProperty('--higo2', `color-mix(in srgb,${c} 82%,#fff)`); P.chivito.n = 'Chivito ' + NEG.n; Platos.marca(NEG.n, c); if (G.v !== 'hola' && !sm()) G.v = 'hola'; paintG(); paintS(); },
  antes() { reset(G.m); },
  pasos: [
    { t: () => `En la mesa ${G.m} escanean el código y se abre la carta de ${NEG.n}. No bajan nada.`, b: 'Ver un plato', a: '[data-a=plato]', go() { G.v = 'carta'; mira('cliente'); } },
    { t: 'Lo giran, ven qué trae y sacan lo que no quieren.', b: 'Pedirlo sin tomate', a: ['[data-a=sin]', '[data-a=sumar]'], go() { A.plato('chivito'); } },
    { t: 'El pedido sale con el número de mesa. Nadie tiene que venir a anotarlo.', b: 'Mandar a la cocina', a: '[data-a=confirmar]', go() { G.cart = [it('chivito', 1, ['Tomate']), it('limonada')]; G.v = 'pedido'; mira('cliente'); } },
    { t: 'La cocina lo ve en el momento, con el “sin tomate” en rojo.', b: 'Marcarlo listo', a: '[data-a=avanzar]', go() { A.confirmar(); mira('cocina'); $('.mio')?.scrollIntoView({ block: 'center' }); } },
    { t: 'El mozo recibe el aviso: qué llevar y a qué mesa.', b: 'Entregarlo', a: '[data-a=avanzar]', go() { mio().st = 2; S.sel = G.m; mira('salon'); $('#staff .ta .b')?.scrollIntoView({ block: 'center' }); } },
    { t: 'Al terminar, pagan desde el teléfono y dividen la cuenta entre los que quieran.', b: 'Pagar', a: '[data-a=pagar]', go() { mio().st = 3; Object.assign(G, { v: 'cuenta', div: 2 }); mira('cliente'); } },
    { t: 'Y vos ves la venta del día, lo más pedido y qué opinó cada mesa.', go() { S.paid[G.m] = true; S.revs.unshift({ s: 5, x: 'Muy rico y nos trajeron todo rápido.', m: G.m, nu: true }); G.star = 5; G.v = 'chau'; mira('dueno'); $('#staff').scrollTop = 0; } }
  ]
});
