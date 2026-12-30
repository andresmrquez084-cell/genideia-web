// Prototipos navegables, uno por solución. Cada uno vive en public/prototipos/<app>/ y su página en /sistemas/<slug>/.
// `ancho` es el ancho mínimo con el que el prototipo se ve en su versión de escritorio: si la columna es más angosta, se achica a escala.
export type Prototipo = {
  slug: string; sector: string; nombre: string; app: string; ancho: number; color: string;
  /** qué resuelve, en una frase */ que: string; /** qué se cambia para llevarlo a otro negocio del mismo rubro */ adapta: string;
  probar: string[];
  areas: Area[];
};
/** Un área de la solución: un video propio, o la parte de un video largo que empieza en `desde`. La imagen es public/img/sistemas/areas/<id>.jpg y /sistemas/<slug>/#<id> la abre directo. */
export type Area = { id: string; titulo: string; detalle: string; src: string; poster: string; desde: number; dura: number };
const video = (n: string) => ({ src: `/videos/sistemas/${n}.mp4`, poster: `/videos/sistemas/${n}.jpg` });
const suelto = (n: string, dura: number, id: string, titulo: string, detalle: string): Area => ({ id, titulo, detalle, desde: 0, dura, ...video(n) });
const partes = (n: string, fin: number, l: [number, string, string, string][]): Area[] => l.map(([desde, id, titulo, detalle], i) => ({ id, titulo, detalle, desde, dura: (l[i + 1]?.[0] ?? fin) - desde, ...video(n) }));
export const PROTOTIPOS: Prototipo[] = [
  {
    slug: 'menu-restaurante', sector: 'Restaurantes', nombre: 'Menú digital con platos en 3D', app: '/prototipos/menu/index.html', ancho: 1080, color: '#4a1531',
    que: 'El cliente ve cada plato en 3D, pide y paga desde la mesa. Cocina, salón, carta y ventas se actualizan solos.', adapta: 'tu carta, tus precios y tus mesas',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Abrí un plato, giralo y mandá el pedido.', 'Seguilo en Cocina y en Salón.', 'En Carta, cambiá un precio y miralo en el teléfono.'],
    areas: partes('restaurante-menu', 62, [
      [6, 'carta-qr', 'Carta con código QR', 'El cliente escanea y ve la carta en su teléfono.'],
      [18.6, 'platos-3d', 'Platos en 3D', 'Gira el plato y lo ve de cerca antes de pedir.'],
      [32.6, 'recomendador', 'Recomendaciones', 'Un asistente sugiere según lo que tiene ganas de comer.'],
      [36.9, 'pedido-cocina', 'Pedidos y cocina', 'Pide desde la mesa y la comanda entra sola.'],
      [49.6, 'salon', 'Mozos y salón', 'Cada mozo sabe qué llevar y a qué mesa.'],
      [54.4, 'cuenta', 'Cuenta y pago', 'Divide la cuenta, paga y deja su opinión.'],
    ]),
  },
  {
    slug: 'asistente-reservas', sector: 'Restaurantes', nombre: 'Asistente de reservas', app: '/prototipos/reservas/index.html', ancho: 1080, color: '#12343b',
    que: 'Atiende por WhatsApp y por teléfono, toma la reserva y pide la seña. Vos ves el libro del día, el salón y tus clientes.', adapta: 'tus horarios, tus mesas y tus reglas',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Tocá un horario libre y cargá una reserva.', 'En Salón, cambiá la hora y mirá cómo se llena.', 'Probá el asistente y pedile una mesa como cliente.'],
    areas: partes('restaurante-asistente', 76, [
      [13.1, 'reserva-whatsapp', 'Reservas por WhatsApp', 'Pregunta día, hora y personas, y anota la mesa.'],
      [29.3, 'reserva-telefono', 'Reservas por teléfono', 'Atiende la llamada y conversa con el cliente.'],
      [41.6, 'preguntas', 'Preguntas y cambios', 'Responde lo de siempre y cambia o cancela reservas.'],
      [51.4, 'recordatorios', 'Recordatorios', 'Pide confirmación y libera la mesa si cancelan.'],
      [58, 'senas', 'Señas', 'Manda el link de pago para asegurar la mesa.'],
      [62.7, 'panel-reservas', 'Panel del encargado', 'El libro del día, el salón y los informes.'],
    ]),
  },
  {
    slug: 'camaras-restaurante', sector: 'Restaurantes', nombre: 'Cámaras con IA en el salón', app: '/prototipos/camaras/index.html', ancho: 1080, color: '#1c1a17',
    que: 'Las cámaras que ya tenés cuentan mesas, tiempos y gente esperando, y avisan cuando hace falta alguien.', adapta: 'tus cámaras, tu salón y los avisos que quieras recibir',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Abrí una cámara y mirá qué está contando.', 'Resolvé un aviso y mirá cómo queda registrado.', 'En los informes, mirá las horas de más gente.'],
    areas: partes('restaurante-camaras', 70, [
      [8, 'mesas', 'Mesas libres y ocupadas', 'Usa tus cámaras y cuenta cuánto hace que están.'],
      [28.6, 'alertas', 'Alertas de demora', 'Avisa cuando una mesa espera más de lo que definiste.'],
      [38.4, 'aviso-celular', 'Avisos al celular', 'El encargado recibe un WhatsApp y resuelve.'],
      [48.2, 'entrada', 'Gente en la entrada', 'Ve la fila y avisa si hay que atenderla.'],
      [55, 'reporte', 'Reporte del turno', 'Cada mesa del turno y las horas de más trabajo.'],
      [66.2, 'demoras', 'Dónde se demora', 'Qué mesas esperan más, para poder corregirlo.'],
    ]),
  },
  {
    slug: 'gimnasio', sector: 'Gimnasios', nombre: 'Socios, cuotas, acceso y rutinas', app: '/prototipos/gimnasio/index.html', ancho: 1080, color: '#17181a',
    que: 'Recepción, socios, clases, rutinas, caja e informes en un solo sistema, más la app donde cada socio paga su cuota y sigue su rutina.', adapta: 'tus planes, tus precios, tus rutinas y tu puerta',
    probar: ['Escribí el nombre de tu gimnasio y elegí un color.', 'En Recepción, cobrale la cuota a Martín.', 'Abrí la ficha de un socio y mirá su historial.', 'En Rutinas, cambiá un ejercicio y miralo en la app del socio.'],
    areas: partes('gimnasio', 92.4, [
      [14.1, 'altas', 'Alta de socios', 'Se carga el socio, su plan y su forma de pago.'],
      [21.1, 'app-socio', 'App del socio', 'Paga la cuota y ve sus clases desde el teléfono.'],
      [34.6, 'acceso', 'Control de acceso', 'Entra con su código QR, y avisa si la cuota venció.'],
      [51.6, 'asistencia', 'Asistencia y seguimiento', 'Detecta quién dejó de venir y le escribe.'],
      [71, 'cuotas', 'Cuotas por vencer', 'Sabe quién debe y le recuerda por WhatsApp.'],
      [79.2, 'panel-gimnasio', 'Panel, clases y planes', 'Ingresos, clases y planes en una sola pantalla.'],
    ]),
  },
  {
    slug: 'clinica-dental', sector: 'Odontología', nombre: 'Sistema para clínicas dentales', app: '/prototipos/nacar/index.html', ancho: 1080, color: '#0a1016',
    que: 'Turnos desde la web, agenda por consultorio, ficha con cada pieza dental, presupuestos por WhatsApp, controles y caja.', adapta: 'tus consultorios, tus tratamientos y tus precios',
    probar: ['Escribí el nombre de tu clínica y elegí un color.', 'Tocá un consultorio libre y reservá.', 'En Pacientes, girá la boca en 3D y elegí una pieza.', 'Mandá el presupuesto por WhatsApp y aceptalo.'],
    areas: partes('odontologia-nacar', 42, [
      [6.5, 'consultorios', 'Consultorios a la vista', 'Qué está libre y qué horarios quedan hoy.'],
      [11.5, 'turnos-web', 'Turnos desde la web', 'El paciente elige día, hora y tratamiento.'],
      [18.3, 'ficha-dental', 'Ficha del paciente', 'El dentista marca la pieza que va a tratar.'],
      [22.7, 'presupuesto-dental', 'Presupuesto por WhatsApp', 'Se arma con tus precios y sale en el momento.'],
      [30.5, 'agenda-dental', 'Agenda', 'Cada turno nuevo aparece en su consultorio.'],
      [35.7, 'controles-caja', 'Controles y caja', 'Avisa quién tiene que volver y cuánto entró.'],
    ]),
  },
  {
    slug: 'asistente-odontologico', sector: 'Odontología', nombre: 'Asistente de consultas y seguimiento', app: '/prototipos/consultas/index.html', ancho: 1080, color: '#35204f',
    que: 'Contesta consultas de WhatsApp, Instagram y llamadas, agenda la cita y le escribe solo a quien dejó de venir.', adapta: 'tus tratamientos, tu agenda y tu forma de hablar',
    probar: ['Escribí el nombre de tu clínica y elegí un color.', 'Abrí una conversación y mirá qué contestó el asistente.', 'Probá el asistente: preguntá un precio y agendá una cita.', 'En Pacientes, mirá a quién le toca volver.'],
    areas: partes('odontologia-asistente', 83.2, [
      [6.6, 'canales', 'Todos los mensajes juntos', 'WhatsApp, Instagram y llamadas en un solo lugar.'],
      [20.9, 'respuestas', 'Respuestas y precios', 'Entiende la consulta y contesta como tu clínica.'],
      [43.9, 'citas', 'Citas', 'Mira la agenda, ofrece horarios y anota.'],
      [51, 'no-agendo', 'Quien no agendó', 'Retoma la charla para que no se pierda.'],
      [57, 'seguimiento', 'Seguimiento', 'Recuerda controles y le escribe a quien dejó de venir.'],
      [67.8, 'resultados', 'Pacientes y resultados', 'En qué etapa está cada uno y cuántos agendan.'],
    ]),
  },
  {
    slug: 'taller', sector: 'Talleres mecánicos', nombre: 'Gestión del taller', app: '/prototipos/taller/index.html', ancho: 1240, color: '#1b1c1e',
    que: 'Cada auto con su orden, su presupuesto y su historial. El cliente sigue el trabajo desde un código QR.', adapta: 'tus puestos, tus proveedores y tus servicios',
    probar: ['Escribí el nombre de tu taller y elegí un color.', 'Tocá un auto del piso y avanzá su orden.', 'Sacá un turno por WhatsApp y mirá la agenda.', 'En Bitácora QR, mirá qué ve el cliente.'],
    areas: [
      suelto('taller-1', 48, 'presentacion', 'Presentación', 'Qué se puede simplificar en un taller.'),
      suelto('taller-2', 52, 'atencion', 'Atención y turnos', 'Contesta mensajes y llamadas, y agenda solo.'),
      suelto('taller-3', 64, 'organizacion', 'Organización del taller', 'Cada auto con su orden, y cada uno ve lo suyo.'),
      suelto('taller-4', 57, 'presupuestos', 'Presupuestos y proveedores', 'Compara precios de repuestos y arma el presupuesto.'),
      suelto('taller-5', 55, 'historial', 'Historial y recordatorios', 'Avisa al cliente cuando le toca el próximo service.'),
    ],
  },
  {
    slug: 'agroexportadora', sector: 'Agroexportadoras', nombre: 'Embarques, papeles y cobros', app: '/prototipos/agro/index.html', ancho: 1080, color: '#14402a',
    que: 'Cada venta al exterior con su barco en el mapa, sus papeles, su contenedor, su cobro y su resultado. Si algo falta, te enterás antes.', adapta: 'tus productos, tus mercados y los papeles que te piden',
    probar: ['Escribí el nombre de tu empresa y elegí un color.', 'Abrí un embarque y seguí su ruta.', 'En Papeles, subí el certificado que falta.', 'En Resultado, mirá cuánto deja cada embarque.'],
    areas: [
      suelto('agro-1', 72, 'embarques', 'Embarques y documentos', 'Dónde va cada carga y qué papel le falta.'),
      suelto('agro-2', 53, 'compradores', 'Mercados y compradores', 'Encontrar importadores y seguir cada charla.'),
      suelto('agro-3', 51, 'cobros', 'Cobros e inventario', 'Qué te deben, qué hay en stock y qué está vendido.'),
      suelto('agro-4', 34, 'panel-agro', 'Panel general y permisos', 'Toda la empresa junta, y cada área ve lo suyo.'),
    ],
  },
  {
    slug: 'estudio-juridico', sector: 'Estudios jurídicos', nombre: 'Correos, asuntos y honorarios', app: '/prototipos/juridico/index.html', ancho: 1080, color: '#3a3d44',
    que: 'Todos los plazos del estudio a la vista, correos con la respuesta escrita, un legajo por asunto, contratos y honorarios. Siempre aprueba un abogado.', adapta: 'tus áreas, tus modelos de contrato y tu forma de cobrar',
    probar: ['Escribí el nombre de tu estudio y elegí un color.', 'En Plazos, verificá la fecha de la audiencia.', 'Leé un correo, cambiá la respuesta y mandala.', 'En Honorarios, sumá la hora que nadie anotó.'],
    areas: [
      suelto('juridico-1', 32, 'correos', 'Correos y tareas', 'Lee el correo, lo resume y prepara la respuesta.'),
      suelto('juridico-2', 32, 'clientes-nuevos', 'Documentos y clientes nuevos', 'Pide lo que falta y completa tu modelo de contrato.'),
      suelto('juridico-3', 34, 'vencimientos', 'Asuntos y vencimientos', 'Todos los plazos, con aviso y un responsable.'),
      suelto('juridico-4', 32, 'honorarios', 'Honorarios y cobranzas', 'Junta horas y pagos, y encuentra lo que falta cobrar.'),
    ],
  },
  {
    slug: 'despachante-aduana', sector: 'Aduanas', nombre: 'Papeles y operaciones de aduana', app: '/prototipos/aduanas/index.html', ancho: 1080, color: '#1e2861',
    que: 'Lee los papeles que llegan por correo, los compara y marca lo que no coincide. Y les contesta a tus clientes cómo viene su carga.', adapta: 'tus documentos, tus clientes y los sistemas que ya usás',
    probar: ['Escribí el nombre de tu agencia y elegí un color.', 'En Correo, leé los tres papeles y encontrá la diferencia.', 'Probá el asistente y preguntá cuánto vas a pagar de impuestos.', 'En Consultar, preguntá qué vence esta semana.'],
    areas: [
      suelto('aduanas-1', 43, 'lectura', 'Lectura de documentos', 'Saca los datos de los papeles y arma la operación.'),
      suelto('aduanas-2', 24, 'control', 'Control de documentos', 'Compara los papeles y marca lo que no coincide.'),
      suelto('aduanas-3', 25, 'correo-aduana', 'Correos ordenados', 'Cada correo va a su operación, con respuesta lista.'),
      suelto('aduanas-4', 22, 'operaciones', 'Seguimiento de operaciones', 'Fechas, papeles y problemas en un solo panel.'),
      suelto('aduanas-5', 27, 'atencion-aduana', 'Atención a clientes', 'Contesta por WhatsApp cómo viene cada carga.'),
      suelto('aduanas-6', 22, 'presupuestos-aduana', 'Pedidos de presupuesto', 'Junta los datos y deja el pedido listo para cotizar.'),
      suelto('aduanas-7', 22, 'equipo', 'Asistente para el equipo', 'Busca en tus manuales y en las normas, y dice la fuente.'),
      suelto('aduanas-8', 37, 'como-trabajamos', 'Cómo trabajamos', 'Podés empezar por una parte o tener todo junto.'),
    ],
  },
  {
    slug: 'transporte', sector: 'Transporte y logística', nombre: 'Viajes, rutas, flota y encomiendas', app: '/prototipos/transporte/index.html', ancho: 1240, color: '#2b2a1c',
    que: 'Los pedidos se convierten en viajes con su camión, su conductor y sus papeles. Cada encomienda se sigue bulto por bulto y el cliente ve dónde está.', adapta: 'tus camiones, tus rutas y la forma en que ya trabajás',
    probar: ['Escribí el nombre de tu empresa y elegí un color.', 'En Encomiendas, escaneá el bulto que falta.', 'En Rutas, elegí un camino y mirá qué camión no pasa.', 'Pasate a Conductor y completá un viaje.'],
    areas: [
      suelto('transporte-1', 25, 'transporte-general', 'Presentación', 'Lo que se puede ordenar en una empresa de transporte.'),
      suelto('transporte-2', 26, 'solicitudes', 'Coordinación de solicitudes', 'Todos los pedidos en un lugar. El aprobado se vuelve viaje.'),
      suelto('transporte-3', 51, 'rutas', 'Gestión de rutas', 'Alturas, cortes y lo que contó el último que pasó.'),
      suelto('transporte-4', 34, 'mantenimiento', 'Mantenimiento de flota', 'Avisa el service por kilómetros y por fecha.'),
      suelto('transporte-5', 35, 'remitos', 'Remitos digitales', 'El conductor manda la foto y queda en su viaje.'),
      suelto('transporte-6', 22, 'historial-transporte', 'Historial completo', 'Quién hizo qué, cuándo y en qué viaje.'),
      suelto('transporte-7', 40, 'encomiendas', 'Seguimiento de encomiendas', 'Cada bulto con su código, hasta la firma de quien recibe.'),
    ],
  },
];

export const captura = (p: Prototipo) => '/img/sistemas/' + p.app.split('/')[2];
// Los rubros en orden, cada uno con sus sistemas. `href` va directo al sistema si el rubro tiene uno solo.
export const SECTORES = [...new Set(PROTOTIPOS.map((p) => p.sector))].map((n) => {
  const l = PROTOTIPOS.filter((p) => p.sector === n), id = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '-');
  return { n, id, l, href: l.length === 1 ? `/sistemas/${l[0].slug}/` : `/sistemas/#${id}` };
});
export const wa = (texto: string) => 'https://wa.me/59892302941?text=' + encodeURIComponent(texto);
export const pedirlo = (p: Prototipo) => wa(`Hola Andrés, probé en la web el sistema "${p.nombre}" (${p.sector.toLowerCase()}) y quiero adaptarlo a mi negocio.`);
export const DIAGNOSTICO = wa('Hola Andrés, vi la web y quiero agendar un diagnóstico para mi empresa.');
