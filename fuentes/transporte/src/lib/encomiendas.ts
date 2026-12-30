import { nuevoId } from '@/store/DemoStore'
import type { Bulto, DemoState, Encomienda, EstadoBulto } from '@/store/types'
import { ciudadDe } from './geo'
import { ahoraIso } from './reloj'

export interface Puesto { id: string; texto: string; estado: EstadoBulto; lugar: string; va?: string; quien: string }

/** Lugares donde se escanea: el depósito, cada camión que está por salir o en ruta, y la agencia de destino. */
export function puestos(s: DemoState, e: Encomienda): Puesto[] {
  const dep = e.origen === 'Montevideo' ? 'Depósito Montevideo' : `Agencia ${e.origen}`
  const camiones = s.viajes.filter((v) => v.vehiculoId && ['Asignado', 'En carga', 'Carga confirmada', 'En tránsito'].includes(v.estado) && ciudadDe(v.origen) === e.origen)
  return [
    { id: 'dep', texto: dep, estado: 'En depósito', lugar: dep, quien: 'Mostrador' },
    ...camiones.map((v) => {
      const m = s.vehiculos.find((x) => x.id === v.vehiculoId)!.matricula
      return { id: v.id, texto: `Camión ${m}`, estado: 'En camión' as const, lugar: m, va: ciudadDe(v.destino), quien: s.conductores.find((c) => c.id === v.conductorId)?.nombre ?? 'Oficina' }
    }),
    { id: 'age', texto: `Agencia ${e.destino}`, estado: 'En agencia', lugar: `Agencia ${e.destino}`, quien: `Agencia ${e.destino}` },
  ]
}

export const errorDeCamion = (e: Encomienda, p: Puesto) => (p.va && p.va !== e.destino ? `Ese camión va a ${p.va} y este bulto va a ${e.destino}.` : null)

export function escanear(s: DemoState, codigo: string, p: Puesto): DemoState {
  const texto = p.estado === 'En camión' ? `Subió al camión ${p.lugar}` : p.estado === 'En agencia' ? `Llegó a ${p.lugar}` : `Ingresó en ${p.lugar}`
  return {
    ...s,
    encomiendas: s.encomiendas.map((e) => e.bultos.some((b) => b.codigo === codigo)
      ? { ...e, bultos: e.bultos.map((b) => (b.codigo === codigo ? { ...b, estado: p.estado, lugar: p.lugar } : b)), movimientos: [{ id: nuevoId('mv'), fecha: ahoraIso(), bulto: codigo, texto, quien: p.quien }, ...e.movimientos] }
      : e),
  }
}

export function entregar(s: DemoState, id: string, recibio: string, firma: string): DemoState {
  const fecha = ahoraIso()
  return {
    ...s,
    encomiendas: s.encomiendas.map((e) => (e.id !== id ? e : {
      ...e, entrega: { fecha, recibio, firma },
      bultos: e.bultos.map((b) => ({ ...b, estado: 'Entregado' as const, lugar: e.destino })),
      movimientos: [...e.bultos.map((b) => ({ id: nuevoId('mv'), fecha, bulto: b.codigo, texto: `Entregado a ${recibio}`, quien: `Agencia ${e.destino}` })), ...e.movimientos],
    })),
  }
}

const ORDEN: EstadoBulto[] = ['En depósito', 'En camión', 'En agencia', 'Entregado']
/** Estado de la encomienda: el del bulto más atrasado, y cuáles quedaron separados del resto. */
export function resumen(e: Encomienda) {
  const i = (b: Bulto) => ORDEN.indexOf(b.estado)
  const min = Math.min(...e.bultos.map(i)), max = Math.max(...e.bultos.map(i))
  return { estado: ORDEN[max], atras: min === max ? [] : e.bultos.filter((b) => i(b) < max) }
}

/* Código de barras Code 39 de verdad: se puede leer con cualquier lector. */
const C39: Record<string, string> = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', E: 'wnnnwwnnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn' }
export function barras(codigo: string) {
  let x = 0, d = ''
  for (const c of `*${codigo}*`) {
    ;[...(C39[c] ?? C39['-'])].forEach((t, i) => { const w = t === 'w' ? 3 : 1; if (i % 2 === 0) d += `M${x} 0h${w}v1h-${w}z`; x += w })
    x += 1
  }
  return { d, w: x - 1 }
}
