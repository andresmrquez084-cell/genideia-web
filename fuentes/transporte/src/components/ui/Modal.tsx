import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cx } from './primitives'

export function Modal({
  abierto,
  onClose,
  titulo,
  descripcion,
  children,
  pie,
  ancho = 'md',
}: {
  abierto: boolean
  onClose: () => void
  titulo: string
  descripcion?: string
  children: ReactNode
  pie?: ReactNode
  ancho?: 'sm' | 'md' | 'lg'
}) {
  useEffect(() => {
    if (!abierto) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [abierto, onClose])

  if (!abierto) return null

  const anchos = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' }

  // Se monta en <body> para que ningún contenedor con `transform` (por ejemplo
  // el de la animación de entrada de las páginas) altere el posicionamiento fijo.
  return createPortal(
    <div className="modal fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/45"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={cx(
          'anim-pop relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-panel shadow-2xl sm:rounded-2xl',
          anchos[ancho],
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h3 className="text-base font-semibold tracking-tight">{titulo}</h3>
            {descripcion && <p className="mt-0.5 text-[14px] text-ink-soft">{descripcion}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mt-1 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-hover hover:text-ink"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {pie && (
          <footer className="flex flex-wrap justify-end gap-2 border-t border-line bg-fondo-alt/60 px-5 py-3.5">
            {pie}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}
