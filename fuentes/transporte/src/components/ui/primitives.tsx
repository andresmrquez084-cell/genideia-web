import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { TONO_CLASES, type Tono } from '@/lib/estados'

export function cx(...partes: (string | false | null | undefined)[]) {
  return partes.filter(Boolean).join(' ')
}

/* ---------------- Badge ---------------- */

export function Badge({
  children,
  tono = 'neutro',
  className,
  dot = false,
}: {
  children: ReactNode
  tono?: Tono
  className?: string
  dot?: boolean
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[13px] font-medium whitespace-nowrap',
        TONO_CLASES[tono],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/* ---------------- Botones ---------------- */

type Variante = 'primario' | 'secundario' | 'fantasma' | 'peligro'

const VARIANTES: Record<Variante, string> = {
  primario:
    'bg-marca text-marca-t font-semibold hover:brightness-95 active:brightness-90',
  secundario: 'bg-panel-2 text-ink border border-line hover:border-accent/40 hover:bg-hover',
  fantasma: 'text-ink-soft hover:text-ink hover:bg-hover',
  peligro: 'bg-danger/12 text-danger border border-danger/30 hover:bg-danger/20',
}

const TAMANIOS = {
  sm: 'h-9 px-3 text-[13px] gap-1.5',
  md: 'min-h-10 px-4 text-[15px] gap-2',
  lg: 'h-12 px-6 text-[15px] gap-2.5',
}

const BASE_BOTON =
  'inline-flex items-center justify-center rounded-md transition-[background-color,filter,border-color] duration-150 disabled:opacity-45 disabled:pointer-events-none cursor-pointer'

export function Button({
  variante = 'secundario',
  tamanio = 'md',
  className,
  ...props
}: ComponentProps<'button'> & { variante?: Variante; tamanio?: keyof typeof TAMANIOS }) {
  return (
    <button
      type="button"
      className={cx(BASE_BOTON, VARIANTES[variante], TAMANIOS[tamanio], className)}
      {...props}
    />
  )
}

export function ButtonLink({
  variante = 'secundario',
  tamanio = 'md',
  className,
  ...props
}: ComponentProps<typeof Link> & { variante?: Variante; tamanio?: keyof typeof TAMANIOS }) {
  return (
    <Link
      className={cx(BASE_BOTON, VARIANTES[variante], TAMANIOS[tamanio], className)}
      {...props}
    />
  )
}

export function ButtonAnchor({
  variante = 'secundario',
  tamanio = 'md',
  className,
  ...props
}: ComponentProps<'a'> & { variante?: Variante; tamanio?: keyof typeof TAMANIOS }) {
  return (
    <a
      className={cx(BASE_BOTON, VARIANTES[variante], TAMANIOS[tamanio], className)}
      {...props}
    />
  )
}

/* ---------------- Contenedores ---------------- */

export function Panel({
  children,
  className,
  ...props
}: ComponentProps<'section'> & { children: ReactNode }) {
  return (
    <section className={cx('panel', className)} {...props}>
      {children}
    </section>
  )
}

export function PanelHeader({
  titulo,
  descripcion,
  accion,
  icono,
}: {
  titulo: string
  descripcion?: string
  accion?: ReactNode
  icono?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div className="flex items-start gap-3">
        {icono && <span className="mt-0.5 text-accent">{icono}</span>}
        <div>
          <h2 className="text-[17px] font-bold">{titulo}</h2>
          {descripcion && <p className="mt-0.5 text-[14px] text-ink-soft">{descripcion}</p>}
        </div>
      </div>
      {accion}
    </header>
  )
}

/* ---------------- Estados vacíos ---------------- */

export function EmptyState({
  titulo,
  descripcion,
  icono,
  accion,
}: {
  titulo: string
  descripcion?: string
  icono?: ReactNode
  accion?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      {icono && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-panel-2 text-ink-faint">
          {icono}
        </span>
      )}
      <div>
        <p className="text-sm font-medium">{titulo}</p>
        {descripcion && <p className="mt-1 max-w-sm text-[14px] text-ink-soft">{descripcion}</p>}
      </div>
      {accion}
    </div>
  )
}

/* ---------------- Etiqueta de contenido simulado ---------------- */

export function ChipSimulado({ texto = 'Simulado' }: { texto?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-dashed border-ink-faint/50 px-1.5 py-0.5 text-[12px] font-medium text-ink-faint">
      {texto}
    </span>
  )
}

/* ---------------- Barra de progreso ---------------- */

export function Progreso({ valor, tono = 'accent' }: { valor: number; tono?: 'accent' | 'ok' | 'danger' }) {
  const color = tono === 'ok' ? 'bg-ok' : tono === 'danger' ? 'bg-danger' : 'bg-marca'
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-line-soft">
      <div
        className={cx('h-full rounded-full transition-all duration-500', color)}
        style={{ width: `${Math.max(2, Math.min(100, valor))}%` }}
      />
    </div>
  )
}

/* ---------------- Dato etiquetado ---------------- */

export function Dato({
  etiqueta,
  children,
  className,
}: {
  etiqueta: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <dt className="text-[14px] text-ink-soft">{etiqueta}</dt>
      <dd className="mt-0.5 text-[15.5px] text-ink">{children}</dd>
    </div>
  )
}
