// Piezas de una solución a medida, en el orden en que ocurren. `c` es cómo se llama al cliente en ese negocio.
// `cerca` apunta a los prototipos ya creados que tienen esa pieza.
export const PIEZAS = [
  { id: 'mensajes', n: 'Contestar mensajes', t: (c) => `${c.un} te escribe y le contesta al momento, a cualquier hora.`, m: '<span class="w">¿Hay lugar?</span><span class="g">Sí, ¿qué día?</span>', cerca: ['asistente-reservas', 'asistente-odontologico'] },
  { id: 'camaras', n: 'Mirar con cámaras', t: () => 'Las cámaras cuentan la gente y te avisan cuando pasa algo.', m: '<div class="ca"><i style="left:12%;top:26%;width:20%;height:52%"></i><i style="left:42%;top:20%;width:18%;height:55%"></i><i class="r" style="left:70%;top:32%;width:20%;height:50%"></i></div>', cerca: ['camaras-restaurante'] },
  { id: 'turnos', n: 'Dar turnos o reservas', t: (c) => `${c.el} elige día y hora, y queda anotado en tu agenda.`, m: '<span>Martes<b>16:30</b></span><div class="h"><i></i><i></i><i class="o"></i><i></i><i></i><i class="o"></i><i></i><i></i></div>', cerca: ['asistente-reservas', 'clinica-dental', 'taller'] },
  { id: 'presupuestos', n: 'Pasar presupuestos', t: () => 'El presupuesto sale armado y se acepta desde el teléfono.', m: '<span>Materiales<b>$ 4.200</b></span><span>Trabajo<b>$ 6.800</b></span><div class="bt">Aceptar</div>', cerca: ['taller', 'clinica-dental'] },
  { id: 'pedidos', n: 'Tomar pedidos', t: () => 'El pedido entra completo y le llega a quien lo prepara.', m: '<span>Pedido 128<b>3 cosas</b></span><div class="ba"><i style="width:64%"></i></div><span>En preparación</span>', cerca: ['menu-restaurante'] },
  { id: 'cobros', n: 'Cobrar', t: (c) => `${c.el} paga con un link y el pago se anota solo.`, m: '<span>A pagar<b>$ 2.450</b></span><div class="bt">Pagar</div>', cerca: ['gimnasio', 'menu-restaurante'] },
  { id: 'stock', n: 'Controlar el stock', t: () => 'Se descuenta lo que usaste y te avisa antes de que falte.', m: '<span>Quedan<b>6 de 40</b></span><div class="ba"><i style="width:15%;background:#ffc24d"></i></div><span>Conviene reponer</span>', cerca: ['taller', 'menu-restaurante'] },
  { id: 'ficha', n: 'Guardar la historia de cada cliente', t: (c) => `Todo queda en la ficha de ${c.del}, sin buscar en cuadernos.`, m: '<span>12 mar<b>Consulta</b></span><span>4 jun<b>Trabajo</b></span><span>9 oct<b>Control</b></span>', cerca: ['clinica-dental', 'taller'] },
  { id: 'avisos', n: 'Mandar recordatorios', t: (c) => `Cuando toca volver, ${c.elm} recibe un mensaje.`, m: '<span class="g">Ya pasaron 6 meses. ¿Te reservo un lugar?</span>', cerca: ['asistente-odontologico', 'gimnasio'] },
  { id: 'panel', n: 'Ver cómo viene el negocio', t: () => 'Vos abrís el panel y ves qué entró, qué falta y qué hacer hoy.', m: '<div class="co"><i style="height:38%"></i><i style="height:55%"></i><i style="height:47%"></i><i style="height:72%"></i><i style="height:66%"></i><i style="height:94%"></i></div>', cerca: ['gimnasio', 'taller'] },
];
// si el negocio se parece a un rubro ya hecho, ese pesa más al sugerir
export const PARECIDO = [[/veterin|cl[ií]nic|consultor|m[eé]dic|odont|dentist|kinesi|psic|fisio|nutri|est[eé]tic|peluquer|barber/i, 'Odontología'], [/restau|\bbar\b|caf[eé]|pizz|parrill|rotiser|panad|helader|comida/i, 'Restaurantes'], [/\bgim|\bclub|crossfit|pilates|yoga|danza/i, 'Gimnasios'], [/taller|mec[aá]nic|gomer|chap|repuest|service|electr/i, 'Talleres mecánicos']];
const c = (un, el) => ({ un, el, elm: el[0].toLowerCase() + el.slice(1), del: `cada ${el.split(' ')[1]}` });
export const CLIENTE = [
  [/cl[ií]nic|consultor|m[eé]dic|odont|dentist|kinesi|psic|fisio|nutri/i, c('Un paciente', 'El paciente')], [/hotel|hostel|caba[ñn]|motel|posada|hosped/i, c('Un huésped', 'El huésped')],
  [/escuela|academia|colegio|instituto|curso|profesor|idioma|jard[ií]n/i, c('Un alumno', 'El alumno')], [/\bgim|\bclub|crossfit|pilates|yoga/i, c('Un socio', 'El socio')], [/./, c('Un cliente', 'El cliente')],
];
