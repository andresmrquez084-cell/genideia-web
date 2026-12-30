import { NavLink } from 'react-router-dom'
import { cx } from '@/components/ui/primitives'

const TABS = [
  ['/admin/flota', 'Camiones'],
  ['/admin/mantenimiento', 'Mantenimiento'],
  ['/admin/conductores', 'Conductores'],
] as const

export function TabsFlota() {
  return (
    <nav aria-label="Flota" className="mb-5 flex gap-1 rounded-md bg-line-soft p-1 sm:w-fit">
      {TABS.map(([to, t]) => (
        <NavLink key={to} to={to} className={({ isActive }) => cx('flex min-h-10 flex-1 items-center justify-center rounded px-4 text-[15px] font-medium whitespace-nowrap', isActive ? 'bg-panel text-ink' : 'text-ink-soft hover:text-ink')}>
          {t}
        </NavLink>
      ))}
    </nav>
  )
}
