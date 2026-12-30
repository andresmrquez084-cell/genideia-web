import { useId, type ComponentProps, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { cx } from './primitives'

const CONTROL =
  'w-full rounded-lg border border-line bg-panel px-3 py-2 text-[15px] text-ink placeholder:text-ink-faint transition-colors focus:border-accent/60 focus:outline-none disabled:opacity-50'

export function Campo({
  etiqueta,
  ayuda,
  requerido,
  children,
  className,
}: {
  etiqueta: string
  ayuda?: string
  requerido?: boolean
  children: (id: string) => ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-medium text-ink-soft">
        {etiqueta}
        {requerido && <span className="ml-1 text-accent">*</span>}
      </label>
      {children(id)}
      {ayuda && <p className="mt-1 text-[12.5px] text-ink-faint">{ayuda}</p>}
    </div>
  )
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cx(CONTROL, className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cx(CONTROL, 'resize-y', className)} rows={3} {...props} />
}


export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cx(CONTROL, 'cursor-pointer appearance-none pr-9', 'flecha', className)}
      {...props}
    >
      {children}
    </select>
  )
}

/** Buscador con ícono, usado en todas las tablas. */
export function Buscador({
  valor,
  onChange,
  placeholder = 'Buscar…',
  className,
}: {
  valor: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <div className={cx('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
      <input
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cx(CONTROL, 'h-12 pl-9 text-[16px] lg:h-auto lg:text-sm')}
      />
    </div>
  )
}

/** Grupo de filtros por estado en forma de píldoras. */
export function FiltroPildoras<T extends string>({
  opciones,
  valor,
  onChange,
  etiquetaTodos = 'Todos',
}: {
  opciones: readonly T[]
  valor: T | 'todos'
  onChange: (v: T | 'todos') => void
  etiquetaTodos?: string
}) {
  const items: (T | 'todos')[] = ['todos', ...opciones]
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 lg:mx-0 lg:flex-wrap lg:px-0">
      {items.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={cx(
            'flex shrink-0 cursor-pointer items-center rounded-md border whitespace-nowrap transition-colors',
            'min-h-[40px] px-4 text-[15px] lg:min-h-9 lg:px-3 lg:text-[14.5px]',
            valor === o
              ? 'border-ink bg-ink font-medium text-white'
              : 'border-line bg-panel text-ink-soft hover:text-ink',
          )}
        >
          {o === 'todos' ? etiquetaTodos : o}
        </button>
      ))}
    </div>
  )
}
