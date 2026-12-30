import type { Solicitud, Viaje } from '@/store/types'
import { cx } from '@/components/ui/primitives'

/** Etapas que recorre una solicitud hasta convertirse en un viaje con recursos. */
const SECUENCIA = [
  'Recibida',
  'En evaluación',
  'Aprobada',
  'Viaje creado',
  'Camión asignado',
]

export function etapaActual(s: Solicitud, viaje: Viaje | undefined) {
  if (s.estado === 'Nueva') return 0
  if (s.estado === 'En evaluación') return 1
  if (s.estado === 'Aprobada') return 2
  if (s.estado === 'Convertida en viaje') {
    return viaje?.vehiculoId && viaje.conductorId ? 4 : 3
  }
  return -1
}

/** Línea de etapas: deja a la vista cómo una solicitud termina siendo un viaje. */
export function SecuenciaSolicitud({
  solicitud,
  viaje,
}: {
  solicitud: Solicitud
  viaje: Viaje | undefined
}) {
  if (solicitud.estado === 'Cancelada') return null
  const actual = etapaActual(solicitud, viaje)

  return (
    <ol className="panel grid grid-cols-5 gap-1.5 px-4 pt-4 pb-3.5">
      {SECUENCIA.map((etapa, i) => (
        <li key={etapa} aria-current={i === actual ? 'step' : undefined} className={cx('border-t-[6px] pt-2 text-[14px] leading-tight max-sm:text-[13px]', i <= actual ? 'border-marca' : 'border-line', i === actual ? 'font-bold' : 'text-ink-soft')}>
          {etapa === 'Viaje creado' && viaje ? `Viaje ${viaje.codigo}` : etapa}
        </li>
      ))}
    </ol>
  )
}
