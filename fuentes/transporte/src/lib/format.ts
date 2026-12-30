import { ahora } from '@/lib/reloj'
/** Formatos de fecha, hora y número para Uruguay (es-UY). */

const LOCALE = 'es-UY'

export function fecha(iso: string) {
  return new Date(iso).toLocaleDateString(LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function fechaLarga(iso: string) {
  const t = new Date(iso).toLocaleDateString(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function hora(iso: string) {
  return new Date(iso).toLocaleTimeString(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function fechaHora(iso: string) {
  return `${fecha(iso)} · ${hora(iso)}`
}

/** "hace 2 h", "en 3 días", "recién". */
export function relativo(iso: string) {
  const diffMs = new Date(iso).getTime() - ahora()
  const min = Math.round(diffMs / 60_000)
  const abs = Math.abs(min)
  if (abs < 1) return 'recién'
  const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })
  if (abs < 60) return rtf.format(min, 'minute')
  if (abs < 60 * 24) return rtf.format(Math.round(min / 60), 'hour')
  return rtf.format(Math.round(min / (60 * 24)), 'day')
}

export function esHoy(iso: string) {
  const d = new Date(iso)
  const h = new Date()
  return (
    d.getDate() === h.getDate() &&
    d.getMonth() === h.getMonth() &&
    d.getFullYear() === h.getFullYear()
  )
}

export function diasHasta(iso: string) {
  const d = new Date(iso)
  d.setHours(0, 0, 0, 0)
  const h = new Date()
  h.setHours(0, 0, 0, 0)
  return Math.round((d.getTime() - h.getTime()) / 86_400_000)
}

export function numero(n: number) {
  return n.toLocaleString(LOCALE)
}

/** Importe con el símbolo de moneda del escenario activo. */
export function importe(n: number, moneda = '$') {
  return `${moneda} ${n.toLocaleString(LOCALE)}`
}

/** Convierte una fecha ISO al valor que espera <input type="datetime-local">. */
export function isoADatetimeLocal(iso: string) {
  const d = new Date(iso)
  const pad = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function datetimeLocalAIso(valor: string) {
  return new Date(valor).toISOString()
}
