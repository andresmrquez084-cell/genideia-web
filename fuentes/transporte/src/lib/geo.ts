import type { DemoState, Ruta, Vehiculo, Viaje } from '@/store/types'

/** Localidades reales (longitud, latitud). */
const LUGAR: Record<string, [number, number]> = {
  Montevideo: [-56.18, -34.86], Libertad: [-56.62, -34.63], 'San José': [-56.71, -34.34], 'Ecilda Paullier': [-57.05, -34.36], Rosario: [-57.35, -34.31], Cardona: [-57.37, -33.87], Mercedes: [-58.03, -33.25], 'Fray Bentos': [-58.29, -33.13], Dolores: [-58.22, -33.53], Trinidad: [-56.9, -33.52], Young: [-57.63, -32.7], Paysandú: [-58.05, -32.32], Salto: [-57.93, -31.39], 'Bella Unión': [-57.58, -30.26], Tambores: [-56.23, -31.87], Tacuarembó: [-55.98, -31.72], Rivera: [-55.55, -30.93], Canelones: [-56.28, -34.52], Florida: [-56.21, -34.1], Durazno: [-56.52, -33.38], 'Paso de los Toros': [-56.51, -32.81], Melo: [-54.18, -32.37], 'Treinta y Tres': [-54.38, -33.23], Minas: [-55.24, -34.38], Maldonado: [-54.95, -34.88], Rocha: [-54.34, -34.48], Chuy: [-53.47, -33.7], Artigas: [-56.47, -30.43], 'Río Branco': [-53.42, -32.58], Colonia: [-57.83, -34.45],
}
const COSTA: [number, number][] = [[-58.42, -33.88], [-58.29, -34], [-58.06, -34.2], [-57.86, -34.47], [-57.45, -34.44], [-57.2, -34.5], [-56.9, -34.68], [-56.5, -34.8], [-56.33, -34.87], [-56.24, -34.86], [-56.17, -34.94], [-56.03, -34.89], [-55.76, -34.78], [-55.5, -34.81], [-55.28, -34.88], [-55.05, -34.91], [-54.94, -34.97], [-54.63, -34.85], [-54.3, -34.73], [-54.13, -34.66], [-53.95, -34.5], [-53.77, -34.39], [-53.62, -34.18], [-53.53, -34.04], [-53.37, -33.75], [-53.53, -33.68], [-53.52, -33.2], [-53.42, -33], [-53.25, -32.85], [-53.2, -32.65], [-53.38, -32.57], [-53.65, -32.42], [-53.76, -32.07], [-54.0, -31.92], [-54.17, -31.86], [-54.45, -31.65], [-54.6, -31.45], [-54.9, -31.36], [-55.05, -31.27], [-55.25, -31.25], [-55.4, -31], [-55.6, -30.86], [-55.72, -30.96], [-55.87, -31.07], [-56.02, -31.06], [-56, -30.8], [-56.17, -30.62], [-56.4, -30.46], [-56.6, -30.29], [-56.83, -30.1], [-57.07, -30.09], [-57.22, -30.28], [-57.4, -30.27], [-57.64, -30.19], [-57.72, -30.45], [-57.88, -30.6], [-57.8, -30.9], [-57.92, -31.2], [-57.98, -31.5], [-58.07, -31.82], [-58.17, -31.95], [-58.11, -32.3], [-58.2, -32.5], [-58.15, -32.85], [-58.33, -33.08], [-58.4, -33.3], [-58.52, -33.5]]
/** Otras rutas del país, de fondo. */
const FONDO = [
  ['Montevideo', 'Minas', 'Treinta y Tres', 'Melo', 'Río Branco'], ['Montevideo', 'Maldonado', 'Rocha', 'Chuy'], ['Paysandú', 'Salto', 'Bella Unión', 'Artigas'], ['Tacuarembó', 'Melo'], ['Rosario', 'Colonia'], ['Montevideo', 'Libertad', 'San José', 'Trinidad', 'Young', 'Paysandú', 'Tambores', 'Tacuarembó', 'Rivera'], ['Montevideo', 'Canelones', 'Florida', 'Durazno', 'Paso de los Toros', 'Tacuarembó'], ['Libertad', 'Ecilda Paullier', 'Rosario', 'Cardona', 'Mercedes', 'Fray Bentos', 'Young'], ['Cardona', 'Dolores'],
]

type P = [number, number]
export const VISTA = { w: 520, h: 560 }
const K = 98
const px = ([lon, lat]: P): P => [(lon + 58.62) * K * 0.843 + 24, (-30.05 - lat) * K * 1.06 + 14]
export const punto = (lugar: string): P => px(LUGAR[lugar] ?? LUGAR.Montevideo)
/** Une los puntos con una curva suave que pasa por todos. */
function linea(l: P[], cierra = false) {
  const n = l.length, en = (i: number) => (cierra ? l[(i + n) % n] : l[Math.max(0, Math.min(n - 1, i))]), f = (x: number) => x.toFixed(1), k = 0.13
  let d = `M${f(l[0][0])} ${f(l[0][1])}`
  for (let i = 0; i < (cierra ? n : n - 1); i++) {
    const a = en(i - 1), b = en(i), c = en(i + 1), e = en(i + 2)
    d += `C${f(b[0] + (c[0] - a[0]) * k)} ${f(b[1] + (c[1] - a[1]) * k)} ${f(c[0] - (e[0] - b[0]) * k)} ${f(c[1] - (e[1] - b[1]) * k)} ${f(c[0])} ${f(c[1])}`
  }
  return d
}
export const PAIS = `${linea(COSTA.map(px), true)}Z`
export const CAMINOS = FONDO.map((f) => linea(f.map(punto)))
export const trazo = (r: Ruta) => linea(r.paso.map(punto))

/** Punto a una fracción del recorrido, en el sentido del viaje. */
export function enRuta(r: Ruta, desde: string, t: number): P {
  const l = r.paso.map(punto)
  if (r.paso[0] !== desde) l.reverse()
  const d = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1]))
  let falta = d.reduce((a, b) => a + b, 0) * t
  for (let i = 0; i < d.length; i++) {
    if (falta <= d[i]) return [l[i][0] + ((l[i + 1][0] - l[i][0]) * falta) / d[i], l[i][1] + ((l[i + 1][1] - l[i][1]) * falta) / d[i]]
    falta -= d[i]
  }
  return l[l.length - 1]
}

export const ciudadDe = (s: string) => s.split(/[—,]/)[0].trim()
export function rutaDeViaje(s: DemoState, v: Pick<Viaje, 'origen' | 'destino'>) {
  const a = ciudadDe(v.origen), b = ciudadDe(v.destino)
  return s.rutas.find((r) => r.puntas[0] === a && r.puntas[1] === b) ?? s.rutas.find((r) => r.puntas[1] === a && r.puntas[0] === b)
}
export const metros = (n: number) => `${n.toFixed(2).replace('.', ',')} m`
export const noPasa = (r?: Ruta, v?: Vehiculo) => !!(r?.altoMax && v && v.altoM > r.altoMax)
/** Avance aproximado según el último estado que marcó el conductor. */
export const AVANCE: Partial<Record<Viaje['estado'], number>> = { 'En camino al retiro': 0, 'En carga': 0, 'Carga confirmada': 0.05, 'En tránsito': 0.52, 'En destino': 1, 'Con incidente': 0.44 }
