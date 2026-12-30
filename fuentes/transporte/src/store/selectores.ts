import { ahora } from '@/lib/reloj'
import { ESTADOS_EN_CURSO, requiereAtencion } from '@/lib/estados'
import { esHoy } from '@/lib/format'
import type { Conductor, DemoState, Vehiculo, Viaje } from './types'

export function buscarVehiculo(s: DemoState, id: string | null): Vehiculo | undefined {
  return id ? s.vehiculos.find((v) => v.id === id) : undefined
}

export function buscarConductor(s: DemoState, id: string | null): Conductor | undefined {
  return id ? s.conductores.find((c) => c.id === id) : undefined
}

export function buscarViaje(s: DemoState, id: string | null): Viaje | undefined {
  return id ? s.viajes.find((v) => v.id === id) : undefined
}

export function viajePorCodigo(s: DemoState, codigo: string): Viaje | undefined {
  const limpio = codigo.trim().toUpperCase()
  return s.viajes.find((v) => v.codigo.toUpperCase() === limpio)
}

export function documentosDeViaje(s: DemoState, viajeId: string) {
  return s.documentos
    .filter((d) => d.viajeId === viajeId)
    .sort((a, b) => +new Date(b.fecha) - +new Date(a.fecha))
}

export function incidentesDeViaje(s: DemoState, viajeId: string) {
  return s.incidentes.filter((i) => i.viajeId === viajeId)
}

export function eventosDeViaje(s: DemoState, viajeId: string) {
  return s.eventos
    .filter((e) => e.viajeId === viajeId)
    .sort((a, b) => +new Date(b.fecha) - +new Date(a.fecha))
}

export function viajesDeConductor(s: DemoState, conductorId: string) {
  return s.viajes
    .filter((v) => v.conductorId === conductorId)
    .sort((a, b) => +new Date(a.fecha) - +new Date(b.fecha))
}

export function viajesDeVehiculo(s: DemoState, vehiculoId: string) {
  return s.viajes
    .filter((v) => v.vehiculoId === vehiculoId)
    .sort((a, b) => +new Date(b.fecha) - +new Date(a.fecha))
}

/** El viaje que el conductor tiene entre manos ahora mismo. */
export function viajeActual(s: DemoState, conductorId: string): Viaje | undefined {
  const suyos = viajesDeConductor(s, conductorId)
  return (
    suyos.find((v) => ESTADOS_EN_CURSO.includes(v.estado) || v.estado === 'Con incidente') ??
    suyos.find((v) => v.estado === 'Asignado')
  )
}

export function proximosViajes(s: DemoState, conductorId: string) {
  const actual = viajeActual(s, conductorId)
  return viajesDeConductor(s, conductorId).filter(
    (v) =>
      v.id !== actual?.id &&
      (v.estado === 'Asignado' || v.estado === 'Programado') &&
      +new Date(v.fecha) >= ahora() - 12 * 3_600_000,
  )
}

export function historialConductor(s: DemoState, conductorId: string) {
  return viajesDeConductor(s, conductorId)
    .filter((v) => v.estado === 'Entregado' || v.estado === 'Cancelado')
    .reverse()
}

/** Indicadores del resumen operativo. */
export function calcularKpis(s: DemoState) {
  return {
    solicitudesPendientes: s.solicitudes.filter(
      (x) => x.estado === 'Nueva' || x.estado === 'En evaluación' || x.estado === 'Aprobada',
    ).length,
    viajesProgramados: s.viajes.filter((v) => v.estado === 'Programado' || v.estado === 'Asignado')
      .length,
    viajesEnCurso: s.viajes.filter((v) => ESTADOS_EN_CURSO.includes(v.estado)).length,
    entregasCompletadas: s.viajes.filter((v) => v.estado === 'Entregado').length,
    incidentesAbiertos: s.incidentes.filter((i) => i.estado === 'Abierto').length,
    vehiculosMantenimiento: s.vehiculos.filter(requiereAtencion).length,
  }
}

export function viajesDelDia(s: DemoState) {
  return s.viajes
    .filter((v) => esHoy(v.fecha))
    .sort((a, b) => +new Date(a.fecha) - +new Date(b.fecha))
}

/** Distribución de viajes por estado, para el gráfico de barras del resumen. */
export function distribucionPorEstado(s: DemoState) {
  const mapa = new Map<string, number>()
  for (const v of s.viajes) mapa.set(v.estado, (mapa.get(v.estado) ?? 0) + 1)
  return [...mapa.entries()]
    .map(([estado, cantidad]) => ({ estado, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
}

/** Alertas que merecen aparecer en el resumen. */
export function alertas(s: DemoState) {
  const items: {
    id: string
    nivel: 'danger' | 'warn'
    titulo: string
    detalle: string
    ruta: string
  }[] = []

  for (const i of s.incidentes.filter((x) => x.estado === 'Abierto')) {
    const viaje = s.viajes.find((v) => v.id === i.viajeId)
    items.push({
      id: `inc-${i.id}`,
      nivel: 'danger',
      titulo: `${i.tipo} en ${viaje?.codigo ?? 'viaje'}`,
      detalle: i.comentario,
      ruta: viaje ? `/admin/viajes/${viaje.id}` : '/admin/viajes',
    })
  }

  for (const v of s.vehiculos.filter(requiereAtencion)) {
    items.push({
      id: `mant-${v.id}`,
      nivel: v.km >= v.proximoMantenimientoKm ? 'danger' : 'warn',
      titulo: `Mantenimiento de ${v.matricula}`,
      detalle: v.observacionesMantenimiento,
      ruta: '/admin/mantenimiento',
    })
  }

  for (const c of s.conductores) {
    const vencida = c.documentacion.find((d) => +new Date(d.vence) < ahora())
    if (vencida) {
      items.push({
        id: `docc-${c.id}`,
        nivel: 'danger',
        titulo: `${vencida.nombre} vencida — ${c.nombre}`,
        detalle: 'La documentación del conductor requiere renovación.',
        ruta: '/admin/conductores',
      })
    }
  }

  for (const v of s.vehiculos) {
    const vencida = v.documentacion.find((d) => +new Date(d.vence) < ahora())
    if (vencida) {
      items.push({
        id: `docv-${v.id}`,
        nivel: 'danger',
        titulo: `${vencida.nombre} vencido — ${v.matricula}`,
        detalle: 'La documentación del vehículo requiere renovación.',
        ruta: '/admin/flota',
      })
    }
  }

  return items
}
