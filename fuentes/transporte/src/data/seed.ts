import type {
  Conductor,
  DemoState,
  Documento,
  Evento,
  Incidente,
  Solicitud,
  Vehiculo,
  Viaje,
} from '@/store/types'
import { catalogo, PAIS_POR_DEFECTO, type CatalogoPais, type PaisId } from './escenarios'
import { previewDocumento, previewFoto } from './preview'
import { armarBandeja, armarEncomiendas, armarRutas } from './rutasYEncomiendas'

export const DEMO_VERSION = 3

/** Fecha base: se recalcula cada vez que se siembran los datos. */
function iso(offsetDias: number, hora = '08:00') {
  const d = new Date()
  d.setDate(d.getDate() + offsetDias)
  const [h, m] = hora.split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}


/* ------------------------------------------------------------------ */
/* Conductores                                                         */
/* ------------------------------------------------------------------ */

function armarConductores(cat: CatalogoPais): Conductor[] {
  const doc = cat.etiquetaDocumento
  const base: {
    estado: Conductor['estado']
    vehiculo: number | null
    proximaTarea: string
    vencimientos: [number, number]
    ingreso: number
  }[] = [
    {
      estado: 'Disponible',
      vehiculo: 0,
      proximaTarea: `${cat.prefijoViaje}2407, retiro en ${cat.ciudadPrincipal} 09:30`,
      vencimientos: [210, 96],
      ingreso: -940,
    },
    {
      estado: 'En viaje',
      vehiculo: 1,
      proximaTarea: `Entrega en ${ciudad(cat.rutas[1].destino)}, 14:30`,
      vencimientos: [412, 18],
      ingreso: -1310,
    },
    {
      estado: 'En viaje',
      vehiculo: 2,
      proximaTarea: `Carga en ${ciudad(cat.rutas[3].origen)}, 10:00`,
      vencimientos: [133, 260],
      ingreso: -604,
    },
    {
      estado: 'En viaje',
      vehiculo: 3,
      proximaTarea: `Entrega en ${ciudad(cat.rutas[8].destino)}, 13:00`,
      vencimientos: [-12, 340],
      ingreso: -288,
    },
    {
      estado: 'En viaje',
      vehiculo: 5,
      proximaTarea: `Asistencia mecánica en ${cat.lugarIncidente}`,
      vencimientos: [520, 150],
      ingreso: -1725,
    },
    {
      estado: 'En viaje',
      vehiculo: 6,
      proximaTarea: `Descarga en ${ciudad(cat.rutas[2].destino)}, 17:30`,
      vencimientos: [288, 64],
      ingreso: -2140,
    },
    {
      estado: 'En viaje',
      vehiculo: 7,
      proximaTarea: `Retiro en ${ciudad(cat.rutas[5].origen)}, 07:30`,
      vencimientos: [430, 190],
      ingreso: -420,
    },
    {
      estado: 'Descanso',
      vehiculo: null,
      proximaTarea: 'Reintegro mañana 06:00',
      vencimientos: [112, 25],
      ingreso: -3050,
    },
  ]

  return base.map((b, i) => ({
    id: `cd-${i + 1}`,
    nombre: cat.conductores[i].nombre,
    cedula: `${doc} ${cat.conductores[i].documento}`,
    telefono: cat.conductores[i].telefono,
    estado: b.estado,
    vehiculoId: b.vehiculo === null ? null : `vh-${b.vehiculo + 1}`,
    proximaTarea: b.proximaTarea,
    documentacion: [
      { nombre: 'Libreta profesional', vence: iso(b.vencimientos[0]) },
      { nombre: 'Carné de salud', vence: iso(b.vencimientos[1]) },
    ],
    ingreso: iso(b.ingreso),
  }))
}

/** "Montevideo, Centro logístico" a "Montevideo". */
function ciudad(lugar: string) {
  return lugar.split(/[—,]/)[0].trim()
}

/* ------------------------------------------------------------------ */
/* Vehículos                                                           */
/* ------------------------------------------------------------------ */

function armarVehiculos(cat: CatalogoPais): Vehiculo[] {
  const costo = (n: number) => Math.round((n * cat.factorCosto) / 100) * 100

  const base: {
    tipo: string
    marca: string
    modelo: string
    anio: number
    capacidad: string
    estado: Vehiculo['estado']
    km: number
    conductor: number | null
    ultimo: number
    ultimoKm: number
    proximoKm: number
    proximaFecha: number
    observaciones: string
    docs: [number, number, number]
    viajes: number
    servicios: { dias: number; km: number; detalle: string; taller: number; costo: number }[]
  }[] = [
    {
      tipo: 'Camión con caja',
      marca: 'Mercedes-Benz',
      modelo: 'Atego 1726',
      anio: 2021,
      capacidad: '8.000 kg, 32 m³',
      estado: 'Asignado',
      km: 184_320,
      conductor: 0,
      ultimo: -74,
      ultimoKm: 174_000,
      proximoKm: 189_000,
      proximaFecha: 46,
      observaciones:
        'Sin observaciones. Revisar juego de pastillas delanteras en el próximo servicio.',
      docs: [190, 88, 41],
      viajes: 212,
      servicios: [
        { dias: -74, km: 174_000, detalle: 'Service completo 10.000 km', taller: 0, costo: 32_400 },
        { dias: -198, km: 163_500, detalle: 'Cambio de aceite y filtros', taller: 0, costo: 18_900 },
        { dias: -341, km: 151_200, detalle: 'Frenos traseros + alineación', taller: 1, costo: 41_700 },
      ],
    },
    {
      tipo: 'Tractor con semirremolque',
      marca: 'Scania',
      modelo: 'R 450',
      anio: 2019,
      capacidad: '28.000 kg, 90 m³',
      estado: 'En viaje',
      km: 341_980,
      conductor: 1,
      ultimo: -31,
      ultimoKm: 334_000,
      proximoKm: 344_000,
      proximaFecha: 9,
      observaciones: 'Quedan menos de 2.100 km para el servicio programado.',
      docs: [122, 215, 63],
      viajes: 398,
      servicios: [
        {
          dias: -31,
          km: 334_000,
          detalle: 'Service 10.000 km + revisión de suspensión',
          taller: 2,
          costo: 58_200,
        },
        { dias: -160, km: 322_400, detalle: 'Cambio de cubiertas eje trasero', taller: 4, costo: 96_500 },
      ],
    },
    {
      tipo: 'Camión frigorífico',
      marca: 'Iveco',
      modelo: 'Tector 240',
      anio: 2019,
      capacidad: '11.000 kg, 40 m³',
      estado: 'En viaje',
      km: 268_450,
      conductor: 2,
      ultimo: -121,
      ultimoKm: 256_000,
      proximoKm: 266_000,
      proximaFecha: -9,
      observaciones:
        'Servicio vencido: superó el kilometraje previsto. Coordinar ingreso a taller.',
      docs: [75, -4, 150],
      viajes: 341,
      servicios: [
        {
          dias: -121,
          km: 256_000,
          detalle: 'Service completo + carga de gas del equipo de frío',
          taller: 3,
          costo: 44_800,
        },
        { dias: -289, km: 243_900, detalle: 'Reparación de puerta trasera', taller: 5, costo: 22_100 },
      ],
    },
    {
      tipo: 'Camión con caja',
      marca: 'Volkswagen',
      modelo: 'Delivery 11.180',
      anio: 2022,
      capacidad: '6.500 kg, 28 m³',
      estado: 'En viaje',
      km: 92_140,
      conductor: 3,
      ultimo: -22,
      ultimoKm: 89_000,
      proximoKm: 99_000,
      proximaFecha: 64,
      observaciones: 'Sin observaciones.',
      docs: [240, 310, 180],
      viajes: 87,
      servicios: [{ dias: -22, km: 89_000, detalle: 'Service 10.000 km', taller: 5, costo: 26_300 }],
    },
    {
      tipo: 'Furgón',
      marca: 'Renault',
      modelo: 'Master L3H2',
      anio: 2023,
      capacidad: '1.500 kg, 13 m³',
      estado: 'En mantenimiento',
      km: 58_760,
      conductor: null,
      ultimo: -2,
      ultimoKm: 58_600,
      proximoKm: 68_600,
      proximaFecha: 88,
      observaciones: 'En taller por reemplazo de embrague. Reintegro estimado en 2 días.',
      docs: [300, 198, 220],
      viajes: 143,
      servicios: [
        { dias: -2, km: 58_600, detalle: 'Ingreso a taller: reemplazo de embrague', taller: 5, costo: 78_400 },
        { dias: -95, km: 49_100, detalle: 'Service 10.000 km', taller: 5, costo: 19_600 },
      ],
    },
    {
      tipo: 'Tractor con semirremolque',
      marca: 'Volvo',
      modelo: 'FH 460',
      anio: 2018,
      capacidad: '30.000 kg, 92 m³',
      estado: 'En viaje',
      km: 412_600,
      conductor: 4,
      ultimo: -48,
      ultimoKm: 405_000,
      proximoKm: 415_000,
      proximaFecha: 12,
      observaciones: 'Faltan 2.400 km para el servicio. Reservar turno.',
      docs: [55, 140, 26],
      viajes: 476,
      servicios: [
        { dias: -48, km: 405_000, detalle: 'Service completo + cambio de correas', taller: 5, costo: 63_900 },
        { dias: -205, km: 391_800, detalle: 'Reparación de sistema de aire', taller: 1, costo: 37_200 },
      ],
    },
    {
      tipo: 'Camión con caja',
      marca: 'Ford',
      modelo: 'Cargo 1723',
      anio: 2020,
      capacidad: '9.000 kg, 36 m³',
      estado: 'En viaje',
      km: 226_540,
      conductor: 5,
      ultimo: -38,
      ultimoKm: 220_000,
      proximoKm: 230_000,
      proximaFecha: 52,
      observaciones: 'Sin observaciones.',
      docs: [168, 94, 205],
      viajes: 264,
      servicios: [
        { dias: -38, km: 220_000, detalle: 'Service 10.000 km', taller: 0, costo: 29_800 },
        { dias: -176, km: 209_400, detalle: 'Cambio de embrague', taller: 1, costo: 71_300 },
      ],
    },
    {
      tipo: 'Tractor con semirremolque',
      marca: 'Mercedes-Benz',
      modelo: 'Axor 2544',
      anio: 2021,
      capacidad: '27.000 kg, 88 m³',
      estado: 'En viaje',
      km: 198_310,
      conductor: 6,
      ultimo: -16,
      ultimoKm: 194_000,
      proximoKm: 204_000,
      proximaFecha: 74,
      observaciones: 'Sin observaciones.',
      docs: [260, 330, 118],
      viajes: 176,
      servicios: [{ dias: -16, km: 194_000, detalle: 'Service 10.000 km', taller: 5, costo: 54_100 }],
    },
  ]

  let contadorServicio = 0
  return base.map((b, i) => ({
    id: `vh-${i + 1}`,
    matricula: cat.matriculas[i],
    altoM: [3.7, 3.95, 3.9, 3.4, 2.6, 4.1, 3.8, 4.1][i],
    tipo: b.tipo,
    marca: b.marca,
    modelo: b.modelo,
    anio: b.anio,
    capacidad: b.capacidad,
    estado: b.estado,
    km: b.km,
    conductorId: b.conductor === null ? null : `cd-${b.conductor + 1}`,
    ultimoMantenimiento: iso(b.ultimo),
    ultimoMantenimientoKm: b.ultimoKm,
    proximoMantenimientoKm: b.proximoKm,
    proximoMantenimientoFecha: iso(b.proximaFecha),
    observacionesMantenimiento: b.observaciones,
    documentacion: cat.documentosVehiculo.map((nombre, d) => ({
      nombre,
      vence: iso(b.docs[d]),
    })),
    viajesRealizados: b.viajes,
    historialServicios: b.servicios.map((s) => ({
      id: `sv-${++contadorServicio}`,
      fecha: iso(s.dias),
      km: s.km,
      detalle: s.detalle,
      taller: cat.talleres[s.taller],
      costo: costo(s.costo),
    })),
  }))
}

/* ------------------------------------------------------------------ */
/* Solicitudes                                                         */
/* ------------------------------------------------------------------ */

function armarSolicitudes(cat: CatalogoPais): Solicitud[] {
  const [admin1, admin2] = cat.responsables

  const base: {
    numero: string
    cliente: number
    ruta: number
    tipoCarga: string
    pesoKg: number
    fecha: [number, string]
    prioridad: Solicitud['prioridad']
    estado: Solicitud['estado']
    responsable: string
    observaciones: string
    viaje: string | null
    creada: [number, string]
  }[] = [
    {
      numero: '0231',
      cliente: 7,
      ruta: 7,
      tipoCarga: 'Fertilizantes en bolsas de 50 kg',
      pesoKg: 18_000,
      fecha: [1, '07:00'],
      prioridad: 'Alta',
      estado: 'Nueva',
      responsable: admin1,
      observaciones: 'El cliente pide confirmación de horario el día anterior.',
      viaje: null,
      creada: [-1, '16:20'],
    },
    {
      numero: '0232',
      cliente: 2,
      ruta: 2,
      tipoCarga: 'Mercadería general paletizada',
      pesoKg: 9_400,
      fecha: [2, '06:30'],
      prioridad: 'Normal',
      estado: 'En evaluación',
      responsable: admin2,
      observaciones: 'Verificar disponibilidad de semirremolque.',
      viaje: null,
      creada: [-1, '11:05'],
    },
    {
      numero: '0233',
      cliente: 3,
      ruta: 3,
      tipoCarga: 'Carne refrigerada (cadena de frío)',
      pesoKg: 11_500,
      fecha: [1, '05:00'],
      prioridad: 'Urgente',
      estado: 'Aprobada',
      responsable: admin1,
      observaciones: 'Requiere camión frigorífico. Temperatura entre 0 °C y 4 °C.',
      viaje: null,
      creada: [-2, '09:40'],
    },
    {
      numero: '0234',
      cliente: 1,
      ruta: 1,
      tipoCarga: 'Harina en bolsas de 25 kg',
      pesoKg: 12_000,
      fecha: [0, '06:00'],
      prioridad: 'Normal',
      estado: 'Convertida en viaje',
      responsable: admin2,
      observaciones: 'Carga habitual del cliente. Contacto en planta: Ana Duarte.',
      viaje: 'vj-2',
      creada: [-4, '14:10'],
    },
    {
      numero: '0235',
      cliente: 6,
      ruta: 6,
      tipoCarga: 'Cerámicas en pallets',
      pesoKg: 7_200,
      fecha: [0, '09:30'],
      prioridad: 'Normal',
      estado: 'Convertida en viaje',
      responsable: admin1,
      observaciones: 'Carga frágil. Requiere film y esquineros.',
      viaje: 'vj-7',
      creada: [-3, '10:25'],
    },
    {
      numero: '0236',
      cliente: 4,
      ruta: 4,
      tipoCarga: 'Rolos de eucalipto',
      pesoKg: 24_000,
      fecha: [3, '05:30'],
      prioridad: 'Alta',
      estado: 'En evaluación',
      responsable: admin2,
      observaciones: 'Camino interno de tierra. Consultar estado tras las lluvias.',
      viaje: null,
      creada: [0, '08:15'],
    },
    {
      numero: '0237',
      cliente: 0,
      ruta: 8,
      tipoCarga: 'Reposición de góndola',
      pesoKg: 2_150,
      fecha: [-1, '07:00'],
      prioridad: 'Baja',
      estado: 'Cancelada',
      responsable: admin1,
      observaciones: 'El cliente reprogramó la reposición para la semana próxima.',
      viaje: null,
      creada: [-5, '17:50'],
    },
    {
      numero: '0238',
      cliente: 5,
      ruta: 5,
      tipoCarga: 'Estructura metálica (carga larga)',
      pesoKg: 6_800,
      fecha: [2, '08:00'],
      prioridad: 'Alta',
      estado: 'Aprobada',
      responsable: admin2,
      observaciones: 'Piezas de 11 metros. Coordinar permiso de circulación.',
      viaje: null,
      creada: [0, '09:55'],
    },
  ]

  return base.map((b, i) => ({
    id: `sol-${i + 1}`,
    numero: `${cat.prefijoSolicitud}${b.numero}`,
    cliente: cat.clientes[b.cliente].nombre,
    origen: cat.rutas[b.ruta].origen,
    destino: cat.rutas[b.ruta].destino,
    tipoCarga: b.tipoCarga,
    pesoKg: b.pesoKg,
    fechaSolicitada: iso(b.fecha[0], b.fecha[1]),
    prioridad: b.prioridad,
    estado: b.estado,
    responsable: b.responsable,
    observaciones: b.observaciones,
    viajeId: b.viaje,
    creadaEn: iso(b.creada[0], b.creada[1]),
  }))
}

/* ------------------------------------------------------------------ */
/* Viajes                                                              */
/* ------------------------------------------------------------------ */

function armarViajes(cat: CatalogoPais): Viaje[] {
  const contactoOperativo = { nombre: 'Mesa de operaciones', telefono: cat.mesaOperaciones }
  const [admin1] = cat.responsables

  const base: {
    codigo: string
    solicitud: string | null
    cliente: number
    ruta: number
    fecha: [number, string]
    entrega: string
    vehiculo: number | null
    conductor: number | null
    estado: Viaje['estado']
    prioridad: Viaje['prioridad']
    tipoCarga: string
    bultos: number | null
    pesoKg: number | null
    indicaciones: string
    observaciones: { fecha: [number, string]; autor: number | 'admin'; texto: string }[]
    creado: [number, string]
  }[] = [
    {
      codigo: '2401',
      solicitud: null,
      cliente: 0,
      ruta: 0,
      fecha: [-2, '06:30'],
      entrega: '12:00',
      vehiculo: 3,
      conductor: 3,
      estado: 'Entregado',
      prioridad: 'Normal',
      tipoCarga: 'Reposición de góndola',
      bultos: 34,
      pesoKg: 2_150,
      indicaciones: 'Ingreso por portón lateral. Descarga con zorra manual.',
      observaciones: [
        { fecha: [-2, '11:48'], autor: 3, texto: 'Entrega sin novedades. Firmó Marcela Antúnez.' },
      ],
      creado: [-4, '10:00'],
    },
    {
      codigo: '2402',
      solicitud: 'sol-4',
      cliente: 1,
      ruta: 1,
      fecha: [0, '06:00'],
      entrega: '14:30',
      vehiculo: 1,
      conductor: 1,
      estado: 'En tránsito',
      prioridad: 'Normal',
      tipoCarga: 'Harina en bolsas de 25 kg',
      bultos: 480,
      pesoKg: 12_000,
      indicaciones: 'Pesar en balanza de ingreso antes de descargar.',
      observaciones: [
        { fecha: [0, '08:22'], autor: 1, texto: 'Carga completa. Salgo con 480 bolsas confirmadas.' },
      ],
      creado: [-4, '15:00'],
    },
    {
      codigo: '2403',
      solicitud: null,
      cliente: 2,
      ruta: 2,
      fecha: [0, '05:00'],
      entrega: '17:30',
      vehiculo: 6,
      conductor: 5,
      estado: 'En destino',
      prioridad: 'Alta',
      tipoCarga: 'Mercadería general paletizada',
      bultos: 22,
      pesoKg: 9_400,
      indicaciones: 'Descarga con autoelevador del cliente. Presentar remito en portería.',
      observaciones: [],
      creado: [-3, '09:30'],
    },
    {
      codigo: '2404',
      solicitud: null,
      cliente: 3,
      ruta: 3,
      fecha: [0, '10:00'],
      entrega: '18:00',
      vehiculo: 2,
      conductor: 2,
      estado: 'En carga',
      prioridad: 'Urgente',
      tipoCarga: 'Carne refrigerada',
      bultos: null,
      pesoKg: 24_000,
      indicaciones: 'Control de temperatura al cierre de puertas. Precintar.',
      observaciones: [],
      creado: [-1, '12:00'],
    },
    {
      codigo: '2405',
      solicitud: null,
      cliente: 4,
      ruta: 4,
      fecha: [0, '05:30'],
      entrega: '16:00',
      vehiculo: 5,
      conductor: 4,
      estado: 'Con incidente',
      prioridad: 'Alta',
      tipoCarga: 'Rolos de eucalipto',
      bultos: null,
      pesoKg: 27_500,
      indicaciones: 'Acceso por camino vecinal km 12. Ingreso solo con doble tracción si llovió.',
      observaciones: [
        {
          fecha: [0, '09:05'],
          autor: 4,
          texto: `Detenido en ${cat.lugarIncidente}. Aviso a la mesa de operaciones.`,
        },
      ],
      creado: [-2, '11:20'],
    },
    {
      codigo: '2406',
      solicitud: null,
      cliente: 5,
      ruta: 5,
      fecha: [0, '07:30'],
      entrega: '15:30',
      vehiculo: 7,
      conductor: 6,
      estado: 'En camino al retiro',
      prioridad: 'Alta',
      tipoCarga: 'Estructura metálica',
      bultos: 8,
      pesoKg: 6_800,
      indicaciones: 'Carga larga. Circular con señalización reglamentaria.',
      observaciones: [],
      creado: [-1, '18:40'],
    },
    {
      // Operación principal de la demostración.
      codigo: '2407',
      solicitud: 'sol-5',
      cliente: 6,
      ruta: 6,
      fecha: [0, '09:30'],
      entrega: '16:00',
      vehiculo: 0,
      conductor: 0,
      estado: 'Asignado',
      prioridad: 'Normal',
      tipoCarga: 'Cerámicas en pallets',
      bultos: null,
      pesoKg: 7_200,
      indicaciones:
        'Carga frágil: filmar los pallets y colocar esquineros. Pedir remito firmado en portería antes de salir.',
      observaciones: [],
      creado: [-3, '11:00'],
    },
    {
      codigo: '2408',
      solicitud: null,
      cliente: 7,
      ruta: 7,
      fecha: [1, '07:00'],
      entrega: '14:00',
      vehiculo: null,
      conductor: null,
      estado: 'Programado',
      prioridad: 'Alta',
      tipoCarga: 'Fertilizantes en bolsas de 50 kg',
      bultos: null,
      pesoKg: 18_000,
      indicaciones: 'Confirmar horario con el cliente el día anterior.',
      observaciones: [],
      creado: [-1, '16:30'],
    },
    {
      codigo: '2409',
      solicitud: null,
      cliente: 0,
      ruta: 8,
      fecha: [0, '06:45'],
      entrega: '13:00',
      vehiculo: 3,
      conductor: 3,
      estado: 'Carga confirmada',
      prioridad: 'Normal',
      tipoCarga: 'Reposición de góndola',
      bultos: 41,
      pesoKg: 2_640,
      indicaciones: 'Descarga en horario de 09:00 a 13:00. No ingresar en horario pico.',
      observaciones: [],
      creado: [-2, '08:10'],
    },
    {
      codigo: '2410',
      solicitud: null,
      cliente: 6,
      ruta: 6,
      fecha: [-1, '08:00'],
      entrega: '15:00',
      vehiculo: 0,
      conductor: 0,
      estado: 'Entregado',
      prioridad: 'Normal',
      tipoCarga: 'Cerámicas en pallets',
      bultos: 18,
      pesoKg: 6_900,
      indicaciones: 'Carga frágil. Verificar pallets al descargar.',
      observaciones: [
        {
          fecha: [-1, '16:12'],
          autor: 0,
          texto: `Llegada demorada por corte en ${cat.lugarCorte}. Entrega completa.`,
        },
      ],
      creado: [-4, '09:00'],
    },
    {
      codigo: '2411',
      solicitud: null,
      cliente: 2,
      ruta: 2,
      fecha: [1, '05:30'],
      entrega: '18:00',
      vehiculo: null,
      conductor: null,
      estado: 'Cancelado',
      prioridad: 'Baja',
      tipoCarga: 'Mercadería general paletizada',
      bultos: null,
      pesoKg: 8_200,
      indicaciones: 'Cancelado por el cliente: la mercadería no llegó a depósito.',
      observaciones: [
        {
          fecha: [0, '07:40'],
          autor: 'admin',
          texto: 'El cliente cancela y reprograma para la semana próxima.',
        },
      ],
      creado: [-2, '13:15'],
    },
    {
      codigo: '2412',
      solicitud: null,
      cliente: 1,
      ruta: 1,
      fecha: [2, '06:00'],
      entrega: '14:30',
      vehiculo: null,
      conductor: null,
      estado: 'Programado',
      prioridad: 'Normal',
      tipoCarga: 'Harina en bolsas de 25 kg',
      bultos: null,
      pesoKg: 12_000,
      indicaciones: 'Viaje recurrente semanal del cliente.',
      observaciones: [],
      creado: [0, '10:30'],
    },
  ]

  let contadorObs = 0
  return base.map((b, i) => ({
    id: `vj-${i + 1}`,
    codigo: `${cat.prefijoViaje}${b.codigo}`,
    solicitudId: b.solicitud,
    cliente: cat.clientes[b.cliente].nombre,
    contactoCliente: cat.clientes[b.cliente].contacto,
    origen: cat.rutas[b.ruta].origen,
    destino: cat.rutas[b.ruta].destino,
    fecha: iso(b.fecha[0], b.fecha[1]),
    horaEntregaEstimada: b.entrega,
    vehiculoId: b.vehiculo === null ? null : `vh-${b.vehiculo + 1}`,
    conductorId: b.conductor === null ? null : `cd-${b.conductor + 1}`,
    estado: b.estado,
    prioridad: b.prioridad,
    tipoCarga: b.tipoCarga,
    bultos: b.bultos,
    pesoKg: b.pesoKg,
    indicaciones: b.indicaciones,
    contactoOperativo,
    observaciones: b.observaciones.map((o) => ({
      id: `ob-${++contadorObs}`,
      fecha: iso(o.fecha[0], o.fecha[1]),
      autor: o.autor === 'admin' ? admin1 : cat.conductores[o.autor].nombre,
      texto: o.texto,
    })),
    creadoEn: iso(b.creado[0], b.creado[1]),
  }))
}

/* ------------------------------------------------------------------ */
/* Documentos                                                          */
/* ------------------------------------------------------------------ */

function armarDocumentos(cat: CatalogoPais, viajes: Viaje[]): Documento[] {
  const cod = (i: number) => viajes[i].codigo

  const base: {
    tipo: Documento['tipo']
    nombre: string
    viaje: number | null
    cliente: number | null
    vehiculo: number | null
    conductor: number | null
    fecha: [number, string]
    preview: string
    subidoPor: number | 'admin'
  }[] = [
    {
      tipo: 'Remito',
      nombre: `Remito 00124-A, ${cod(0)}`,
      viaje: 0,
      cliente: 0,
      vehiculo: 3,
      conductor: 3,
      fecha: [-2, '07:12'],
      preview: previewDocumento('Remito 00124-A', cat.clientes[0].nombre),
      subidoPor: 3,
    },
    {
      tipo: 'Comprobante de entrega',
      nombre: `Conformidad de entrega, ${cod(0)}`,
      viaje: 0,
      cliente: 0,
      vehiculo: 3,
      conductor: 3,
      fecha: [-2, '11:47'],
      preview: previewDocumento('Conformidad', 'Firmó: Marcela Antúnez'),
      subidoPor: 3,
    },
    {
      tipo: 'Remito',
      nombre: `Remito 00131-B, ${cod(1)}`,
      viaje: 1,
      cliente: 1,
      vehiculo: 1,
      conductor: 1,
      fecha: [0, '08:20'],
      preview: previewDocumento('Remito 00131-B', cat.clientes[1].nombre),
      subidoPor: 1,
    },
    {
      tipo: 'Foto de carga',
      nombre: `Carga paletizada, ${cod(1)}`,
      viaje: 1,
      cliente: 1,
      vehiculo: 1,
      conductor: 1,
      fecha: [0, '08:18'],
      preview: previewFoto('480 bolsas, 12.000 kg'),
      subidoPor: 1,
    },
    {
      tipo: 'Constancia de retiro',
      nombre: `Constancia de retiro, ${cod(2)}`,
      viaje: 2,
      cliente: 2,
      vehiculo: 6,
      conductor: 5,
      fecha: [0, '05:34'],
      preview: previewDocumento('Constancia de retiro', cat.rutas[2].origen),
      subidoPor: 5,
    },
    {
      tipo: 'Remito',
      nombre: `Remito 00133-C, ${cod(2)}`,
      viaje: 2,
      cliente: 2,
      vehiculo: 6,
      conductor: 5,
      fecha: [0, '05:36'],
      preview: previewDocumento('Remito 00133-C', cat.clientes[2].nombre),
      subidoPor: 5,
    },
    {
      tipo: 'Reporte de incidente',
      nombre: `Reporte de incidente, ${cod(4)}`,
      viaje: 4,
      cliente: 4,
      vehiculo: 5,
      conductor: 4,
      fecha: [0, '09:04'],
      preview: previewDocumento(
        'Reporte de incidente',
        `Problema mecánico en ${cat.lugarIncidente}`,
        'incidente',
      ),
      subidoPor: 4,
    },
    {
      tipo: 'Remito',
      nombre: `Remito 00136-A, ${cod(8)}`,
      viaje: 8,
      cliente: 0,
      vehiculo: 3,
      conductor: 3,
      fecha: [0, '07:05'],
      preview: previewDocumento('Remito 00136-A', cat.clientes[0].nombre),
      subidoPor: 3,
    },
    {
      tipo: 'Foto de carga',
      nombre: `Carga confirmada, ${cod(8)}`,
      viaje: 8,
      cliente: 0,
      vehiculo: 3,
      conductor: 3,
      fecha: [0, '07:02'],
      preview: previewFoto('41 bultos, 2.640 kg'),
      subidoPor: 3,
    },
    {
      tipo: 'Comprobante de entrega',
      nombre: `Conformidad de entrega, ${cod(9)}`,
      viaje: 9,
      cliente: 6,
      vehiculo: 0,
      conductor: 0,
      fecha: [-1, '16:10'],
      preview: previewDocumento('Conformidad', 'Firmó: Julio Bentancor'),
      subidoPor: 0,
    },
    {
      tipo: 'Documento del vehículo',
      nombre: `${cat.documentosVehiculo[2]}, ${cat.matriculas[0]}`,
      viaje: null,
      cliente: null,
      vehiculo: 0,
      conductor: null,
      fecha: [-320, '10:00'],
      preview: previewDocumento(
        cat.documentosVehiculo[2],
        `${cat.matriculas[0]}, vence en 41 días`,
      ),
      subidoPor: 'admin',
    },
    {
      tipo: 'Documento del conductor',
      nombre: `Libreta profesional, ${cat.conductores[3].nombre}`,
      viaje: null,
      cliente: null,
      vehiculo: null,
      conductor: 3,
      fecha: [-700, '09:00'],
      preview: previewDocumento(
        'Libreta profesional',
        `${cat.conductores[3].nombre}, vencida`,
      ),
      subidoPor: 'admin',
    },
  ]

  return base.map((b, i) => ({
    id: `doc-${i + 1}`,
    tipo: b.tipo,
    nombre: b.nombre,
    viajeId: b.viaje === null ? null : `vj-${b.viaje + 1}`,
    cliente: b.cliente === null ? null : cat.clientes[b.cliente].nombre,
    vehiculoId: b.vehiculo === null ? null : `vh-${b.vehiculo + 1}`,
    conductorId: b.conductor === null ? null : `cd-${b.conductor + 1}`,
    fecha: iso(b.fecha[0], b.fecha[1]),
    preview: b.preview,
    simulado: true,
    subidoPor: b.subidoPor === 'admin' ? 'Administración' : cat.conductores[b.subidoPor].nombre,
  }))
}

/* ------------------------------------------------------------------ */
/* Incidentes                                                          */
/* ------------------------------------------------------------------ */

function armarIncidentes(cat: CatalogoPais): Incidente[] {
  return [
    {
      id: 'inc-1',
      viajeId: 'vj-5',
      tipo: 'Problema mecánico',
      comentario: `Pérdida de presión de aire en el sistema de frenos. Camión detenido en ${cat.lugarIncidente}. Solicito asistencia mecánica.`,
      fecha: iso(0, '09:04'),
      estado: 'Abierto',
      reportadoPor: cat.conductores[4].nombre,
      documentoId: 'doc-7',
    },
    {
      id: 'inc-2',
      viajeId: 'vj-10',
      tipo: 'Demora',
      comentario: `Corte de ${cat.lugarCorte}. Demora estimada de 70 minutos.`,
      fecha: iso(-1, '11:30'),
      estado: 'Abierto',
      reportadoPor: cat.conductores[0].nombre,
      documentoId: null,
    },
  ]
}

/* ------------------------------------------------------------------ */
/* Historial de eventos                                                */
/* ------------------------------------------------------------------ */

function armarEventos(cat: CatalogoPais, viajes: Viaje[], solicitudes: Solicitud[]): Evento[] {
  const v = (i: number) => viajes[i].codigo
  const s = (i: number) => solicitudes[i].numero
  const [admin1, admin2] = cat.responsables
  const cond = (i: number) => cat.conductores[i].nombre

  const base: [string, [number, string], Evento['tipo'], string, string, number | null, number | null, number | null][] =
    [
      ['e-1', [-5, '17:50'], 'Solicitud creada', `${s(6)}, ${cat.clientes[0].nombre}`, admin1, null, 6, null],
      ['e-2', [-4, '14:10'], 'Solicitud creada', `${s(3)}, ${cat.clientes[1].nombre}`, admin2, null, 3, null],
      ['e-3', [-4, '15:00'], 'Viaje programado', `${v(1)} generado desde ${s(3)}`, admin2, 1, 3, null],
      ['e-4', [-4, '10:00'], 'Viaje programado', `${v(0)}, ${cat.rutas[0].origen} a ${cat.rutas[0].destino}`, admin1, 0, null, null],
      // Cadena completa de la operación principal.
      ['e-5a', [-3, '10:25'], 'Solicitud creada', `${s(4)}, ${cat.clientes[6].nombre}`, admin1, null, 4, null],
      ['e-5b', [-3, '10:40'], 'Solicitud actualizada', `${s(4)} pasó a En evaluación`, admin1, null, 4, null],
      ['e-5c', [-3, '10:55'], 'Solicitud actualizada', `${s(4)} pasó a Aprobada`, admin1, null, 4, null],
      ['e-5', [-3, '11:00'], 'Viaje programado', `${v(6)} generado desde ${s(4)}`, admin1, 6, 4, null],
      ['e-23', [-3, '11:05'], 'Conductor asignado', `${cond(0)} asignado a ${v(6)}`, admin1, 6, 4, null],
      ['e-24', [-3, '11:05'], 'Vehículo asignado', `${cat.matriculas[0]} asignado a ${v(6)}`, admin1, 6, 4, 0],
      ['e-6', [-2, '06:35'], 'Viaje iniciado', `${v(0)}, salida hacia el punto de retiro`, cond(3), 0, null, null],
      ['e-7', [-2, '07:12'], 'Remito cargado', `Remito 00124-A adjuntado a ${v(0)}`, cond(3), 0, null, null],
      ['e-8', [-2, '11:47'], 'Entrega confirmada', `${v(0)} entregado en ${cat.rutas[0].destino}`, cond(3), 0, null, null],
      ['e-9', [-1, '11:30'], 'Incidente registrado', `Demora por corte de ruta en ${v(9)}`, cond(0), 9, null, null],
      ['e-10', [-1, '16:10'], 'Entrega confirmada', `${v(9)} entregado en ${cat.rutas[6].destino}`, cond(0), 9, null, null],
      ['e-11', [-1, '16:20'], 'Solicitud creada', `${s(0)}, ${cat.clientes[7].nombre}`, admin1, null, 0, null],
      ['e-12', [-1, '16:30'], 'Viaje programado', `${v(7)}, ${cat.rutas[7].origen} a ${cat.rutas[7].destino}`, admin1, 7, null, null],
      ['e-13', [-1, '18:40'], 'Vehículo asignado', `${cat.matriculas[7]} asignado a ${v(5)}`, admin2, 5, null, 7],
      ['e-14', [0, '05:02'], 'Viaje iniciado', `${v(2)}, salida hacia ${ciudad(cat.rutas[2].origen)}`, cond(5), 2, null, null],
      ['e-15', [0, '05:40'], 'Retiro confirmado', `Retiro confirmado en ${v(2)}`, cond(5), 2, null, null],
      ['e-16', [0, '07:40'], 'Estado actualizado', `${v(10)} pasó a Cancelado`, admin1, 10, null, null],
      ['e-17', [0, '08:18'], 'Documento cargado', `Foto de carga adjuntada a ${v(1)}`, cond(1), 1, null, null],
      ['e-18', [0, '08:22'], 'Carga confirmada', `${v(1)}, 480 bultos confirmados`, cond(1), 1, null, null],
      ['e-19', [0, '09:04'], 'Incidente registrado', `Problema mecánico en ${v(4)}`, cond(4), 4, null, null],
      ['e-20', [0, '09:55'], 'Solicitud creada', `${s(7)}, ${cat.clientes[5].nombre}`, admin2, null, 7, null],
      ['e-21', [0, '10:30'], 'Viaje programado', `${v(11)}, ${cat.rutas[1].origen} a ${cat.rutas[1].destino}`, admin2, 11, null, null],
      ['e-22', [0, '07:05'], 'Remito cargado', `Remito 00136-A adjuntado a ${v(8)}`, cond(3), 8, null, null],
    ]

  return base.map(([id, fecha, tipo, descripcion, responsable, viaje, solicitud, vehiculo]) => ({
    id,
    fecha: iso(fecha[0], fecha[1]),
    tipo,
    descripcion,
    responsable,
    viajeId: viaje === null ? null : `vj-${viaje + 1}`,
    solicitudId: solicitud === null ? null : `sol-${solicitud + 1}`,
    vehiculoId: vehiculo === null ? null : `vh-${vehiculo + 1}`,
  }))
}

/* ------------------------------------------------------------------ */

/** Genera un estado inicial nuevo, con fechas relativas al día de hoy. */
export function crearEstadoInicial(pais: PaisId = PAIS_POR_DEFECTO): DemoState {
  const cat = catalogo(pais)
  const viajes = armarViajes(cat)
  const solicitudes = armarSolicitudes(cat)

  return structuredClone({
    version: DEMO_VERSION,
    pais: cat.id,
    prefijoViaje: cat.prefijoViaje,
    prefijoSolicitud: cat.prefijoSolicitud,
    moneda: cat.moneda,
    solicitudes,
    viajes,
    vehiculos: armarVehiculos(cat),
    conductores: armarConductores(cat),
    documentos: armarDocumentos(cat, viajes),
    incidentes: armarIncidentes(cat),
    eventos: armarEventos(cat, viajes, solicitudes),
    rutas: armarRutas(iso, cat.conductores.map((c) => c.nombre), cat.responsables),
    encomiendas: armarEncomiendas(iso, cat.matriculas),
    bandeja: armarBandeja(cat.clientes),
    conductorActivoId: 'cd-1',
  })
}

/** Código del viaje que sirve de hilo conductor en cada escenario. */
export function codigoDemostrativo(pais: PaisId) {
  return `${catalogo(pais).prefijoViaje}2407`
}
