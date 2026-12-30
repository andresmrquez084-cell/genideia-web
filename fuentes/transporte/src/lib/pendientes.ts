import type { DemoState } from '@/store/types'
import { resumen } from './encomiendas'
import { estadoMantenimiento } from './estados'
import { metros, noPasa, rutaDeViaje } from './geo'
import { ahora } from './reloj'

export interface Pendiente { id: string; mal: boolean; titulo: string; detalle: string; accion: string; ruta: string }

/** Lo que alguien tiene que resolver hoy, de lo más urgente a lo menos. */
export function pendientes(s: DemoState): Pendiente[] {
  const l: Pendiente[] = []
  const vivo = (e: string) => e !== 'Entregado' && e !== 'Cancelado'
  for (const i of s.incidentes) {
    const v = s.viajes.find((x) => x.id === i.viajeId)
    if (i.estado === 'Abierto' && v && vivo(v.estado)) l.push({ id: i.id, mal: true, titulo: `${i.tipo} en ${v.codigo}`, detalle: i.comentario, accion: 'Abrir el viaje', ruta: `/admin/viajes/${v.id}` })
  }
  for (const e of s.encomiendas) {
    const { atras, estado } = resumen(e)
    if (atras.length) l.push({ id: e.id, mal: true, titulo: `Falta ${atras.length === 1 ? 'un bulto' : `${atras.length} bultos`} de ${e.codigo}`, detalle: `${atras[0].que}: sigue en ${atras[0].lugar} y el resto ya está ${estado.toLowerCase()}.`, accion: 'Ver la encomienda', ruta: `/admin/encomiendas?e=${e.id}` })
  }
  for (const v of s.viajes) {
    const c = s.vehiculos.find((x) => x.id === v.vehiculoId), r = rutaDeViaje(s, v)
    if (vivo(v.estado) && noPasa(r, c)) l.push({ id: `alto-${v.id}`, mal: true, titulo: `${c!.matricula} no pasa por la altura`, detalle: `Mide ${metros(c!.altoM)} y en ${r!.altoDonde} hay ${metros(r!.altoMax!)}.`, accion: 'Cambiar el camión', ruta: `/admin/viajes/${v.id}?asignar=1` })
  }
  const ap = s.solicitudes.filter((x) => x.estado === 'Aprobada')
  if (ap.length) l.push({ id: 'ap', mal: false, titulo: `${ap.length} ${ap.length === 1 ? 'pedido aprobado' : 'pedidos aprobados'} sin viaje`, detalle: ap.map((x) => x.cliente).join(' y '), accion: 'Armar el viaje', ruta: ap.length === 1 ? `/admin/solicitudes/${ap[0].id}` : '/admin/solicitudes' })
  if (s.bandeja.length) l.push({ id: 'wa', mal: false, titulo: `${s.bandeja.length} ${s.bandeja.length === 1 ? 'remito' : 'remitos'} por archivar`, detalle: 'Llegaron por WhatsApp desde el teléfono de los conductores.', accion: 'Archivar', ruta: '/admin/documentos' })
  for (const v of s.vehiculos) if (estadoMantenimiento(v) === 'Vencido') l.push({ id: v.id, mal: true, titulo: `Service vencido de ${v.matricula}`, detalle: v.observacionesMantenimiento, accion: 'Ver el camión', ruta: `/admin/mantenimiento?v=${v.id}` })
  for (const c of s.conductores) { const d = c.documentacion.find((x) => +new Date(x.vence) < ahora()); if (d) l.push({ id: c.id, mal: true, titulo: `${d.nombre} vencida`, detalle: `${c.nombre} no debería manejar hasta renovarla.`, accion: 'Ver conductores', ruta: '/admin/conductores' }) }
  return l
}
