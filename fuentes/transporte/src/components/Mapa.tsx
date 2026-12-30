import type { Ruta } from '@/store/types'
import { CAMINOS, PAIS, VISTA, punto, trazo } from '@/lib/geo'

export interface Marca { id: string; x: number; y: number; texto: string; tono: 'normal' | 'aviso' | 'mal'; elegido?: boolean; titulo: string }

const CIUDADES: [string, 'start' | 'end' | 'middle', number, number][] = [
  ['Montevideo', 'middle', 0, 24], ['Mercedes', 'start', 10, 1], ['Fray Bentos', 'end', -10, 5], ['Paysandú', 'end', -10, 5], ['Tacuarembó', 'start', 10, 5], ['Rivera', 'start', 10, 0], ['Durazno', 'start', 10, -3], ['Dolores', 'end', -10, 5], ['Salto', 'end', -10, 5], ['Melo', 'end', -9, -6], ['Rocha', 'end', -9, -4], ['Artigas', 'middle', 0, 18], ['Trinidad', 'start', 10, 5],
]

/** Mapa del país con las rutas de la empresa y, si se pasan, los camiones. */
export function Mapa({ rutas, elegida, onRuta, marcas = [], onMarca, className }: {
  rutas: Ruta[]; elegida?: string; onRuta?: (id: string) => void; marcas?: Marca[]; onMarca?: (id: string) => void; className?: string
}) {
  const orden = [...rutas].sort((a, b) => Number(a.id === elegida) - Number(b.id === elegida))
  const paso = new Set(rutas.find((r) => r.id === elegida)?.paso ?? [])
  return (
    <svg viewBox={`-74 0 ${VISTA.w + 40} ${VISTA.h}`} className={className} role="img" aria-label="Mapa de Uruguay con las rutas y los camiones">
      <path d={PAIS} fill="#fbfcf9" stroke="#b9beb4" strokeWidth="1.5" strokeLinejoin="round" />
      {CAMINOS.map((d) => <path key={d} d={d} fill="none" stroke="#dfe2da" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />)}
      {orden.map((r) => {
        const on = r.id === elegida
        return (
          <g key={r.id} onClick={() => onRuta?.(r.id)} className={onRuta && 'cursor-pointer'}>
            <path d={trazo(r)} fill="none" stroke="transparent" strokeWidth="20" />
            <path d={trazo(r)} fill="none" stroke={on ? '#20221f' : '#9aa096'} strokeWidth={on ? 9 : 4} strokeLinejoin="round" strokeLinecap="round" />
            {on && <path d={trazo(r)} fill="none" stroke="var(--color-marca)" strokeWidth="2" strokeDasharray="9 7" strokeLinejoin="round" />}
          </g>
        )
      })}
      {CIUDADES.map(([c, ancla, dx, dy]) => {
        const [x, y] = punto(c)
        const f = paso.has(c)
        return (
          <g key={c} pointerEvents="none">
            <circle cx={x} cy={y} r={f ? 5 : 4} fill="#fff" stroke="#20221f" strokeWidth="2" />
            <text x={x + dx} y={y + dy} textAnchor={ancla} fontSize="15" fontWeight={f ? 700 : 500} fill={f ? '#20221f' : '#50564f'} stroke="#fbfcf9" strokeWidth="3.5" paintOrder="stroke">{c}</text>
          </g>
        )
      })}
      {marcas.map((m, i) => {
        // si dos camiones quedan pegados, la segunda etiqueta va debajo del punto
        const abajo = marcas.slice(0, i).some((o) => Math.abs(o.x - m.x) < 72 && Math.abs(o.y - m.y) < 30)
        const w = m.texto.length * 8.2 + 16
        const fondo = m.tono === 'mal' ? '#b3261e' : m.elegido ? '#20221f' : 'var(--color-marca)'
        const letra = m.tono === 'mal' || m.elegido ? '#fff' : 'var(--color-marca-t)'
        return (
          <g key={m.id} transform={`translate(${m.x} ${m.y})`} onClick={() => onMarca?.(m.id)} className="cursor-pointer" role="button" tabIndex={0} aria-label={m.titulo} onKeyDown={(e) => e.key === 'Enter' && onMarca?.(m.id)}>
            <title>{m.titulo}</title>
            <path d={abajo ? 'M-6 13L0 3L6 13Z' : 'M-6 -13L0 -3L6 -13Z'} fill={fondo} />
            <rect x={-w / 2} y={abajo ? 12 : -37} width={w} height={25} rx="4" fill={fondo} stroke="#fff" strokeWidth="1.5" />
            <text y={abajo ? 30 : -19} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="17" fill={letra}>{m.texto}</text>
          </g>
        )
      })}
    </svg>
  )
}
