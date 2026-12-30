import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { CalendarCheck, ClipboardList, FileText, History, Menu, Package, Route as Camino, Truck, Waypoints, X } from 'lucide-react'
import { cx } from '@/components/ui/primitives'
import { useMarca } from '@/marca'

const SECCIONES = [
  { to: '/admin', t: 'Hoy', I: CalendarCheck },
  { to: '/admin/solicitudes', t: 'Solicitudes', I: ClipboardList },
  { to: '/admin/viajes', t: 'Viajes', I: Truck },
  { to: '/admin/rutas', t: 'Rutas', I: Waypoints },
  { to: '/admin/encomiendas', t: 'Encomiendas', I: Package },
  { to: '/admin/documentos', t: 'Remitos', I: FileText },
  { to: '/admin/flota', t: 'Flota', I: Camino },
  { to: '/admin/historial', t: 'Historial', I: History },
]
const PIE = ['Hoy', 'Viajes', 'Rutas', 'Encomiendas']
const ROLES = [['/admin', 'Oficina'], ['/conductor', 'Conductor'], ['/seguimiento', 'Cliente']] as const

function esta(to: string, path: string) {
  if (to === '/admin') return path === '/admin'
  if (to === '/admin/flota') return /flota|mantenimiento|conductores/.test(path)
  return path.startsWith(to)
}

export function Cabecera() {
  const { nombre } = useMarca()
  const { pathname } = useLocation()
  const [mas, setMas] = useState(false)
  const oficina = pathname.startsWith('/admin')
  return (
    <>
      <header className="z-30 bg-marca text-marca-t lg:sticky lg:top-0">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 lg:px-6">
          <Link to="/admin" className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 text-[20px] leading-tight font-bold">
            <svg viewBox="0 0 30 20" className="h-6 shrink-0" aria-hidden fill="currentColor"><path d="M0 1h18v13H0zM20 5h5.5L30 10v4H20z" /><circle cx="6" cy="16.5" r="3.2" /><circle cx="24.5" cy="16.5" r="3.2" /></svg>
            <span className="line-clamp-2 [overflow-wrap:anywhere]">{nombre}</span>
          </Link>
          <button type="button" data-g="marca" className="g-mk order-2 min-h-10 rounded px-3 text-[15px] font-semibold underline underline-offset-4 lg:order-3">Tu marca</button>
          <nav aria-label="Ver como" className="order-3 flex w-full rounded-md bg-black/12 p-1 lg:order-2 lg:w-auto">
            {ROLES.map(([to, t]) => (
              <Link key={to} to={to} aria-current={pathname.startsWith(to) ? 'page' : undefined} className={cx('flex min-h-9 flex-1 items-center justify-center rounded px-4 text-[15px] font-semibold', pathname.startsWith(to) ? 'bg-white text-ink' : 'hover:bg-black/8')}>{t}</Link>
            ))}
          </nav>
        </div>
        {oficina && (
          <nav aria-label="Secciones" className="hidden border-b border-line bg-panel text-ink lg:block">
            <div className="mx-auto flex max-w-[1400px] gap-1 px-4">
              {SECCIONES.map(({ to, t }) => (
                <NavLink key={to} to={to} className={cx('flex min-h-12 items-center border-b-[3px] px-3.5 text-[16px]', esta(to, pathname) ? 'border-ink font-semibold' : 'border-transparent text-ink-soft hover:text-ink')}>{t}</NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      {oficina && (
        <nav id="pie" aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
          {SECCIONES.filter((s) => PIE.includes(s.t)).map(({ to, t, I }) => (
            <NavLink key={to} to={to} onClick={() => setMas(false)} className={cx('flex min-h-15 flex-col items-center justify-center gap-0.5 text-[12.5px]', !mas && esta(to, pathname) ? 'font-semibold text-ink shadow-[inset_0_3px_0_var(--color-marca)]' : 'text-ink-soft')}><I className="h-5.5 w-5.5" />{t}</NavLink>
          ))}
          <button type="button" onClick={() => setMas(!mas)} aria-expanded={mas} className={cx('flex min-h-15 flex-col items-center justify-center gap-0.5 text-[12.5px]', mas ? 'font-semibold text-ink' : 'text-ink-soft')}>{mas ? <X className="h-5.5 w-5.5" /> : <Menu className="h-5.5 w-5.5" />}Más</button>
          {mas && (
            <div className="anim-pop absolute inset-x-0 bottom-full border-t border-line bg-panel p-3 shadow-[0_-14px_30px_-18px_#0006]">
              {SECCIONES.filter((s) => !PIE.includes(s.t)).map(({ to, t, I }) => (
                <NavLink key={to} to={to} onClick={() => setMas(false)} className="flex min-h-13 items-center gap-3 rounded px-3 text-[17px] font-medium"><I className="h-5 w-5 text-ink-soft" />{t}</NavLink>
              ))}
            </div>
          )}
        </nav>
      )}
    </>
  )
}
