/* Motor de reservas de Marea Baja. WhatsApp y teléfono usan la misma agenda y las mismas reglas. Todo en memoria. */
const NEG = { n: 'Marea Baja', c: null };
const MESAS = [[1, 2], [2, 2], [3, 2], [4, 4], [5, 4], [6, 4], [7, 4], [8, 6], [9, 8]];
const DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CFG = { cierra: [1], desde: 20, hasta: 23, dura: 2, sena: 6, monto: 300, rec: true, masc: true };
const fecha = d => { const x = new Date(); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + d); return x; };
const dow = d => fecha(d).getDay(), dia = d => d === 0 ? 'hoy' : d === 1 ? 'mañana' : `el ${DS[dow(d)]} ${fecha(d).getDate()}`, hora = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${h % 1 ? '30' : '00'}`, abre = d => !CFG.cierra.includes(dow(d));
const pesos = n => '$ ' + n.toLocaleString('es-UY'), gente = n => n === 1 ? '1 persona' : n + ' personas';
let RES = [], rid = 1, CHATS = [];
const viva = r => r.st !== 'cancelada', mia = () => RES.filter(r => r.me && viva(r)).at(-1);
const libre = (d, h, n, sin) => MESAS.filter(([, c]) => c >= n).sort((a, b) => a[1] - b[1]).find(([t]) => !RES.some(r => r !== sin && viva(r) && r.d === d && r.t === t && Math.abs(r.h - h) < CFG.dura))?.[0];
const turnos = (d, n, sin) => { const l = [], a = new Date(), ya = d ? 0 : a.getHours() + a.getMinutes() / 60; if (abre(d)) for (let h = CFG.desde; h <= CFG.hasta; h += .5) if (h > ya && libre(d, h, n, sin)) l.push(h); return l; };
const alta = o => { const r = { id: rid++, st: 'confirmada', ch: 'mano', note: '', sena: null, ...o }; r.t ??= libre(r.d, r.h, r.n); if (!r.t) return null; RES.push(r); return r; };
function sembrar() {
  RES = []; const N = [['Familia Otero', 6], ['Ana Lucía Prieto', 2], ['Rodrigo Bentancor', 4], ['Carla Fleitas', 2], ['Estudio Nahuel', 8], ['Mateo Rivero', 3], ['Silvia Garay', 4], ['Joaquín Lemes', 2], ['Paula Viana', 5], ['Hugo Cardozo', 2], ['Micaela Duarte', 4], ['Tomás Etcheverry', 3]], T = ['', '', 'Cumpleaños', '', 'Mesa tranquila', '', 'Silla para bebé', '', 'Una persona celíaca'], C = ['wa', 'tel', 'wa', 'wa', 'mano'];
  for (let d = 0; d < 7; d++) { if (!abre(d)) continue; const q = [5, 6, 8, 10, 9, 7, 6][(dow(d) + 6) % 7] || 6; for (let i = 0; i < q; i++) { const [name, n] = N[(i * 5 + d * 3) % N.length], h = 20 + ((i * 3 + d) % 7) * .5; alta({ d, h, n, name, ch: C[(i + d) % 5], note: T[(i * 2 + d) % 9], st: (i + d) % 3 ? 'confirmada' : 'sin confirmar', sena: n >= 6 ? 'pagada' : null }); } }
  CHATS = [{ name: 'Lorena P.', ch: 'wa', x: 'Preguntó si hay estacionamiento', ok: 1, h: 'hace 12 min' }, { name: 'Número privado', ch: 'tel', x: 'Reservó para 4', ok: 1, h: 'hace 26 min' }, { name: 'Estudio Nahuel', ch: 'wa', x: '¿Pueden preparar un menú cerrado para 20 personas en enero?', ok: 0, h: 'hace 40 min' }];
}
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11 };
/* entiende día, hora y cantidad escritos de corrido: "mañana a las 21 para 4" */
function leer(t, ask) {
  let s = norm(t).replace(/\b(un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once)\b(?! momento)/g, m => NUM[m]); const o = {}; let m;
  if (/pasado manana/.test(s)) o.d = 2; else if (/\bhoy\b|esta noche/.test(s)) o.d = 0; else if (/\bmanana\b/.test(s)) o.d = 1; else for (let i = 0; i < 7; i++) if (new RegExp('\\b' + norm(DS[dow(i)])).test(s)) { o.d = i; break; }
  if ((m = s.match(/(\d{1,2})\s*(personas?|pers\b|comensales|lugares|adultos)/) || s.match(/(?:somos|seriamos|vamos|para|seremos)\s+(?:como\s+)?(\d{1,2})(?![:.]\d|\s*(?:hs?\b|y media))/))) { o.n = +m[1]; s = s.replace(m[0], ' '); }
  if (o.d === undefined && (m = s.match(/\b(?:el|dia)\s+(\d{1,2})\b(?!\s*(?:hs?|:))/))) { for (let i = 0; i < 7; i++) if (fecha(i).getDate() === +m[1]) o.d = i; if (o.d === undefined) o.lejos = true; s = s.replace(m[0], ' '); }
  else if (o.d !== undefined) s = s.replace(/(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\s+\d{1,2}\b/, ' ');
  if ((m = s.match(/(?:a las|las|tipo|a la|sobre las)\s*(\d{1,2})(?:[:.](\d{2}))?( y media)?/) || s.match(/\b(\d{1,2})[:.](\d{2})/) || s.match(/\b(\d{1,2})( y media)?\s*(?:hs?\b|horas)/))) { let h = +m[1]; if (h < 12) h += 12; if (h === 12) h = 24; o.h = h + (/^[3-5]/.test(m[2] || '') && m[2].length === 2 || /y media/.test(m[0]) ? .5 : 0); s = s.replace(m[0], ' '); }
  if ((m = s.match(/^\D*(\d{1,2})\D*$/))) { const x = +m[1]; if (ask === 'n' && o.n === undefined) o.n = x; if (ask === 'h' && o.h === undefined) o.h = x < 12 ? x + 12 : x; }
  return o;
}
const FAQ = [[/horario|abren|abierto|cierran|que dias/, () => `Abrimos de ${hora(CFG.desde)} a ${hora(CFG.hasta + 1)}. ${CFG.cierra.length ? 'Los ' + CFG.cierra.map(x => DS[x] + (/s$/.test(DS[x]) ? '' : 's')).join(' y ') + ' descansamos.' : 'Todos los días.'}`], [/donde|direcc|ubicac|llego|queda/, () => 'Estamos en la rambla, frente al muelle viejo. Te dejo el mapa cuando reservás.'], [/estacion|auto|parking/, () => 'Hay estacionamiento sobre la rambla y es gratis después de las 20.'], [/menu|carta|plato|pescado|comida|precio/, () => 'Es cocina de mar: pesca del día a la plancha, chipirones, cazuela y dos platos sin pescado. Los principales van de $ 590 a $ 980.'], [/celiac|gluten|vegetar|vegan|alerg/, () => 'Sí, tenemos platos sin gluten y vegetarianos. Si reservás, lo dejo anotado para la cocina.'], [/perro|mascota/, () => CFG.masc ? 'Sí, en la terraza son bienvenidas. Lo anoto en la reserva si querés.' : 'Por ahora no podemos recibir mascotas.'], [/tarjeta|pago|efectivo|mercado pago/, () => 'Aceptamos efectivo, tarjetas y Mercado Pago.'], [/cumple|torta/, () => 'Podés traer la torta sin costo. Avisame al reservar y te guardamos una mesa linda.']];
const nuevo = () => ({ ask: null }), quick = (...l) => l;
/* responde un mensaje. Devuelve {r: textos, q: respuestas rápidas, pago, fin} y toca la agenda si hace falta */
function responder(c, t, ch) {
  const s = norm(t), o = leer(t, c.ask), res = mia(), ini = quick('Quiero reservar', res ? 'Cambiar mi reserva' : '¿A qué hora abren?', res ? 'Cancelar mi reserva' : '¿Hay estacionamiento?');
  const out = (r, q = [], x = {}) => ({ r: [].concat(r), q, ...x });
  if (c.ask === 'rec') { if (/cancel|no puedo|no voy/.test(s)) { c.ask = 'baja'; return responder(c, 'si', ch); } if (/confirm|si\b|dale|ahi/.test(s)) { c.ask = null; if (res) res.st = 'confirmada'; return out('¡Buenísimo! Quedó confirmada. Te esperamos.', ini, { cambio: res }); } }
  if (c.ask === 'baja') { if (/^(si|dale|cancel|confirm)/.test(s) && res) { res.st = 'cancelada'; c.ask = null; return out(`Listo, cancelé la reserva d${res.d < 2 ? 'e ' : ''}${dia(res.d)} a las ${hora(res.h)}. Ese lugar ya quedó libre.`, quick('Quiero reservar'), { libero: res }); } if (/^no|dej/.test(s)) { c.ask = null; return out('Perfecto, la dejo como está.', ini); } }
  if (/hablar con|una persona de|humano|encargad|que me atienda|que me llamen/.test(s)) { const x = { name: res?.name || 'Tu chat', ch, x: 'Pide hablar con una persona', ok: 0, h: 'recién', me: ch === 'wa' }; CHATS.unshift(x); c.ask = null; return out('Le paso tu mensaje al encargado. Te contesta por WhatsApp en un rato.', ini, { chat: x }); }
  if (/cancel|anular|no voy a poder/.test(s)) { if (!res) return out('No encuentro ninguna reserva con este número. ¿Querés hacer una?', quick('Quiero reservar')); c.ask = 'baja'; return out(`Tenés ${dia(res.d)} a las ${hora(res.h)} para ${gente(res.n)}. ¿La cancelo?`, quick('Sí, cancelala', 'No, dejala')); }
  if (/cambi|modific|mover|pasar(la)? /.test(s) && c.ask !== 'cambio' && res) { Object.keys(c).forEach(k => delete c[k]); Object.assign(c, { ask: 'cambio', edit: res, d: res.d, h: res.h, n: res.n }); if (o.d === undefined && o.h === undefined && o.n === undefined) return out(`Tenés ${dia(res.d)} a las ${hora(res.h)} para ${gente(res.n)}. ¿Qué cambiamos?`, quick('Una hora más tarde', 'Somos ' + (res.n + 1), 'Otro día')); }
  if (c.ask === 'cambio' && /mas tarde/.test(s)) o.h = Math.min(CFG.hasta, c.h + 1); if (c.ask === 'cambio' && /mas temprano/.test(s)) o.h = Math.max(CFG.desde, c.h - 1);
  if (c.ask === 'cambio' && /otro dia/.test(s)) { c.d = undefined; c.ask = 'd'; return out('¿Para qué día?', diasQ()); }
  const f = FAQ.find(([re]) => re.test(s)), pide = /reserv|mesa|lugar|turno/.test(s) || o.d !== undefined || o.n !== undefined || o.h !== undefined || o.lejos;
  if (f && !(c.ask === 'nota') && !(/reserv/.test(s) && !/\?/.test(t)) && o.n === undefined && o.h === undefined) { const g = f[1](); return c.ask ? out([g, pregunta(c)], sug(c)) : out(g, ini); }
  if (c.ask === 'nombre') { const n = t.replace(/^(soy|a nombre de|me llamo|es|mi nombre es)\s+/i, '').trim().slice(0, 28); if (n.length < 2 || /\d/.test(n)) return out('¿A nombre de quién la anoto?'); c.name = n[0].toUpperCase() + n.slice(1); c.ask = 'nota'; return out(`Gracias, ${c.name.split(' ')[0]}. ¿Hay algo que tengamos que saber?`, quick('Nada especial', 'Es un cumpleaños', 'Silla para bebé', 'Alguien es celíaco')); }
  if (c.ask === 'nota') { c.note = /^(nada|no\b)/.test(s) ? '' : t.replace(/^es un /i, '').slice(0, 60); return cerrar(c, ch, out, ini); }
  if (!c.ask && !pide) return out(/hola|buen/.test(s) ? `Hola, soy el asistente de ${NEG.n}. ¿En qué te ayudo?` : 'Eso prefiero que te lo conteste una persona. ¿Querés que le avise al encargado, o te ayudo con una reserva?', /hola|buen/.test(s) ? ini : quick('Avisale al encargado', 'Quiero reservar'));
  if (o.lejos) { c.ask = 'd'; return out(`Por ahora tomo reservas hasta ${dia(6)}. ¿Qué día te queda bien?`, diasQ()); }
  ['d', 'h', 'n'].forEach(k => { if (o[k] !== undefined) c[k] = o[k]; }); c.ask ||= 'd';
  if (c.d !== undefined && !abre(c.d)) { const x = DS[dow(c.d)]; c.d = undefined; c.ask = 'd'; return out(`Los ${x}${/s$/.test(x) ? '' : 's'} descansamos. ¿Te sirve otro día?`, diasQ()); }
  if (c.n !== undefined && (c.n < 1 || c.n > 8)) { const g = c.n; c.n = undefined; c.ask = 'n'; if (g < 1) return out('¿Cuántas personas serían?', quick('2', '4', '6')); const x = { name: 'Tu chat', ch, x: `Quiere venir con ${g} personas`, ok: 0, h: 'recién', me: ch === 'wa' }; CHATS.unshift(x); c.ask = null; return out(`Para ${g} hay que juntar mesas, así que lo ve el encargado. Ya le avisé y te escribe.`, ini, { chat: x }); }
  if (c.d === undefined) { const rep = c.ask === 'd' && c.vio, k = o.n !== undefined || o.h !== undefined; c.ask = 'd'; c.vio = true; return out(k ? `Anoté ${[o.n && gente(o.n), o.h && 'a las ' + hora(o.h)].filter(Boolean).join(', ')}. ¿Qué día sería?` : rep ? 'No te entendí el día. Podés decirme, por ejemplo, "el viernes".' : 'Dale. ¿Para qué día?', diasQ(c.n)); }
  if (c.n === undefined) { c.ask = 'n'; return out(`Perfecto, ${dia(c.d)}. ¿Cuántos son?`, quick('2', '4', '6')); }
  const l = turnos(c.d, c.n, c.edit);
  if (!l.length) { const p = dia(c.d); c.d = undefined; c.ask = 'd'; return out(`Para ${gente(c.n)} ya no me queda lugar ${p}. ¿Probamos otro día?`, diasQ(c.n)); }
  if (c.h === undefined || !l.includes(c.h)) { const had = c.h; c.ask = 'h'; const q = had === undefined ? [l[0], l[l.length >> 1], l.at(-1)] : [...l].sort((a, b) => Math.abs(a - had) - Math.abs(b - had)).slice(0, 3); c.h = undefined; const u = [...new Set(q)].sort((a, b) => a - b).map(hora); return out(had === undefined ? `Para ${gente(c.n)} ${dia(c.d)} tengo ${lista(u)}. ¿Cuál te sirve?` : `A las ${hora(had)} no me queda mesa para ${gente(c.n)}. Tengo ${lista(u)}.`, u); }
  if (c.edit) { const r = c.edit, t2 = libre(c.d, c.h, c.n, r); Object.assign(r, { d: c.d, h: c.h, n: c.n, t: t2, nu: true }); if (c.n >= CFG.sena && !r.sena) { r.sena = 'pendiente'; r.st = 'falta la seña'; } Object.keys(c).forEach(k => delete c[k]); return out(`Listo, la cambié: ${dia(r.d)} a las ${hora(r.h)}, ${gente(r.n)}. Mesa ${r.t}.`, ini, { cambio: r, pago: r.sena === 'pendiente' ? r : null }); }
  if (!c.name) { c.ask = 'nombre'; return out(`Te guardo ${dia(c.d)} a las ${hora(c.h)} para ${gente(c.n)}. ¿A nombre de quién?`, res ? [res.name] : []); }
  return cerrar(c, ch, out, ini);
}
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' o ' + l.at(-1);
const diasQ = (n = 2) => [0, 1, 2, 3, 4, 5, 6].filter(d => turnos(d, n).length).slice(0, 4).map(d => d < 2 ? ['Hoy', 'Mañana'][d] : DS[dow(d)][0].toUpperCase() + DS[dow(d)].slice(1));
const pregunta = c => ({ d: '¿Para qué día querés la mesa?', n: '¿Cuántos son?', h: '¿A qué hora?', nombre: '¿A nombre de quién?', cambio: '¿Qué cambiamos?', baja: '¿Cancelo la reserva?' }[c.ask] || ''), sug = c => c.ask === 'd' ? diasQ() : c.ask === 'n' ? ['2', '4', '6'] : c.ask === 'h' ? turnos(c.d, c.n).slice(0, 3).map(hora) : [];
function cerrar(c, ch, out, ini) {
  const pide = c.n >= CFG.sena, r = alta({ d: c.d, h: c.h, n: c.n, name: c.name, note: c.note, ch, me: true, nu: true, sena: pide ? 'pendiente' : null, st: pide ? 'falta la seña' : 'confirmada' });
  if (!r) { c.h = undefined; c.ask = 'h'; return out('Justo se ocupó ese horario. ¿Miramos otro?', turnos(c.d, c.n).slice(0, 3).map(hora)); }
  Object.keys(c).forEach(k => delete c[k]);
  return out(pide ? `Anotado: ${dia(r.d)} a las ${hora(r.h)}, ${gente(r.n)}, a nombre de ${r.name}. Para mesas de ${CFG.sena} o más pedimos una seña que se descuenta de la cuenta.${ch === 'tel' ? ' Te mando el link por WhatsApp.' : ''}` : `¡Listo, ${r.name.split(' ')[0]}! Te esperamos ${dia(r.d)} a las ${hora(r.h)}, ${gente(r.n)}. Te escribo el día antes para confirmar.`, [mia() ? 'Cambiar mi reserva' : '', 'Cancelar mi reserva', '¿Dónde quedan?'].filter(Boolean), { alta: r, pago: pide ? r : null });
}
if (typeof module !== 'undefined') module.exports = { responder, sembrar, nuevo, RES: () => RES, leer, CFG, turnos, libre, mia, dow, hora, abre };
