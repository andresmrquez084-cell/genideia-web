/* El turno: qué pasa en el salón, cuándo avisar y qué queda registrado. Todo en memoria, con datos inventados. */
const $ = (s, r = document) => r.querySelector(s), chica = () => matchMedia('(max-width:819px)').matches, ho = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m) % 60).padStart(2, '0')}`, pers = n => n === 1 ? '1 persona' : n + ' personas', du = m => m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${String(Math.round(m) % 60).padStart(2, '0')}`;
const NEG = { n: 'Bodegón Tranvía', c: null }, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ABRE = 20 * 60, CIERRA = 24.5 * 60, DIAS = [['lim', 'Una mesa pasa los', 'El tiempo empieza a contar cuando la gente se sienta.', 'min', 30, 150, 15], ['fila', 'En la puerta esperan', 'La cámara de la entrada cuenta cuántos son.', 'personas', 2, 10, 1]];
let C = { lim: 75, fila: 4, libre: true, wa: true }, EQ = [['Graciela Ponte', 'Dueña', 2], ['Bruno Sarli', 'Encargado', 2], ['Tati Méndez', 'Moza', 1], ['Nico Barboza', 'Mozo', 0]], NV = ['Sin acceso', 'Solo En vivo', 'Todo'], G, U = { v: 'vivo', kam: 0, sel: 3, f: 'todos' }, vel = .17, yo = null, tt, gid = 1, azs = 11;
const rnd = () => (azs = azs * 48271 % 2147483647) / 2147483647, cap = n => Salon.M[n - 1][1], cierraAv = (a, t, q) => Object.assign(a, { ok: t, q, r: G.t }), espera = () => G.fila.reduce((a, q) => a + q.p, 0), camDe = n => Salon.CAMS.findIndex(c => c.m.includes(n));
const toast = t => { if (Guia.activo) return; const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 4200); };
function empezar() {
  Salon.vacia(); azs = 11; G = { t: 21 * 60 + 8, mesas: Salon.M.map(([n]) => ({ n, g: 0, d: 0, p: 0, av: false })), fila: [], vis: [], av: [], ms: [['', 'Arrancó el turno. Te escribo si hay algo para mirar.', 20 * 60]], prox: 3, fin: false, hayf: false };
  [[1, 2, 1202, 1252], [2, 3, 1210, 1262], [5, 5, 1205, 1259], [6, 4, 1213, 1266], [10, 2, 1215, 1258]].forEach(([n, p, d, h]) => G.vis.push({ n, p, d, h }));
  [[2, 4, 1264.5, 70], [3, 3, 1199, 96], [5, 5, 1261, 82], [7, 4, 1238, 62], [8, 2, 1249, 58], [9, 6, 1226, 90]].forEach(([n, p, d, k]) => { const g = gid++; Salon.llega(g, p); Salon.sienta(g, n, true); Object.assign(G.mesas[n - 1], { g, p, d, sale: d + k }); });
  U.sel = 3; U.v0 = '';
}
function aviso(tipo, t, m, extra) { const a = { id: G.av.length, tipo, t: G.t, txt: t, m, ok: '', ...extra }; G.av.push(a); if (C.wa) G.ms.push(['', t, G.t, a.id]); if (tipo !== 'libre') toast(t); return a; }
function sentar(q, n) { const m = G.mesas[n - 1]; G.fila = G.fila.filter(x => x !== q); Salon.sienta(q.g, n); Object.assign(m, { g: q.g, p: q.p, d: G.t + 1, sale: G.t + 36 + rnd() * 42 + q.p * 2, av: false }); G.mov = true; }
function levantar(n) { const m = G.mesas[n - 1]; if (!m.g) return; Salon.levanta(n); G.vis.push({ n, p: m.p, d: m.d, h: G.t }); G.av.filter(a => a.m === n && a.tipo === 'mesa' && !a.ok).forEach(a => cierraAv(a, 'La mesa se desocupó', '')); Object.assign(m, { g: 0, p: 0, av: false }); const e = G.fila.reduce((a, q) => a + q.p, 0); if (e && C.libre) aviso('libre', `Se liberó la mesa ${n}, para ${cap(n)}. Hay ${pers(e)} esperando.`, n, { ok: 'Aviso de mesa libre' }); G.mov = true; }
function llega(p) { const q = { g: gid++, p, t: G.t }; G.fila.push(q); Salon.llega(q.g, p); G.mov = true; }
const libreP = p => G.mesas.filter(m => !m.g && cap(m.n) >= p).sort((a, b) => cap(a.n) - cap(b.n))[0];
function paso(d) {
  if (G.fin) return; const a = Math.floor(G.t); G.t += d; if (Math.floor(G.t) === a) return;
  if (G.t > G.prox + 1270 && G.t < 23.4 * 60) { G.prox += 5 + rnd() * 9 + (G.t > 22.5 * 60 ? 8 : 0); const e = G.fila.reduce((x, q) => x + q.p, 0); if (e < 9) llega([2, 2, 3, 4, 2, 5, 4][Math.floor(rnd() * 7)]); }
  G.mesas.forEach(m => { if (!m.g) return; const x = G.t - m.d; if (x >= C.lim && !m.av) { m.av = true; aviso('mesa', `La mesa ${m.n} lleva ${Math.floor(x)} minutos ocupada. Son ${pers(m.p)}.`, m.n); if (m.sale < G.t + 9) m.sale = G.t + 9; G.mov = true; } if (G.t > m.sale) levantar(m.n); });
  const q = G.fila.find(q => G.t - q.t > 3 && libreP(q.p)); if (q) sentar(q, libreP(q.p).n);
  G.fila.filter(q => G.t - q.t > 32).forEach(q => { Salon.seVa(q.g); G.fila = G.fila.filter(x => x !== q); G.seFue = (G.seFue || 0) + q.p; G.mov = true; });
  const e = G.fila.reduce((x, q) => x + q.p, 0); if (e >= C.fila && !G.hayf) { G.hayf = true; const l = G.mesas.filter(m => !m.g).length; aviso('fila', `Hay ${pers(e)} esperando en la puerta. ${l ? `Quedan ${l === 1 ? '1 mesa libre' : l + ' mesas libres'}.` : 'No queda ninguna mesa libre.'}`, 0); } if (e < C.fila) { if (G.hayf) G.av.filter(a => a.tipo === 'fila' && !a.ok).forEach(a => cierraAv(a, 'La fila bajó', '')); G.hayf = false; }
  if (G.t >= CIERRA) return cerrar(); datos();
}
function cerrar() { G.fin = true; G.mesas.forEach(m => { if (m.g) { G.vis.push({ n: m.n, p: m.p, d: m.d, h: G.t }); Salon.levanta(m.n); m.g = 0; } }); G.fila.forEach(q => Salon.seVa(q.g)); G.fila = []; G.av.forEach(a => a.ok || cierraAv(a, 'Cerró el turno', '')); const r = resumen(); G.ms.push(['', `Cerró el turno.\n${r.n} mesas atendidas, ${r.p} personas.\nTiempo promedio: ${du(r.pr)}.\nLa hora más llena fue a las ${ho(r.pico.t)}.`, G.t]); U.v = puede(2) ? 'rep' : 'vivo'; pinta(); }
/* ---------- reporte: sale de las visitas registradas ---------- */
function resumen() {
  const l = [...G.vis, ...G.mesas.filter(m => m.g).map(m => ({ n: m.n, p: m.p, d: m.d, h: G.t }))], hs = []; for (let t = ABRE; t < Math.max(G.t, 1290); t += 30) hs.push({ t, n: new Set(l.filter(x => x.d <= t + 15 && x.h > t + 15).map(x => x.n)).size });
  while (hs.length > 3 && !hs.at(-1).n) hs.pop(); const pico = hs.reduce((a, b) => b.n > a.n ? b : a, hs[0]), por = Salon.M.map(([n]) => { const q = l.filter(x => x.n === n); return { n, v: q.length, m: q.length ? q.reduce((a, x) => a + x.h - x.d, 0) / q.length : 0 }; });
  return { l, n: l.length, p: l.reduce((a, x) => a + x.p, 0), pr: l.reduce((a, x) => a + x.h - x.d, 0) / l.length, hs, pico, por, am: G.av.filter(a => a.tipo === 'mesa').length, af: G.av.filter(a => a.tipo === 'fila').length };
}
const puede = k => !yo || yo[2] >= k;
/* las noches anteriores, para comparar: [hace cuántos días, mesas, personas, minutos por mesa, avisos, se fueron sin mesa, hora más llena] */
const NOCHES = [[1, 31, 97, 64, 3, 2, 1290], [2, 38, 124, 71, 6, 5, 1320], [3, 36, 118, 68, 5, 4, 1290], [4, 29, 88, 61, 2, 0, 1260], [5, 24, 71, 58, 1, 0, 1290], [6, 22, 64, 55, 1, 0, 1260], [7, 26, 80, 60, 2, 1, 1290]];
