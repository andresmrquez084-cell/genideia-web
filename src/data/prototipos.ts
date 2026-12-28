// Prototipos navegables, uno por solución. Cada uno vive en public/prototipos/<app>/ y su página en /sistemas/<slug>/.
// `ancho` es el ancho mínimo con el que el prototipo se ve en su versión de escritorio: si la columna es más angosta, se achica a escala.
export type Prototipo = {
  slug: string; sector: string; nombre: string; app: string; ancho: number; color: string;
  /** qué resuelve, en una frase */ que: string; /** qué se cambia para llevarlo a otro negocio del mismo rubro */ adapta: string;
  probar: string[];
  videos: { titulo: string; src: string; poster: string }[];
};
const taller = (n: string, titulo: string) => ({ titulo, src: `/videos/presentacion/taller/${n}.mp4`, poster: `/videos/presentacion/taller/${n}-poster.jpg` });
const vid = (n: string, titulo: string) => ({ titulo, src: `/videos/sistemas/${n}.mp4`, poster: `/videos/sistemas/${n}.jpg` });
export const PROTOTIPOS: Prototipo[] = [
  {
    slug: 'menu-restaurante', sector: 'Restaurantes', nombre: 'Menú digital con platos en 3D', app: '/prototipos/menu/index.html', ancho: 1080, color: '#4a1531',
    que: 'El cliente ve cada plato en 3D, pide y paga desde la mesa. Cocina, salón, carta y ventas se actualizan solos.', adapta: 'tu carta, tus precios y tus mesas',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Abrí un plato, giralo y mandá el pedido.', 'Seguilo en Cocina y en Salón.', 'En Carta, cambiá un precio y miralo en el teléfono.'],
    videos: [{ titulo: 'Cómo funciona el menú', src: '/videos/sistemas/restaurante-menu.mp4', poster: '/videos/sistemas/restaurante-menu.jpg' }],
  },
  {
    slug: 'asistente-reservas', sector: 'Restaurantes', nombre: 'Asistente de reservas', app: '/prototipos/reservas/index.html', ancho: 1080, color: '#12343b',
    que: 'Atiende por WhatsApp y por teléfono, toma la reserva y pide la seña. Vos ves el libro del día, el salón y tus clientes.', adapta: 'tus horarios, tus mesas y tus reglas',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Tocá un horario libre y cargá una reserva.', 'En Salón, cambiá la hora y mirá cómo se llena.', 'Probá el asistente y pedile una mesa como cliente.'],
    videos: [{ titulo: 'Cómo funciona el asistente', src: '/videos/sistemas/restaurante-asistente.mp4', poster: '/videos/sistemas/restaurante-asistente.jpg' }],
  },
  {
    slug: 'camaras-restaurante', sector: 'Restaurantes', nombre: 'Cámaras con IA en el salón', app: '/prototipos/camaras/index.html', ancho: 1080, color: '#1c1a17',
    que: 'Las cámaras que ya tenés cuentan mesas, tiempos y gente esperando, y avisan cuando hace falta alguien.', adapta: 'tus cámaras, tu salón y los avisos que quieras recibir',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Abrí una cámara y mirá qué está contando.', 'Resolvé un aviso y mirá cómo queda registrado.', 'En los informes, mirá las horas de más gente.'],
    videos: [{ titulo: 'Cómo funcionan las cámaras', src: '/videos/sistemas/restaurante-camaras.mp4', poster: '/videos/sistemas/restaurante-camaras.jpg' }],
  },
  {
    slug: 'gimnasio', sector: 'Gimnasios', nombre: 'Socios, cuotas, acceso y rutinas', app: '/prototipos/gimnasio/index.html', ancho: 1080, color: '#17181a',
    que: 'Recepción, socios, clases, rutinas, caja e informes en un solo sistema, más la app donde cada socio paga su cuota y sigue su rutina.', adapta: 'tus planes, tus precios, tus rutinas y tu puerta',
    probar: ['Escribí el nombre de tu gimnasio y elegí un color.', 'En Recepción, cobrale la cuota a Martín.', 'Abrí la ficha de un socio y mirá su historial.', 'En Rutinas, cambiá un ejercicio y miralo en la app del socio.'],
    videos: [{ titulo: 'Cómo funciona el gimnasio', src: '/videos/sistemas/gimnasio.mp4', poster: '/videos/sistemas/gimnasio.jpg' }],
  },
  {
    slug: 'clinica-dental', sector: 'Odontología', nombre: 'Sistema para clínicas dentales', app: '/prototipos/nacar/index.html', ancho: 1080, color: '#0a1016',
    que: 'Turnos desde la web, agenda por consultorio, ficha con cada pieza dental, presupuestos por WhatsApp, controles y caja.', adapta: 'tus consultorios, tus tratamientos y tus precios',
    probar: ['Escribí el nombre de tu clínica y elegí un color.', 'Tocá un consultorio libre y reservá.', 'En Pacientes, girá la boca en 3D y elegí una pieza.', 'Mandá el presupuesto por WhatsApp y aceptalo.'],
    videos: [{ titulo: 'Cómo funciona la clínica', src: '/videos/sistemas/odontologia-nacar.mp4', poster: '/videos/sistemas/odontologia-nacar.jpg' }],
  },
  {
    slug: 'asistente-odontologico', sector: 'Odontología', nombre: 'Asistente de consultas y seguimiento', app: '/prototipos/consultas/index.html', ancho: 1080, color: '#35204f',
    que: 'Contesta consultas de WhatsApp, Instagram y llamadas, agenda la cita y le escribe solo a quien dejó de venir.', adapta: 'tus tratamientos, tu agenda y tu forma de hablar',
    probar: ['Escribí el nombre de tu clínica y elegí un color.', 'Abrí una conversación y mirá qué contestó el asistente.', 'Probá el asistente: preguntá un precio y agendá una cita.', 'En Pacientes, mirá a quién le toca volver.'],
    videos: [{ titulo: 'Cómo funciona el asistente', src: '/videos/sistemas/odontologia-asistente.mp4', poster: '/videos/sistemas/odontologia-asistente.jpg' }],
  },
  {
    slug: 'taller', sector: 'Talleres mecánicos', nombre: 'Gestión del taller', app: '/prototipos/taller/index.html', ancho: 1240, color: '#1b1c1e',
    que: 'Cada auto con su orden, su presupuesto y su historial. El cliente sigue el trabajo desde un código QR.', adapta: 'tus puestos, tus proveedores y tus servicios',
    probar: ['Escribí el nombre de tu taller y elegí un color.', 'Tocá un auto del piso y avanzá su orden.', 'Sacá un turno por WhatsApp y mirá la agenda.', 'En Bitácora QR, mirá qué ve el cliente.'],
    videos: [taller('01-presentacion', 'Presentación'), taller('02-atencion', 'Atención y turnos'), taller('03-organizacion', 'Organización del taller'), taller('04-presupuestos', 'Presupuestos y proveedores'), taller('05-historial', 'Historial y recordatorios')],
  },
  {
    slug: 'agroexportadora', sector: 'Agroexportadoras', nombre: 'Embarques, papeles y cobros', app: '/prototipos/agro/index.html', ancho: 1080, color: '#14402a',
    que: 'Cada venta al exterior con su barco en el mapa, sus papeles, su contenedor, su cobro y su resultado. Si algo falta, te enterás antes.', adapta: 'tus productos, tus mercados y los papeles que te piden',
    probar: ['Escribí el nombre de tu empresa y elegí un color.', 'Abrí un embarque y seguí su ruta.', 'En Papeles, subí el certificado que falta.', 'En Resultado, mirá cuánto deja cada embarque.'],
    videos: [vid('agro-1', 'Embarques y documentos'), vid('agro-2', 'Mercados y compradores'), vid('agro-3', 'Cobros e inventario'), vid('agro-4', 'Panel general y permisos')],
  },
  {
    slug: 'estudio-juridico', sector: 'Estudios jurídicos', nombre: 'Correos, asuntos y honorarios', app: '/prototipos/juridico/index.html', ancho: 1080, color: '#3a3d44',
    que: 'Todos los plazos del estudio a la vista, correos con la respuesta escrita, un legajo por asunto, contratos y honorarios. Siempre aprueba un abogado.', adapta: 'tus áreas, tus modelos de contrato y tu forma de cobrar',
    probar: ['Escribí el nombre de tu estudio y elegí un color.', 'En Plazos, verificá la fecha de la audiencia.', 'Leé un correo, cambiá la respuesta y mandala.', 'En Honorarios, sumá la hora que nadie anotó.'],
    videos: [vid('juridico-1', 'Correos y tareas'), vid('juridico-2', 'Documentos y clientes nuevos'), vid('juridico-3', 'Asuntos y vencimientos'), vid('juridico-4', 'Honorarios y cobranzas')],
  },
  {
    slug: 'despachante-aduana', sector: 'Aduanas', nombre: 'Papeles y operaciones de aduana', app: '/prototipos/aduanas/index.html', ancho: 1080, color: '#1e2861',
    que: 'Lee los papeles que llegan por correo, los compara y marca lo que no coincide. Y les contesta a tus clientes cómo viene su carga.', adapta: 'tus documentos, tus clientes y los sistemas que ya usás',
    probar: ['Escribí el nombre de tu agencia y elegí un color.', 'En Correo, leé los tres papeles y encontrá la diferencia.', 'Probá el asistente y preguntá cuánto vas a pagar de impuestos.', 'En Consultar, preguntá qué vence esta semana.'],
    videos: [vid('aduanas-1', 'Lectura de documentos'), vid('aduanas-2', 'Control de documentos'), vid('aduanas-3', 'Correos ordenados'), vid('aduanas-4', 'Seguimiento de operaciones'), vid('aduanas-5', 'Atención a clientes'), vid('aduanas-6', 'Pedidos de presupuesto'), vid('aduanas-7', 'Asistente para el equipo'), vid('aduanas-8', 'Cómo trabajamos')],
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
