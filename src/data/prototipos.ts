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
    que: 'El cliente ve cada plato en 3D, pide y paga desde la mesa. El pedido sale directo en la cocina.', adapta: 'tu carta, tus precios y tus mesas',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Abrí un plato y giralo con el dedo.', 'Mandá el pedido y buscalo en Cocina.', 'Pagá, dejá tu opinión y andá a Dueño.'],
    videos: [{ titulo: 'Cómo funciona el menú', src: '/videos/sistemas/restaurante-menu.mp4', poster: '/videos/sistemas/restaurante-menu.jpg' }],
  },
  {
    slug: 'asistente-reservas', sector: 'Restaurantes', nombre: 'Asistente de reservas', app: '/prototipos/reservas/index.html', ancho: 1080, color: '#12343b',
    que: 'Atiende por WhatsApp y por teléfono, toma la reserva, pide la seña y libera la mesa si cancelan.', adapta: 'tus horarios, tus mesas y tus reglas',
    probar: ['Escribí el nombre de tu restaurante y elegí un color.', 'Pedí una mesa escribiendo como hablás.', 'En Salón, cambiá la hora y mirá cómo se llena.', 'Llamá por teléfono y cancelá: la mesa se libera.'],
    videos: [{ titulo: 'Cómo funciona el asistente', src: '/videos/sistemas/restaurante-asistente.mp4', poster: '/videos/sistemas/restaurante-asistente.jpg' }],
  },
  {
    slug: 'camaras-restaurante', sector: 'Restaurantes', nombre: 'Cámaras con IA en el salón', app: '/prototipos/camaras/index.html', ancho: 1080, color: '#1c1a17',
    que: 'Las cámaras que ya tenés cuentan mesas, tiempos y gente esperando, y avisan cuando hace falta alguien.', adapta: 'tus cámaras, tu salón y los avisos que quieras recibir',
    probar: ['Escribí el nombre de tu restaurante y miralo en la pared.', 'Hacé llegar gente y mirá la entrada.', 'Contestá un aviso desde WhatsApp.', 'Cerrá el turno y leé el reporte.'],
    videos: [{ titulo: 'Cómo funcionan las cámaras', src: '/videos/sistemas/restaurante-camaras.mp4', poster: '/videos/sistemas/restaurante-camaras.jpg' }],
  },
  {
    slug: 'gimnasio', sector: 'Gimnasios', nombre: 'Socios, cuotas, acceso y rutinas', app: '/prototipos/gimnasio/index.html', ancho: 1080, color: '#17181a',
    que: 'El socio entra con su código, paga la cuota y sigue su rutina en 3D desde el teléfono. Vos ves quién debe y quién dejó de venir.', adapta: 'tus planes, tus precios, tus rutinas y tu puerta',
    probar: ['Escribí el nombre de tu gimnasio y elegí un color.', 'Seguí a Martín, que llega con la cuota vencida.', 'Abrí un ejercicio de la rutina y marcá una serie.', 'En Rutinas, cambiá algo y miralo en el teléfono.'],
    videos: [{ titulo: 'Cómo funciona el gimnasio', src: '/videos/sistemas/gimnasio.mp4', poster: '/videos/sistemas/gimnasio.jpg' }],
  },
  {
    slug: 'clinica-dental', sector: 'Odontología', nombre: 'Sistema para clínicas dentales', app: '/prototipos/nacar/index.html', ancho: 1080, color: '#0a1016',
    que: 'Turnos desde la web, ficha con cada pieza dental, presupuestos por WhatsApp y caja, en un solo lugar.', adapta: 'tus consultorios, tus tratamientos y tus precios',
    probar: ['Escribí el nombre de tu clínica y elegí un color.', 'Tocá un consultorio libre y reservá.', 'En Pacientes, girá la boca en 3D y tocá una pieza.', 'Mandá el presupuesto por WhatsApp y aceptalo.'],
    videos: [{ titulo: 'Cómo funciona la clínica', src: '/videos/sistemas/odontologia-nacar.mp4', poster: '/videos/sistemas/odontologia-nacar.jpg' }],
  },
  {
    slug: 'asistente-odontologico', sector: 'Odontología', nombre: 'Asistente de consultas y seguimiento', app: '/prototipos/consultas/index.html', ancho: 1080, color: '#35204f',
    que: 'Contesta consultas de WhatsApp, Instagram y llamadas, agenda la cita y le escribe solo a quien dejó de venir.', adapta: 'tus tratamientos, tu agenda y tu forma de hablar',
    probar: ['Escribí el nombre de tu clínica y elegí un color.', 'Hacé entrar una consulta por Instagram o por teléfono.', 'Preguntá un precio y agendá una cita.', 'Pasá 6 meses y mirá en Pacientes quién volvió.'],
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
    que: 'Cada venta al exterior con su barco en el mapa, sus papeles, su contenedor y su cobro. Si algo falta o se atrasa, te enterás antes.', adapta: 'tus productos, tus mercados y los papeles que te piden',
    probar: ['Escribí el nombre de tu empresa y miralo en el contenedor.', 'Simulá una demora y mandale el aviso al comprador.', 'Subí el certificado que falta y mirá qué encuentra.', 'Completá la carga de miel y girá el contenedor.'],
    videos: [vid('agro-1', 'Embarques y documentos'), vid('agro-2', 'Mercados y compradores'), vid('agro-3', 'Cobros e inventario'), vid('agro-4', 'Panel general y permisos')],
  },
  {
    slug: 'estudio-juridico', sector: 'Estudios jurídicos', nombre: 'Correos, asuntos y honorarios', app: '/prototipos/juridico/index.html', ancho: 1080, color: '#3a3d44',
    que: 'Lee cada correo, arma la tarea y deja la respuesta escrita. Junta los papeles del cliente nuevo y las horas para facturar. Siempre aprueba un abogado.', adapta: 'tus áreas, tus modelos de contrato y tu forma de cobrar',
    probar: ['Escribí el nombre de tu estudio y elegí un color.', 'Leé un correo, cambiá la respuesta y mandala.', 'Verificá la fecha de la audiencia en Asuntos.', 'En Honorarios, sumá la hora que nadie anotó.'],
    videos: [vid('juridico-1', 'Correos y tareas'), vid('juridico-2', 'Documentos y clientes nuevos'), vid('juridico-3', 'Asuntos y vencimientos'), vid('juridico-4', 'Honorarios y cobranzas')],
  },
  {
    slug: 'despachante-aduana', sector: 'Aduanas', nombre: 'Papeles y operaciones de aduana', app: '/prototipos/aduanas/index.html', ancho: 1080, color: '#1e2861',
    que: 'Lee los papeles que llegan por correo, los compara y marca lo que no coincide. Y les contesta a tus clientes cómo viene su carga.', adapta: 'tus documentos, tus clientes y los sistemas que ya usás',
    probar: ['Escribí el nombre de tu agencia y elegí un color.', 'Leé los tres papeles y encontrá la diferencia.', 'En Clientes, preguntá cuánto vas a pagar de impuestos.', 'En Consultar, preguntá qué vence esta semana.'],
    videos: [vid('aduanas-1', 'Lectura de documentos'), vid('aduanas-2', 'Control de documentos'), vid('aduanas-3', 'Correos ordenados'), vid('aduanas-4', 'Seguimiento de operaciones'), vid('aduanas-5', 'Atención a clientes'), vid('aduanas-6', 'Pedidos de presupuesto'), vid('aduanas-7', 'Asistente para el equipo'), vid('aduanas-8', 'Cómo trabajamos')],
  },
];

export const captura = (p: Prototipo) => '/img/sistemas/' + p.app.split('/')[2];
export const wa = (texto: string) => 'https://wa.me/59892302941?text=' + encodeURIComponent(texto);
export const pedirlo = (p: Prototipo) => wa(`Hola Andrés, probé en la web el sistema "${p.nombre}" (${p.sector.toLowerCase()}) y quiero adaptarlo a mi negocio.`);
