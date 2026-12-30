/** Modelo de dominio del sistema de transporte. */

import type { PaisId } from '@/data/escenarios'

export type Prioridad = 'Baja' | 'Normal' | 'Alta' | 'Urgente'

export type EstadoSolicitud =
  | 'Nueva'
  | 'En evaluación'
  | 'Aprobada'
  | 'Convertida en viaje'
  | 'Cancelada'

export type EstadoViaje =
  | 'Programado'
  | 'Asignado'
  | 'En camino al retiro'
  | 'En carga'
  | 'Carga confirmada'
  | 'En tránsito'
  | 'En destino'
  | 'Entregado'
  | 'Con incidente'
  | 'Cancelado'

export type EstadoVehiculo =
  | 'Disponible'
  | 'Asignado'
  | 'En viaje'
  | 'En mantenimiento'
  | 'Fuera de servicio'

export type EstadoConductor = 'Disponible' | 'En viaje' | 'Descanso' | 'Licencia'

export type EstadoMantenimiento = 'Al día' | 'Próximo' | 'Vencido' | 'En mantenimiento'

export type TipoDocumento =
  | 'Remito'
  | 'Foto de carga'
  | 'Constancia de retiro'
  | 'Comprobante de entrega'
  | 'Documento del vehículo'
  | 'Documento del conductor'
  | 'Reporte de incidente'

export type TipoIncidente =
  | 'Demora'
  | 'Problema mecánico'
  | 'Diferencia de carga'
  | 'Cliente ausente'
  | 'Documento faltante'
  | 'Otro'

export interface Solicitud {
  id: string
  numero: string
  cliente: string
  origen: string
  destino: string
  tipoCarga: string
  /** Peso o volumen estimado por el cliente. Se traslada al viaje al convertirla. */
  pesoKg: number | null
  fechaSolicitada: string // ISO
  prioridad: Prioridad
  estado: EstadoSolicitud
  responsable: string
  observaciones: string
  viajeId: string | null
  creadaEn: string // ISO
}

export interface ObservacionViaje {
  id: string
  fecha: string
  autor: string
  texto: string
}

export interface Viaje {
  id: string
  codigo: string
  solicitudId: string | null
  cliente: string
  contactoCliente: string
  origen: string
  destino: string
  fecha: string // ISO (fecha y hora de retiro programado)
  horaEntregaEstimada: string // HH:mm
  vehiculoId: string | null
  conductorId: string | null
  estado: EstadoViaje
  prioridad: Prioridad
  tipoCarga: string
  bultos: number | null
  pesoKg: number | null
  indicaciones: string
  contactoOperativo: { nombre: string; telefono: string }
  observaciones: ObservacionViaje[]
  creadoEn: string
}

export interface ServicioMantenimiento {
  id: string
  fecha: string
  km: number
  detalle: string
  taller: string
  /** Importe en la moneda del escenario (`DemoState.moneda`). */
  costo: number
}

export interface Vehiculo {
  id: string
  matricula: string
  /** Alto total con carga, en metros. Se compara con las restricciones de cada ruta. */
  altoM: number
  tipo: string
  marca: string
  modelo: string
  anio: number
  capacidad: string
  estado: EstadoVehiculo
  km: number
  conductorId: string | null
  ultimoMantenimiento: string // ISO
  ultimoMantenimientoKm: number
  proximoMantenimientoKm: number
  proximoMantenimientoFecha: string // ISO
  observacionesMantenimiento: string
  documentacion: { nombre: string; vence: string }[]
  viajesRealizados: number
  historialServicios: ServicioMantenimiento[]
}

export interface Conductor {
  id: string
  nombre: string
  cedula: string
  telefono: string
  estado: EstadoConductor
  vehiculoId: string | null
  proximaTarea: string
  documentacion: { nombre: string; vence: string }[]
  ingreso: string
}

export interface Documento {
  id: string
  tipo: TipoDocumento
  nombre: string
  viajeId: string | null
  cliente: string | null
  vehiculoId: string | null
  conductorId: string | null
  fecha: string // ISO
  /** Data URL de la imagen cargada en la demo (opcional). */
  preview: string | null
  /** true = archivo representado, sin contenido real. */
  simulado: boolean
  subidoPor: string
}

export interface Incidente {
  id: string
  viajeId: string
  tipo: TipoIncidente
  comentario: string
  fecha: string
  estado: 'Abierto' | 'Cerrado'
  reportadoPor: string
  documentoId: string | null
}

export type TipoEvento =
  | 'Solicitud creada'
  | 'Solicitud actualizada'
  | 'Viaje programado'
  | 'Conductor asignado'
  | 'Vehículo asignado'
  | 'Programación modificada'
  | 'Estado actualizado'
  | 'Retiro confirmado'
  | 'Carga confirmada'
  | 'Remito cargado'
  | 'Documento cargado'
  | 'Viaje iniciado'
  | 'Incidente registrado'
  | 'Entrega confirmada'
  | 'Observación registrada'
  | 'Novedad en ruta'
  | 'Bulto escaneado'
  | 'Encomienda entregada'

export interface Evento {
  id: string
  fecha: string // ISO
  tipo: TipoEvento
  descripcion: string
  responsable: string
  viajeId: string | null
  solicitudId: string | null
  vehiculoId: string | null
}

export interface DemoState {
  version: number
  /** Escenario demostrativo con el que se sembraron estos datos. */
  pais: PaisId
  /** Prefijos con los que se numeran los códigos nuevos del escenario. */
  prefijoViaje: string
  prefijoSolicitud: string
  /** Símbolo de moneda para los importes de mantenimiento. */
  moneda: string
  solicitudes: Solicitud[]
  viajes: Viaje[]
  vehiculos: Vehiculo[]
  conductores: Conductor[]
  documentos: Documento[]
  incidentes: Incidente[]
  eventos: Evento[]
  rutas: Ruta[]
  encomiendas: Encomienda[]
  bandeja: MensajeRemito[]
  /** Conductor con el que se recorre el perfil móvil. */
  conductorActivoId: string
}

/* ---------------- Rutas ---------------- */

export type EstadoRuta = 'Normal' | 'Con precaución' | 'Cortada'
export type TipoNovedad = 'Obstrucción' | 'Obra' | 'Estado del camino' | 'Altura o peso' | 'Observación'

export interface NovedadRuta {
  id: string
  fecha: string
  autor: string
  tipo: TipoNovedad
  lugar: string
  texto: string
  vigente: boolean
}

export interface Ruta {
  id: string
  /** Las dos puntas, por ciudad. Sirve en los dos sentidos. */
  puntas: [string, string]
  /** Localidades por las que pasa, para dibujarla en el mapa. */
  paso: string[]
  por: string
  km: number
  horas: string
  estado: EstadoRuta
  /** Punto más bajo por el que hay que pasar, en metros. */
  altoMax: number | null
  altoDonde: string
  pesoMax: string
  acceso: string
  novedades: NovedadRuta[]
}

/* ---------------- Encomiendas ---------------- */

export type EstadoBulto = 'En depósito' | 'En camión' | 'En agencia' | 'Entregado'

export interface Bulto {
  codigo: string
  que: string
  kg: number
  estado: EstadoBulto
  lugar: string
}

export interface Movimiento {
  id: string
  fecha: string
  bulto: string
  texto: string
  quien: string
}

export interface Encomienda {
  id: string
  codigo: string
  remitente: string
  destinatario: string
  telefono: string
  origen: string
  destino: string
  ingreso: string
  bultos: Bulto[]
  movimientos: Movimiento[]
  entrega: { fecha: string; recibio: string; firma: string | null } | null
}

/** Foto de remito que un conductor mandó por WhatsApp y falta archivar. */
export interface MensajeRemito {
  id: string
  conductorId: string
  viajeId: string
  hora: string
  numero: string
  preview: string
}
