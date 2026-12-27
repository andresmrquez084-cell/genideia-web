// Sistemas navegables por sector, hechos para el sitio a partir de la experiencia de GENIDEIA.
// Todo es ficticio: no poner nombres, reglas comerciales, cifras ni fotos de clientes. Solo el sector.
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $m = (n) => '$' + Math.round(n).toLocaleString('es-UY');
const b = (a, t, c = '', x = '') => `<button type="button" data-a="${a}" class="${c}" ${x}>${t}</button>`;
const pill = (t, c = '') => `<span class="st ${c}">${t}</span>`;
const fila = (t, s, d = '') => `<div class="row"><div>${t}${s ? `<small>${s}</small>` : ''}</div>${d}</div>`;
const caja = (h, c, x = '') => `<div class="box ${x}"><h4>${h}</h4>${c}</div>`;
const mets = (l) => `<div class="si-met">${l.map(([v, t]) => `<div><b>${v}</b><small>${t}</small></div>`).join('')}</div>`;
const dos = (a, c) => `<div class="si-2">${a}${c}</div>`;
const nota = (t) => `<p class="nota">${t}</p>`;
const linea = (l) => `<ol class="si-tl">${l.map(([t, s, on]) => `<li class="${on ? 'on' : ''}"><b>${t}</b><small>${s}</small></li>`).join('')}</ol>`;

// ---- Venta con vendedoras
const V_EST = ['Pendiente de pago', 'Pagado', 'Despachado', 'Entregado'], V_ACC = ['Confirmar pago', 'Despachar', 'Marcar entregado'];
const ventas = {
  nombre: 'Ventas, stock y comisiones', origen: 'Comercio y venta directa', resumen: 'Un pedido entregado suma comisión y puntos a la vendedora que lo cerró.',
  nav: [['resumen', 'Resumen'], ['productos', 'Productos'], ['pedidos', 'Pedidos'], ['equipo', 'Vendedoras'], ['liquidaciones', 'Liquidaciones']], ini: 'pedidos',
  datos: () => ({ p: [{ n: 1041, c: 'Clienta A', it: 'Lámpara de mesa', a: 'Vendedora 1', m: 3200, e: 0 }, { n: 1040, c: 'Clienta B', it: 'Manta tejida', a: 'Vendedora 2', m: 2800, e: 1 }, { n: 1039, c: 'Clienta C', it: 'Set de tazas', a: '', m: 2400, e: 2 }, { n: 1038, c: 'Clienta D', it: 'Florero grande', a: 'Vendedora 3', m: 3500, e: 2 }], s: [['Lámpara de mesa', 'Iluminación', 4], ['Manta tejida', 'Textiles', 1], ['Set de tazas', 'Cocina', 6], ['Espejo redondo', 'Decoración', 0]], a: { 'Vendedora 1': [18000, 0], 'Vendedora 2': [12000, 0], 'Vendedora 3': [9000, 0] } }),
  v: {
    resumen: (s) => mets([[$m(s.p.reduce((t, x) => t + (x.e ? x.m : 0), 0)), 'Cobrado en pedidos'], [s.p.filter((x) => !x.e).length, 'Pedidos por confirmar'], [Object.keys(s.a).length, 'Vendedoras activas'], [Object.values(s.a).filter((x) => !x[1]).length, 'Liquidaciones pendientes']]) + caja('Qué necesitás hacer hoy', fila('Revisar pedidos', 'Confirmá pagos y actualizá envíos', b('ir:pedidos', 'Abrir')) + fila('Cerrar liquidaciones', 'Ordená las comisiones del período', b('ir:liquidaciones', 'Abrir')) + fila('Reponer productos', 'Hay piezas sin stock', b('ir:productos', 'Abrir'))),
    productos: (s) => caja('Catálogo y stock', s.s.map((x, i) => fila(x[0], x[1], `<span class="si-r">${pill(x[2] ? x[2] + ' en stock' : 'Agotado', x[2] ? (x[2] < 2 ? 'av' : 'ok') : 'no')}${b('mas:' + i, '+1', '', `aria-label="Sumar una unidad de ${x[0]}"`)}</span>`)).join('')),
    pedidos: (s) => caja('Pedidos', s.p.map((x, i) => fila(`Pedido ${x.n} · ${$m(x.m)}`, `${x.it} · ${x.a ? x.a : 'Venta directa'}`, `<span class="si-r">${pill(V_EST[x.e], x.e === 3 ? 'ok' : x.e ? '' : 'av')}${x.e < 3 ? b('av:' + i, V_ACC[x.e], 'go') : ''}</span>`)).join('')) + (s.msg ? `<p class="si-msg">${s.msg}</p>` : ''),
    equipo: (s) => caja('Vendedoras', Object.entries(s.a).map(([n, [v]]) => fila(n, `${$m(v)} en ventas entregadas`, `<span class="si-r">${pill((v / 500).toLocaleString('es-UY') + ' puntos')}${pill($m(v * .1) + ' de comisión', 'ok')}</span>`)).join('')) + nota('En este ejemplo, comisión del 10 % y 1 punto cada $500, sobre ventas entregadas.'),
    liquidaciones: (s) => caja('Liquidaciones del período', Object.entries(s.a).map(([n, [v, e]]) => fila(n, `${$m(v * .1)} por comisión`, e === 2 ? pill('Pagada', 'ok') : b('liq:' + n, e ? 'Marcar pagada' : 'Cerrar período', 'go'))).join('')),
  },
  a: { mas: (s, i) => { s.s[i][2]++; }, av: (s, i) => { const x = s.p[i]; x.e++; s.msg = x.e === 3 ? (x.a ? `${x.a} suma ${(x.m / 500).toLocaleString('es-UY')} puntos y ${$m(x.m * .1)} de comisión.` : 'Venta directa: no genera comisión.') : `Pedido ${x.n}: ${V_EST[x.e].toLowerCase()}.`; if (x.e === 3 && x.a) { s.a[x.a][0] += x.m; s.a[x.a][1] = 0; } if (x.e === 1) { const q = s.s.find((y) => y[0] === x.it); if (q && q[2]) q[2]--; } }, liq: (s, n) => { s.a[n][1]++; } },
};

// ---- Tienda online con recomendador (productos dibujados, sin fotos)
const D = [['Lámpara Nube', 1890, 'lampara', 'c'], ['Manta Trama', 2350, 'manta', 'c'], ['Silla Línea', 4200, 'silla', 'm'], ['Reloj Cero', 1450, 'reloj', 'm'], ['Planta Alta', 1280, 'planta', 'n'], ['Florero Barro', 990, 'florero', 'n']];
const D_E = { c: ['Cálido', 'Luz suave y texturas para bajar un cambio.'], m: ['Minimalista', 'Pocas cosas, líneas simples.'], n: ['Natural', 'Verde, barro y madera.'] };
const DIB = {
  lampara: '<path d="M38 26h44l14 38H24z" fill="#BFEFFF"/><path d="M60 64v32M42 98h36" stroke="#5AA9FF" stroke-width="5"/>', manta: '<rect x="26" y="26" width="68" height="70" rx="8" fill="#007BFF"/><path d="M26 44h68M26 60h68M26 76h68" stroke="#BFEFFF" stroke-width="4"/>',
  silla: '<path d="M40 22v76M80 62v36M40 62h40" stroke="#00C8FF" stroke-width="6"/><rect x="36" y="22" width="9" height="40" rx="4" fill="#BFEFFF"/>', reloj: '<circle cx="60" cy="60" r="36" fill="#0E2036" stroke="#00C8FF" stroke-width="5"/><path d="M60 38v22l15 10" stroke="#fff" stroke-width="4"/>',
  planta: '<path d="M60 74C30 66 30 40 34 28c18 6 28 22 26 46zM60 74c26-6 32-26 28-42-18 4-28 20-28 42z" fill="#4BE39A"/><path d="M42 74h36l-5 26H47z" fill="#007BFF"/>', florero: '<path d="M50 24h20v14c20 12 20 50 2 62H48C30 88 30 50 50 38z" fill="#5AA9FF"/><path d="M37 66h46" stroke="#BFEFFF" stroke-width="4"/>',
};
const prod = (i, s) => `<div class="si-prod"><svg viewBox="0 0 120 120" fill="none" stroke-linecap="round" aria-hidden="true">${DIB[D[i][2]]}</svg><b>${D[i][0]}</b><small>${$m(D[i][1])}</small>${b('add:' + i, s.c[i] ? `En el carrito (${s.c[i]})` : 'Agregar', s.c[i] ? '' : 'go', `aria-label="Agregar ${D[i][0]}"`)}</div>`;
const tienda = {
  nombre: 'Tienda que recomienda', origen: 'Comercio electrónico', resumen: 'Decís qué estilo te gusta, te muestra lo que va con vos y cerrás la compra.',
  nav: [['rec', 'Recomendador'], ['catalogo', 'Catálogo'], ['carrito', 'Carrito']], ini: 'rec', datos: () => ({ c: {}, e: '', pago: '', ok: 0 }),
  v: {
    rec: (s) => `<h4>¿Cómo te gusta tu casa?</h4><div class="si-3">${Object.entries(D_E).map(([k, x]) => b('est:' + k, `<b>${x[0]}</b><small>${x[1]}</small>`, '', `aria-pressed="${s.e === k}"`)).join('')}</div>` + (s.e ? `<h4 class="si-h">Para un estilo ${D_E[s.e][0].toLowerCase()}</h4><div class="si-pg">${D.map((x, i) => (x[3] === s.e ? prod(i, s) : '')).join('')}</div>` : nota('Tocá una opción para ver la recomendación.')),
    catalogo: (s) => `<div class="si-pg">${D.map((x, i) => prod(i, s)).join('')}</div>`,
    carrito: (s) => { const it = Object.entries(s.c).filter(([, q]) => q), t = it.reduce((a, [i, q]) => a + D[i][1] * q, 0); if (s.ok) return `<div class="si-fin"><b>¡Gracias por tu compra!</b><p>El pedido de prueba quedó registrado. No se cobró nada.</p>${b('otra', 'Empezar de nuevo')}</div>`; if (!it.length) return nota('Tu carrito está vacío.') + b('ir:rec', 'Buscar algo', 'go'); return dos(caja('Tu carrito', it.map(([i, q]) => fila(D[i][0], `${q} × ${$m(D[i][1])}`, b('sac:' + i, 'Quitar'))).join('') + fila('<b>Total</b>', '', `<b>${$m(t)}</b>`)), caja('Método de pago', ['Mercado Pago', 'Transferencia bancaria'].map((x) => b('pag:' + x, x, 'an', `aria-pressed="${s.pago === x}"`)).join('') + b('fin', 'Finalizar compra', 'go an', s.pago ? '' : 'disabled'))); },
  },
  a: { est: (s, k) => { s.e = k; }, add: (s, i) => { s.c[i] = (s.c[i] || 0) + 1; }, sac: (s, i) => { delete s.c[i]; }, pag: (s, x) => { s.pago = x; }, fin: (s) => { s.ok = 1; s.c = {}; }, otra: (s) => { s.ok = 0; s.pago = ''; s.e = ''; return 'rec'; } },
};

// ---- Monitoreo de cabañas con cámaras
const U = [['02', '09:05', '11:20', '2 h 15 min'], ['04', '11:40', '12:05', '25 min', 'Estadía muy corta'], ['07', '08:30', '16:10', '7 h 40 min', '4 personas, reserva para 2'], ['01', '14:15', '21:30', '7 h 15 min'], ['06', '19:45', '22:10', '2 h 25 min']];
const camaras = {
  nombre: 'Control de ingresos con cámaras', origen: 'Hospedaje', resumen: 'Las cámaras registran cada ingreso. Una persona lo compara con la planilla.',
  nav: [['resumen', 'Resumen'], ['control', 'Control con planilla'], ['cabanas', 'Cabañas'], ['avisos', 'Avisos']], ini: 'control', datos: () => ({ m: {}, h: 14, r: { p: 'Al momento', c: 'En el reporte', s: 'Al momento' } }),
  v: {
    resumen: (s) => mets([[U.length, 'Usos detectados'], [Object.keys(s.m).length + ' de ' + U.length, 'Revisados'], [Object.values(s.m).filter((x) => x !== 'Coincide').length, 'Diferencias marcadas'], [U.filter((x) => x[4]).length, 'Con aviso']]) + caja('Reporte del día', `<p class="si-rep">Usos detectados por las cámaras: ${U.length}\nPara mirar en la planilla:\n· Cabaña 07, 4 personas\n· Cabaña 04, estadía de 25 min\nControl: ${Object.keys(s.m).length} de ${U.length} revisados</p>` + b('ir:control', 'Comparar con la planilla', 'go')),
    control: (s) => `<h4>Compará cada uso con tu planilla</h4>${U.map((x, i) => `<div class="si-uso"><div><b>Cabaña ${x[0]}</b><small>${x[1]} a ${x[2]} · ${x[3]}</small>${x[4] ? `<em>${x[4]}</em>` : ''}</div><div class="si-op">${['Coincide', 'No figura', 'Hora distinta'].map((t) => b(`mk:${i}|${t}`, t, '', `aria-pressed="${s.m[i] === t}"`)).join('')}</div></div>`).join('')}`,
    cabanas: (s) => { const n = (t) => { const [h, m] = t.split(':'); return +h + m / 60; }; return `<label class="si-hora">Mirá el día a las <b>${String(s.h).padStart(2, '0')}:00</b><input type="range" min="0" max="23" value="${s.h}" data-r="h"></label><div class="cab">${Array.from({ length: 8 }, (_, i) => { const c = String(i + 1).padStart(2, '0'), u = U.find((x) => x[0] === c && n(x[1]) <= s.h && n(x[2]) > s.h), l = U.find((x) => x[0] === c && s.h - n(x[2]) >= 0 && s.h - n(x[2]) < 1); return `<div class="${u ? 'on' : ''}"><b>${c}</b><small>${u ? 'Ocupada' : l ? 'En limpieza' : 'Disponible'}</small></div>`; }).join('')}</div>`; },
    avisos: (s) => [['p', 'Más personas de las acordadas', 'Máximo: 2 personas'], ['c', 'Estadía muy corta', 'Menos de 30 minutos'], ['s', 'Cámara sin señal', 'Pasillo, portón o cabañas']].map(([k, t, d]) => `<div class="si-uso"><div><b>${t}</b><small>${d}</small></div><div class="si-op">${['Al momento', 'En el reporte', 'No avisar'].map((o) => b(`rg:${k}|${o}`, o, '', `aria-pressed="${s.r[k] === o}"`)).join('')}</div></div>`).join('') + nota('Al momento llega por WhatsApp. El reporte sale cada mañana.'),
  },
  a: { mk: (s, x) => { const [i, t] = x.split('|'); s.m[i] = t; }, rg: (s, x) => { const [k, o] = x.split('|'); s.r[k] = o; } },
};

// ---- Trazabilidad de cargas entre bases
const L = [['A1', 'Zona norte', 'Pallet', 60, 60], ['A2', 'Zona este', 'Cajas', 45, 45], ['A3', 'Litoral', 'Bultos', 30, 27]];
const cargas = {
  nombre: 'Trazabilidad de cargas', origen: 'Logística', resumen: 'Seguí una carga desde el retiro hasta el destino. A uno de los lotes le falta algo.',
  nav: [['rec', 'Recolecciones'], ['base', 'Base'], ['man', 'Manifiesto'], ['est', 'Estado de carga'], ['inc', 'Incidencias']], ini: 'rec', datos: () => ({ rec: 0, ct: {}, sc: {}, sale: 0, rs: 0 }),
  v: {
    rec: (s) => caja('Recolecciones de hoy', fila('Cliente de ejemplo A', '135 unidades · 3 destinos', s.rec ? pill('CG-2081', 'ok') : b('rec', 'Confirmar retiro con firma', 'go')) + fila('Cliente de ejemplo B', '12 bultos · 1 destino', pill('En camino')) + fila('Cliente de ejemplo C', '30 bultos · 2 destinos', pill('Asignada', 'av'))) + (s.rec ? `<p class="si-msg">Se generó el código CG-2081.</p>${b('ir:base', 'Seguir en la base', 'go')}` : ''),
    base: (s) => (!s.rec ? nota('Primero hay que confirmar el retiro.') + b('ir:rec', 'Ir a Recolecciones', 'go') : caja('Contá cada lote contra el retiro', L.map((x, i) => fila(`${x[0]} · ${x[1]}`, `${x[2]} · ${x[3]} unidades esperadas`, s.ct[i] ? pill(x[4] === x[3] ? x[4] + ' contadas' : `Faltan ${x[3] - x[4]}`, x[4] === x[3] ? 'ok' : 'no') : b('ct:' + i, 'Contar', 'go'))).join('')) + (s.ct[2] ? '<p class="si-msg">La diferencia quedó registrada como incidencia, con hora y responsable.</p>' : '') + (Object.keys(s.ct).length === 3 ? b('ir:man', 'Armar el manifiesto', 'go') : '')),
    man: (s) => (Object.keys(s.ct).length < 3 ? nota('Falta contar los lotes en la base.') + b('ir:base', 'Ir a la base', 'go') : caja('Manifiesto de viaje', L.map((x, i) => fila(x[0], `${x[1]} · ${x[4]} unidades`, s.sc[i] ? pill('Escaneado', 'ok') : b('sc:' + i, 'Escanear'))).join('')) + nota('Lo que no se escanea no sale.') + (s.sale ? '<p class="si-msg">Camión en ruta.</p>' + b('ir:est', 'Ver estado', 'go') : b('sale', `Confirmar salida con ${Object.keys(s.sc).length} de 3 lotes`, 'go', Object.keys(s.sc).length ? '' : 'disabled'))),
    est: (s) => caja('Carga CG-2081', linea([['Recolectado', s.rec ? 'Chofer · retiro con firma · 08:52' : 'Pendiente', s.rec], ['En recepción', Object.keys(s.ct).length === 3 ? 'Base · lotes contados · 10:20' : 'Pendiente', Object.keys(s.ct).length === 3], ['En tránsito', s.sale ? 'Base · manifiesto confirmado · 13:05' : 'Pendiente', s.sale], ['Entregado', 'Pendiente', 0]])) + nota('Operaciones ve el último punto confirmado sin llamar a nadie.'),
    inc: (s) => caja('Incidencias', s.ct[2] ? fila('Faltante en lote A3', '3 unidades entre el retiro y la base', s.rs ? pill('Revisada', 'ok') : b('rs', 'Marcar revisada', 'go')) : nota('Sin incidencias por ahora. Aparecen solas cuando el conteo no coincide.')),
  },
  a: { rec: (s) => { s.rec = 1; }, ct: (s, i) => { s.ct[i] = 1; }, sc: (s, i) => { s.sc[i] = 1; }, sale: (s) => { s.sale = 1; }, rs: (s) => { s.rs = 1; } },
};

// ---- Membresías, acceso y seguimientos
const socios = {
  nombre: 'Socios, cuotas y acceso', origen: 'Gimnasios y clubes', resumen: 'Probá pasar a un socio con la cuota vencida y después cobrale.',
  nav: [['centro', 'Centro de control'], ['seg', 'Seguimientos'], ['acceso', 'Control de acceso'], ['act', 'Actividades'], ['pagos', 'Pagos'], ['portal', 'Portal del socio']], ini: 'acceso',
  datos: () => ({ s: [['Socio de ejemplo A', 'Musculación', 1], ['Socio de ejemplo B', 'Venció el lunes', 0], ['Socio de ejemplo C', 'Pase libre', 1], ['Socio de ejemplo D', 'Venció hace 3 días', 0]], n: 148, d: ['', 'Molinete en espera'], in: {}, w: {}, r: {} }),
  v: {
    centro: (s) => { const d = s.s.filter((x) => !x[2]); return mets([[260, 'Socios activos'], [s.n, 'Accesos hoy'], [21, 'Renovaciones'], [8, 'Avisos automáticos']]) + caja('Qué necesita atención hoy', d.map((x) => fila(x[0], 'Pago pendiente · seguimiento', pill('Alta', 'no'))).join('') + fila('Socio de ejemplo C', 'Renovación próxima', pill('Activo', 'ok')) + b('ir:seg', 'Abrir seguimientos', 'go')); },
    seg: (s) => caja('Seguimientos y renovaciones', s.s.map((x, i) => (x[2] ? '' : fila(x[0], x[1], s.w[i] ? pill('Aviso enviado', 'ok') : b('w:' + i, 'Avisar por WhatsApp', 'go')))).join('') || nota('No queda nadie para avisar.')),
    acceso: (s) => `<div class="door ${s.d[0]}">${s.d[1]}</div>` + caja('Pasá una credencial', s.s.map((x, i) => fila(x[0], x[1], b('p:' + i, 'Pasar'))).join('')),
    act: (s) => caja('Actividades de hoy', [['Funcional', '19:00', 3], ['Spinning', '20:00', 1], ['Yoga', '20:30', 0]].map((x, i) => { const q = x[2] - (s.r[i] ? 1 : 0); return fila(`${x[0]} · ${x[1]}`, q ? `${q} ${q === 1 ? 'lugar' : 'lugares'}` : 'Cupo completo', s.r[i] ? pill('Reservada', 'ok') : b('rv:' + i, x[2] ? 'Reservar' : 'Sin lugar', x[2] ? 'go' : '', x[2] ? '' : 'disabled')); }).join('')),
    pagos: (s) => caja('Cuotas', s.s.map((x, i) => fila(x[0], x[1], x[2] ? pill('Al día', 'ok') : b('c:' + i, 'Registrar pago', 'go'))).join('')),
    portal: (s) => caja('Lo que ve el socio en su celular', fila('Mi membresía', s.s[1][2] ? 'Renovada' : 'Venció el lunes', pill(s.s[1][2] ? 'Activa' : 'Vencida', s.s[1][2] ? 'ok' : 'no')) + fila('Mis reservas', '', `<b>${Object.keys(s.r).length}</b>`) + (s.s[1][2] ? '' : b('c:1', 'Renovar', 'go'))),
  },
  a: { p: (s, i) => { const x = s.s[i]; if (!x[2]) s.d = ['no', `${x[0]}: cuota vencida`]; else if (s.in[i]) s.d = ['ok', `${x[0]} ya ingresó`]; else { s.in[i] = 1; s.n++; s.d = ['ok', `Adelante, ${x[0]}`]; } }, c: (s, i) => { s.s[i][2] = 1; s.s[i][1] = 'Renovada hoy'; s.d = ['ok', `Cuota de ${s.s[i][0]} registrada`]; }, w: (s, i) => { s.w[i] = 1; }, rv: (s, i) => { s.r[i] = 1; } },
};

// ---- Viajes y flota
const viajes = {
  nombre: 'Gestión de viajes y flota', origen: 'Transporte', resumen: 'Asigná un viaje. El Camión 12 no puede salir hasta que esté en regla.',
  nav: [['sol', 'Solicitudes'], ['via', 'Viajes'], ['uni', 'Conductores y unidades'], ['doc', 'Documentación'], ['man', 'Mantenimiento'], ['cli', 'Seguimiento del cliente']], ini: 'via',
  datos: () => ({ so: [['Montevideo → Salto', '12 pallets'], ['Canelones → Rocha', '4 pallets']], v: [{ n: 'Montevideo → Durazno', c: '8 pallets', u: '' }], u: [['Camión 07', 'Conductor 1', 1], ['Camión 12', 'Conductor 2', 0], ['Furgón 03', 'Conductor 3', 1]], sel: 0, msg: 'Elegí un viaje y después la unidad.', mt: 0 }),
  v: {
    sol: (s) => caja('Solicitudes nuevas', s.so.map((x, i) => fila(x[0], x[1], b('ac:' + i, 'Convertir en viaje', 'go'))).join('') || nota('Todas las solicitudes ya son viajes.')),
    via: (s) => dos(caja('Viajes', s.v.map((x, i) => b('v:' + i, `${x.n}<small>${x.u ? x.u + ' en camino' : x.c + ' · sin asignar'}</small>`, 'an', `aria-pressed="${s.sel === i}" ${x.u ? 'disabled' : ''}`)).join('')), caja('Unidades', s.u.map((x, i) => { const o = s.v.some((y) => y.u === x[0]); return b('u:' + i, `${x[0]}<small>${o ? 'En viaje' : x[2] ? x[1] + ' · disponible' : 'Libreta vencida'}</small>`, 'an', o ? 'disabled' : ''); }).join(''))) + `<p class="si-msg">${s.msg}</p>` + (s.u[1][2] ? '' : b('ir:doc', 'Ver documentación')),
    uni: (s) => caja('Conductores y unidades', s.u.map((x) => fila(x[0], x[1], pill(s.v.some((y) => y.u === x[0]) ? 'En viaje' : x[2] ? 'Disponible' : 'Bloqueado', x[2] ? 'ok' : 'no'))).join('')),
    doc: (s) => caja('Documentación', s.u.map((x, i) => fila(`Libreta · ${x[0]}`, x[2] ? 'Vigente' : 'Venció ayer', x[2] ? pill('Al día', 'ok') : b('ren:' + i, 'Cargar libreta nueva', 'go'))).join('')),
    man: (s) => caja('Mantenimiento', fila('Camión 07', 'Cambio de aceite en 1.200 km', pill('Próximo', 'av')) + fila('Furgón 03', 'Revisión de frenos', s.mt ? pill('Registrada', 'ok') : b('mt', 'Registrar hecho', 'go'))),
    cli: (s) => { const x = s.v.find((y) => y.u); return x ? caja(x.n, linea([['Solicitud aceptada', x.c, 1], ['Unidad asignada', x.u, 1], ['En camino', 'El cliente recibe el link', 1], ['Entregado', 'Pendiente', 0]])) : nota('Asigná un viaje y acá aparece lo que ve tu cliente.') + b('ir:via', 'Ir a Viajes', 'go'); },
  },
  a: { ac: (s, i) => { const [x] = s.so.splice(i, 1); s.v.push({ n: x[0], c: x[1], u: '' }); s.sel = s.v.length - 1; s.msg = `Elegí la unidad para ${x[0]}.`; return 'via'; }, v: (s, i) => { s.sel = +i; s.msg = `Ahora elegí la unidad para ${s.v[i].n}.`; }, u: (s, i) => { const v = s.v[s.sel], u = s.u[i]; if (!v || v.u) { s.msg = 'Elegí un viaje sin asignar. Hay más en Solicitudes.'; return; } if (!u[2]) { s.msg = `No se puede asignar: ${u[0]} tiene la libreta vencida.`; return; } v.u = u[0]; s.msg = `${v.n} salió con ${u[0]}.`; s.sel = s.v.findIndex((y) => !y.u); }, ren: (s, i) => { s.u[i][2] = 1; s.msg = `${s.u[i][0]} vuelve a estar disponible.`; }, mt: (s) => { s.mt = 1; } },
};

// ---- Asistente de WhatsApp: consulta, agenda, reagenda, cancela y deriva
const V_AS = { taller: ['Cambio de aceite', 'Revisión de frenos', 'Service completo', 'un ruido en el freno', 'taller'], salud: ['Primera consulta', 'Control', 'Limpieza', 'un dolor que tengo', 'consultorio'] };
const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const asistente = {
  nombre: 'Asistente de WhatsApp con agenda', origen: 'Salud, estética y servicios con turno', resumen: 'Pedí un turno, cambialo o consultá algo que tenga que ver una persona.',
  nav: [['chat', 'Consultas'], ['agenda', 'Agenda'], ['pend', 'Pendientes'], ['trab', 'Seguimiento'], ['rep', 'Reporte']], ini: 'chat',
  datos: (o) => { const V = V_AS[o.variante] || V_AS.salud; return { V, ch: [[0, `Hola, soy el asistente de ${o.marca || 'tu negocio'}. ¿En qué te ayudo?`]], h: [['08:00', V[1]], ['08:30', ''], ['09:30', V[2]], ['10:30', ''], ['15:00', '']], mio: -1, esp: 0, pe: [['16:30', 'Reclamo por demora', 0]], est: 0, nc: 1 }; },
  v: {
    chat: (s) => `<div class="chat si-chat" role="log">${s.ch.map((x) => `<div class="m ${x[0] ? 'yo' : ''}">${esc(x[1])}</div>`).join('')}</div><div class="acts">${(s.esp ? s.h.filter((x) => !x[1]).map((x) => x[0]) : s.mio >= 0 ? ['Quiero cambiar el horario', 'Cancelar mi turno', `Consulta por ${s.V[3]}`] : [`Quiero un turno para ${s.V[0].toLowerCase()}`, '¿Qué horarios tienen?', `Consulta por ${s.V[3]}`]).map((t) => b('di:' + t, t)).join('')}</div><form class="si-f"><input name="t" maxlength="140" placeholder="O escribí lo que quieras" aria-label="Tu mensaje" autocomplete="off"><button class="go">Enviar</button></form>`,
    agenda: (s) => caja('Agenda de mañana', `<div class="slots">${s.h.map((x, i) => `<b>${x[0]}</b><span class="${i === s.mio ? 'mine' : ''}">${x[1] || 'Libre'}</span>`).join('')}</div>`) + nota(s.mio >= 0 ? 'El turno lo anotó el asistente. Antes de la hora sale un recordatorio.' : 'Pedí un turno en Consultas y mirá cómo aparece acá.'),
    pend: (s) => caja('Para que responda una persona', s.pe.map((x, i) => fila(x[1], `Derivado a las ${x[0]}`, x[2] ? pill('Asignado', 'ok') : b('as:' + i, 'Tomar', 'go'))).join('')),
    trab: (s) => (s.mio < 0 ? nota('Cuando hay un turno, acá se sigue hasta el final.') + b('ir:chat', 'Pedir un turno', 'go') : caja(s.V[0], linea([['Turno confirmado', 'Asistente'], ['Recibido', 'Recepción'], ['En curso', 'Responsable'], ['Listo', 'Aviso automático al cliente']].map((x, i) => [x[0], x[1], i <= s.est])) + (s.est < 3 ? b('sig', 'Pasar al siguiente estado', 'go') : '<p class="si-msg">Se avisó al cliente por WhatsApp.</p>'))),
    rep: (s) => mets([[s.nc + 37, 'Consultas atendidas'], [s.mio >= 0 ? 13 : 12, 'Turnos agendados'], [s.pe.length, 'Pasadas a una persona'], [0, 'Sin responder']]) + nota('El reporte del día junta lo que atendió el asistente y lo que derivó.'),
  },
  a: {
    di: (s, t) => { s.ch.push([1, t]); s.nc++; const q = norm(t), lib = s.h.filter((x) => !x[1]).map((x) => x[0]), hora = s.h.findIndex((x) => !x[1] && (q.includes(x[0]) || q.includes(x[0].replace(/^0/, '')) || (s.esp && new RegExp(`(^|\\D)${+x[0].slice(0, 2)}(\\D|$)`).test(q) && !/30/.test(q) && x[0].endsWith('00')))); let r;
      if (/cancel|anul/.test(q)) { if (s.mio >= 0) { s.h[s.mio][1] = ''; s.mio = -1; s.est = 0; r = 'Listo, cancelé tu turno y liberé el horario. Si querés, busco otro día.'; } else r = 'No encuentro un turno a tu nombre. ¿Querés pedir uno?'; s.esp = 0; }
      else if (s.esp && hora >= 0) { if (s.mio >= 0) s.h[s.mio][1] = ''; s.mio = hora; s.h[hora][1] = s.V[0] + ' · Vos'; s.esp = 0; s.est = 0; r = `Quedaste mañana a las ${s.h[hora][0]} para ${s.V[0].toLowerCase()}. Te mando un recordatorio antes.`; }
      else if (/persona|humano|queja|reclamo|ruido|dolor|duele|diagnost|precio|cuanto|sale|cuesta/.test(q)) { s.pe.unshift(['18:47', /persona|humano|queja|reclamo/.test(q) ? 'Pidió hablar con una persona' : 'Consulta que necesita diagnóstico', 0]); s.esp = 0; r = `Eso lo tiene que ver alguien del ${s.V[4]}. Ya le pasé tu consulta con toda la charla.`; }
      else if (/turno|horario|lugar|cambiar|reagend|manana|cita|reserv|agend/.test(q)) { s.esp = 1; r = `${s.mio >= 0 ? 'Dale, lo cambiamos.' : 'Claro.'} Mañana tengo ${lib.join(', ')}. ¿Cuál te sirve?`; }
      else if (/gracias|genial|perfecto/.test(q)) r = 'A vos. Cualquier cosa me escribís.'; else if (/^(hola|buenas|buen)/.test(q)) r = 'Hola. ¿Querés pedir un turno o hacer una consulta?';
      else r = 'En esta prueba puedo darte un turno, cambiarlo, cancelarlo o pasarte con una persona.'; s.ch.push([0, r]); },
    as: (s, i) => { s.pe[i][2] = 1; }, sig: (s) => { s.est++; },
  },
};

// ---- Aplicación de clientes y trabajos para talleres
const T_E = ['Presupuestado', 'En curso', 'Entregado', 'Cobrado'];
const clientes = {
  nombre: 'Clientes, trabajos y cobros', origen: 'Talleres y oficios', resumen: 'Cada trabajo avanza hasta quedar cobrado, y el historial queda guardado.',
  nav: [['hoy', 'Hoy'], ['trab', 'Trabajos'], ['cobrar', 'Por cobrar'], ['hist', 'Historial'], ['rec', 'Recordatorios']], ini: 'cobrar',
  datos: () => ({ t: [['Cliente de ejemplo A', 'Revisión de tablero', 60, 2], ['Cliente de ejemplo B', 'Cambio de enchufes', 45, 1], ['Cliente de ejemplo C', 'Instalación de luminarias', 140, 2], ['Cliente de ejemplo D', 'Cambio de térmica', 45, 0]], r: 0 }),
  v: {
    hoy: (s) => mets([[64, 'Clientes'], [18, 'Trabajos del mes'], [s.t.filter((x) => x[3] === 1).length, 'En curso'], [s.t.filter((x) => x[3] === 2).length, 'Por cobrar']]) + caja('Trabajos de hoy', s.t.map((x) => fila(x[1], x[0], pill(T_E[x[3]], x[3] === 3 ? 'ok' : ''))).join('')),
    trab: (s) => caja('Trabajos', s.t.map((x, i) => fila(`${x[1]} · USD ${x[2]}`, x[0], x[3] < 3 ? b('t:' + i, `Pasar a ${T_E[x[3] + 1].toLowerCase()}`, 'go') : pill('Cobrado', 'ok'))).join('')),
    cobrar: (s) => { const p = s.t.filter((x) => x[3] === 2); return mets([[`USD ${p.reduce((a, x) => a + x[2], 0)}`, 'Entregado sin cobrar']]) + caja('Por cobrar', s.t.map((x, i) => (x[3] === 2 ? fila(`${x[0]} · USD ${x[2]}`, x[1], b('t:' + i, 'Marcar cobrado', 'go')) : '')).join('') || nota('No queda nada por cobrar.')); },
    hist: (s) => caja('Historial de Cliente de ejemplo A', fila('Revisión de tablero', 'Hoy', 'USD 60') + fila('Cambio de térmica', '14/10', 'USD 45') + fila('Tablero de luz', '03/03', 'USD 140')),
    rec: (s) => caja('Próximo control', fila('Cliente de ejemplo A', 'Se acerca la fecha del control de su instalación', s.r ? pill('Preparado', 'ok') : b('r', 'Preparar aviso', 'go'))),
  },
  a: { t: (s, i) => { s.t[i][3]++; }, r: (s) => { s.r = 1; } },
};

// ---- Pedidos por WhatsApp con panel
const P_E = ['Pendiente de confirmar', 'En preparación', 'Despachado', 'Entregado'];
const pedidos = {
  nombre: 'Pedidos por WhatsApp', origen: 'Distribuidoras', resumen: 'Mandá un pedido como cliente y seguilo en el panel.',
  nav: [['wa', 'WhatsApp'], ['ped', 'Pedidos de hoy'], ['seg', 'Seguimiento'], ['inf', 'Informe']], ini: 'wa',
  datos: () => ({ ch: [[1, 'Hola, ¿cuánto sale y se puede pagar en cuotas?'], [0, 'Hola. El precio está en la ficha y se puede pagar en 3 cuotas. ¿Cuál te interesa?']], p: [['10:45', 'Cliente de ejemplo B', 'Pago en cuotas', 1], ['09:10', 'Cliente de ejemplo A', '3 productos · envío', 2]], f: 0, s: 0 }),
  v: {
    wa: (s) => `<div class="chat si-chat" role="log">${s.ch.map((x) => `<div class="m ${x[0] ? 'yo' : ''}">${x[1]}</div>`).join('')}</div><div class="acts">${s.f ? b('ir:ped', 'Ver el pedido en el panel', 'go') : b('pide:3 cuotas', 'Quiero el de 3 cuotas, con envío') + b('pide:pago con tarjeta', 'Lo pago con tarjeta y lo retiro')}</div>`,
    ped: (s) => caja('Pedidos de hoy', s.p.map((x, i) => fila(`${x[0]} · ${x[1]}`, x[2], `<span class="si-r">${pill(P_E[x[3]], x[3] === 3 ? 'ok' : x[3] ? '' : 'av')}${x[3] < 3 ? b('p:' + i, 'Avanzar', 'go', `aria-label="Avanzar el pedido de ${x[1]}"`) : ''}</span>`)).join('')) + nota('Al despachar, el cliente recibe el aviso por WhatsApp.'),
    seg: (s) => caja('Oportunidades abiertas', fila('Consulta por financiación', 'Próxima acción: llamar el jueves', s.s ? pill('Hecho', 'ok') : b('s', 'Marcar hecho', 'go')) + fila('Presupuesto enviado', 'Próxima acción: confirmar pedido', pill('Esperando'))),
    inf: (s) => mets([[38 + s.f, 'Consultas atendidas'], [12 + s.f, 'Pedidos registrados'], [4, 'Pasadas a una persona'], [0, 'Sin responder']]),
  },
  a: { pide: (s, t) => { s.f = 1; s.ch.push([1, `Quiero pedirlo, ${t}.`], [0, 'Perfecto, registré tu pedido. Te aviso cuando salga.']); s.p.unshift(['18:42', 'Cliente de ejemplo D', 'Pedido nuevo · ' + t, 0]); }, p: (s, i) => { const x = s.p[i]; x[3]++; if (x[3] === 2 && x[0] === '18:42') s.ch.push([0, 'Tu pedido fue despachado. Te avisamos cuando llegue.']); }, s: (s) => { s.s = 1; } },
};

// ---- CRM comercial
const C_E = ['Sin contactar', 'Contacto iniciado', 'Conversación abierta', 'Exploración o diagnóstico', 'Propuesta presentada', 'Negociación', 'Ganado'];
const crm = {
  nombre: 'CRM comercial multicanal', origen: 'Equipos comerciales', resumen: 'Mové una empresa por el embudo y mirá quién espera respuesta.',
  nav: [['hoy', 'Hoy'], ['emb', 'Embudo'], ['reu', 'Reuniones'], ['can', 'Canales']], ini: 'emb', datos: () => ({ e: [['Empresa de ejemplo A', 'WhatsApp', 2, 1], ['Empresa de ejemplo B', 'Email', 1, 0], ['Empresa de ejemplo C', 'Instagram', 4, 1], ['Empresa de ejemplo D', 'WhatsApp', 0, 0]], r: 0 }),
  v: {
    hoy: (s) => caja('Nos toca responder', s.e.map((x, i) => (x[3] ? fila(x[0], x[1] + ' · ' + C_E[x[2]], b('resp:' + i, 'Registrar respuesta', 'go')) : '')).join('') || nota('Todo respondido. El resto espera al prospecto.')),
    emb: (s) => `<div class="si-emb">${C_E.map((t, k) => { const l = s.e.map((x, i) => [x, i]).filter(([x]) => x[2] === k); return `<div class="${l.length ? 'on' : ''}"><h4>${t} <small>${l.length}</small></h4>${l.map(([x, i]) => `<div class="si-card"><b>${x[0]}</b><small>${x[1]}</small>${k < 6 ? b('m:' + i, 'Avanzar', 'go', `aria-label="Avanzar ${x[0]}"`) : ''}</div>`).join('')}</div>`; }).join('')}</div>`,
    reu: (s) => caja('Reuniones', fila('Empresa de ejemplo C', 'Jueves 15:00 · propuesta', s.r ? pill('Resultado registrado', 'ok') : b('r', 'Registrar resultado', 'go'))),
    can: (s) => mets(['Email', 'WhatsApp', 'Instagram'].map((c) => [s.e.filter((x) => x[1] === c).length, c])) + caja('Una ficha por empresa', nota('Los tres canales caen en la misma ficha, así se ve toda la conversación junta.')),
  },
  a: { m: (s, i) => { s.e[i][2]++; }, resp: (s, i) => { s.e[i][3] = 0; }, r: (s) => { s.r = 1; } },
};

export const SISTEMAS = { ventas, tienda, asistente, socios, viajes, cargas, camaras, pedidos, clientes, crm };

export function montar(el, id, o = {}) {
  const S = SISTEMAS[id], s = S.datos(o); let vista = o.vista || S.ini;
  el.className = 'dm si'; el.dataset.sis = id;
  el.innerHTML = `<div class="si-top"><b class="si-marca"></b><span>Datos de ejemplo</span></div><div class="si-cu"><div class="si-nav" role="group" aria-label="Módulos">${S.nav.map(([k, t]) => `<button type="button" data-a="ir:${k}">${t}</button>`).join('')}</div><div class="si-m"><div class="si-v" aria-live="polite"></div></div></div>`;
  const q = (x) => el.querySelector(x); q('.si-marca').textContent = o.marca || S.origen;
  const pinta = () => { q('.si-v').innerHTML = S.v[vista](s); el.querySelectorAll('.si-nav button').forEach((x) => { const on = x.dataset.a === 'ir:' + vista; x.setAttribute('aria-pressed', String(on)); if (on) { const n = x.parentElement; n.scrollLeft = x.offsetLeft - n.offsetLeft - 20; } }); const c = q('.si-chat'); if (c) c.scrollTop = 1e6; };
  const ir = (a) => { const i = a.indexOf(':'), n = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i + 1); if (n === 'ir') vista = v; else { const d = S.a[n](s, v); if (d) vista = d; } pinta(); };
  el.onclick = (e) => { const x = e.target.closest('[data-a]'); if (!x || x.disabled) return; const a = x.dataset.a; ir(a); const y = [...el.querySelectorAll('[data-a]')].find((z) => z.dataset.a === a && !z.disabled); (y || q('.si-nav [aria-pressed=true]')).focus({ preventScroll: true }); };
  el.oninput = (e) => { const r = e.target.dataset.r; if (!r) return; s[r] = +e.target.value; pinta(); q(`[data-r=${r}]`).focus({ preventScroll: true }); };
  el.onsubmit = (e) => { e.preventDefault(); const t = e.target.elements.t?.value.trim(); if (t) { ir('di:' + t); q('.si-f input')?.focus({ preventScroll: true }); } };
  pinta(); return { ir: (v) => ir('ir:' + v) };
}
