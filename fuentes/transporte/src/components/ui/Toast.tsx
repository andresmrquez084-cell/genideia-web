import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { Check, CircleAlert, Info, X } from 'lucide-react'
import { cx } from './primitives'

type TipoToast = 'ok' | 'error' | 'info'

interface Toast {
  id: number
  tipo: TipoToast
  titulo: string
  detalle?: string
}

const Ctx = createContext<{ avisar: (t: Omit<Toast, 'id'>) => void } | null>(null)

const ESTILOS: Record<TipoToast, { borde: string; icono: ReactNode }> = {
  ok: { borde: 'border-ok/35', icono: <Check className="h-4 w-4 text-ok" /> },
  error: { borde: 'border-danger/40', icono: <CircleAlert className="h-4 w-4 text-danger" /> },
  info: { borde: 'border-accent/35', icono: <Info className="h-4 w-4 text-accent" /> },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const cerrar = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const avisar = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = Date.now() + Math.random()
      setToasts([{ ...t, id }])
      setTimeout(() => cerrar(id), 4200)
    },
    [cerrar],
  )

  const value = useMemo(() => ({ avisar }), [avisar])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center px-4 pt-3 lg:top-auto lg:right-5 lg:bottom-5 lg:left-auto lg:px-0 lg:pt-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cx(
              'anim-pop pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-panel px-4 py-3 shadow-xl',
              ESTILOS[t.tipo].borde,
            )}
          >
            <span className="mt-0.5">{ESTILOS[t.tipo].icono}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{t.titulo}</p>
              {t.detalle && <p className="mt-0.5 text-[13px] text-ink-soft">{t.detalle}</p>}
            </div>
            <button
              type="button"
              onClick={() => cerrar(t.id)}
              aria-label="Cerrar aviso"
              className="cursor-pointer rounded p-0.5 text-ink-faint transition-colors hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>')
  return ctx
}
