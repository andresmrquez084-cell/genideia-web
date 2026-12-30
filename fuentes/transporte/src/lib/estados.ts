import { ahora } from '@/lib/reloj'
import type {
  EstadoConductor,
  EstadoMantenimiento,
  EstadoSolicitud,
  EstadoVehiculo,
  EstadoViaje,
  Prioridad,
  Vehiculo,
} from '@/store/types'

/** Tono visual de un badge. */
export type Tono = 'neutro' | 'info' | 'ok' | 'warn' | 'danger' | 'accent'

export const TONO_CLASES: Record<Tono, string> = {
  neutro: 'bg-[#eceeea] text-ink-soft border-line',
  info: 'bg-[#e3ebee] text-accent border-[#b9cad1]',
  ok: 'bg-[#e2efe6] text-ok border-[#b3d1be]',
  warn: 'bg-[#fbecd8] text-warn border-[#e3c394]',
  danger: 'bg-[#fae4e1] text-danger border-[#e5b3ad]',
  accent: 'bg-[#e3ebee] text-accent border-[#b9cad1]',
}

/* ---------------- Viajes ---------------- */

/** Secuencia operativa normal del viaje. */
export const FLUJO_VIAJE: EstadoViaje[] = [
  'Programado',
  'Asignado',
  'En camino al retiro',
  'En carga',
  'Carga confirmada',
  'En tránsito',
  'En destino',
  'Entregado',
]

export const ESTADOS_VIAJE: EstadoViaje[] = [...FLUJO_VIAJE, 'Con incidente', 'Cancelado']

export const TONO_VIAJE: Record<EstadoViaje, Tono> = {
  Programado: 'neutro',
  Asignado: 'info',
  'En camino al retiro': 'info',
  'En carga': 'accent',
  'Carga confirmada': 'accent',
  'En tránsito': 'accent',
  'En destino': 'accent',
  Entregado: 'ok',
  'Con incidente': 'danger',
  Cancelado: 'neutro',
}

/** Viajes que están ocurriendo ahora mismo. */
export const ESTADOS_EN_CURSO: EstadoViaje[] = [
  'En camino al retiro',
  'En carga',
  'Carga confirmada',
  'En tránsito',
  'En destino',
]

export function progresoViaje(estado: EstadoViaje) {
  const i = FLUJO_VIAJE.indexOf(estado)
  if (estado === 'Cancelado') return 0
  if (estado === 'Con incidente') return 60
  if (i < 0) return 0
  return Math.round((i / (FLUJO_VIAJE.length - 1)) * 100)
}

/* ---------------- Solicitudes ---------------- */

export const ESTADOS_SOLICITUD: EstadoSolicitud[] = [
  'Nueva',
  'En evaluación',
  'Aprobada',
  'Convertida en viaje',
  'Cancelada',
]

export const TONO_SOLICITUD: Record<EstadoSolicitud, Tono> = {
  Nueva: 'info',
  'En evaluación': 'warn',
  Aprobada: 'accent',
  'Convertida en viaje': 'ok',
  Cancelada: 'neutro',
}

/* ---------------- Prioridad ---------------- */

export const PRIORIDADES: Prioridad[] = ['Baja', 'Normal', 'Alta', 'Urgente']

export const TONO_PRIORIDAD: Record<Prioridad, Tono> = {
  Baja: 'neutro',
  Normal: 'neutro',
  Alta: 'warn',
  Urgente: 'danger',
}

/* ---------------- Flota y conductores ---------------- */

export const ESTADOS_VEHICULO: EstadoVehiculo[] = [
  'Disponible',
  'Asignado',
  'En viaje',
  'En mantenimiento',
  'Fuera de servicio',
]

export const TONO_VEHICULO: Record<EstadoVehiculo, Tono> = {
  Disponible: 'ok',
  Asignado: 'info',
  'En viaje': 'accent',
  'En mantenimiento': 'warn',
  'Fuera de servicio': 'danger',
}

export const TONO_CONDUCTOR: Record<EstadoConductor, Tono> = {
  Disponible: 'ok',
  'En viaje': 'accent',
  Descanso: 'neutro',
  Licencia: 'warn',
}

/* ---------------- Mantenimiento ---------------- */

export const TONO_MANTENIMIENTO: Record<EstadoMantenimiento, Tono> = {
  'Al día': 'ok',
  Próximo: 'warn',
  Vencido: 'danger',
  'En mantenimiento': 'info',
}

/**
 * Calcula el estado de mantenimiento de un vehículo combinando kilometraje
 * restante y fecha del próximo servicio.
 */
export function estadoMantenimiento(v: Vehiculo): EstadoMantenimiento {
  if (v.estado === 'En mantenimiento') return 'En mantenimiento'
  const kmRestantes = v.proximoMantenimientoKm - v.km
  const dias = Math.round(
    (new Date(v.proximoMantenimientoFecha).getTime() - ahora()) / 86_400_000,
  )
  if (kmRestantes <= 0 || dias < 0) return 'Vencido'
  if (kmRestantes <= 3_000 || dias <= 20) return 'Próximo'
  return 'Al día'
}

export function requiereAtencion(v: Vehiculo) {
  const e = estadoMantenimiento(v)
  return e === 'Próximo' || e === 'Vencido' || e === 'En mantenimiento'
}
