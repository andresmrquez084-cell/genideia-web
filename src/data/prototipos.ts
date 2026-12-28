// Prototipos navegables, uno por solución. Cada uno vive en public/prototipos/<app>/ y su página en /sistemas/<slug>/.
// `ancho` es el ancho mínimo con el que el prototipo se ve en su versión de escritorio: si la columna es más angosta, se achica a escala.
export type Prototipo = {
  slug: string; sector: string; nombre: string; app: string; ancho: number; color: string;
  /** qué resuelve, en una frase */ que: string; /** qué se cambia para llevarlo a otro negocio del mismo rubro */ adapta: string;
  probar: string[];
  videos: { titulo: string; src: string; poster: string }[];
};
const taller = (n: string, titulo: string) => ({ titulo, src: `/videos/presentacion/taller/${n}.mp4`, poster: `/videos/presentacion/taller/${n}-poster.jpg` });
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
    probar: ['Escribí el nombre de tu clínica y elegí un color.', 'Hacé entrar una consulta por Instagram o por teléfono.', 'Preguntá un precio y agendá una cita.', 'Pasá 6 meses y mirá en Recorrido quién volvió.'],
    videos: [{ titulo: 'Cómo funciona el asistente', src: '/videos/sistemas/odontologia-asistente.mp4', poster: '/videos/sistemas/odontologia-asistente.jpg' }],
  },
  {
    slug: 'taller', sector: 'Talleres mecánicos', nombre: 'Gestión del taller', app: '/prototipos/taller/index.html', ancho: 1240, color: '#1b1c1e',
    que: 'Cada auto con su orden, su presupuesto y su historial. El cliente sigue el trabajo desde un código QR.', adapta: 'tus puestos, tus proveedores y tus servicios',
    probar: ['Escribí el nombre de tu taller y elegí un color.', 'Tocá un auto del piso y avanzá su orden.', 'Sacá un turno por WhatsApp y mirá la agenda.', 'En Bitácora QR, mirá qué ve el cliente.'],
    videos: [taller('01-presentacion', 'Presentación'), taller('02-atencion', 'Atención y turnos'), taller('03-organizacion', 'Organización del taller'), taller('04-presupuestos', 'Presupuestos y proveedores'), taller('05-historial', 'Historial y recordatorios')],
  },
];

export const captura = (p: Prototipo) => '/img/sistemas/' + p.app.split('/')[2];
export const wa = (texto: string) => 'https://wa.me/59892302941?text=' + encodeURIComponent(texto);
export const pedirlo = (p: Prototipo) => wa(`Hola Andrés, probé en la web el sistema "${p.nombre}" (${p.sector.toLowerCase()}) y quiero adaptarlo a mi negocio.`);
