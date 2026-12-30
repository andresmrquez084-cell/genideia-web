import { Children, cloneElement, createContext, isValidElement, useContext, type ReactNode } from 'react'
import { Badge, cx } from '@/components/ui/primitives'
import {
  TONO_CONDUCTOR,
  TONO_MANTENIMIENTO,
  TONO_PRIORIDAD,
  TONO_SOLICITUD,
  TONO_VEHICULO,
  TONO_VIAJE,
} from '@/lib/estados'
import type {
  EstadoConductor,
  EstadoMantenimiento,
  EstadoSolicitud,
  EstadoVehiculo,
  EstadoViaje,
  Prioridad,
} from '@/store/types'

/* ---------------- Encabezado de página ---------------- */

export function PageHeader({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string
  descripcion?: string
  acciones?: ReactNode
}) {
  return (
    <header className="mb-5 lg:mb-6">
      <div className="lg:flex lg:flex-wrap lg:items-end lg:justify-between lg:gap-4">
        <div>
          <h1 className="text-[30px] leading-tight font-semibold tracking-tight lg:text-2xl">
            {titulo}
          </h1>
          {descripcion && (
            <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink-soft lg:mt-1 lg:text-[14.5px]">
              {descripcion}
            </p>
          )}
        </div>

        {acciones && (
          <div className="mt-5 hidden flex-wrap items-center gap-2 lg:mt-0 lg:flex">{acciones}</div>
        )}
      </div>

      <div className="mt-5 lg:hidden">
        {acciones && <div className="flex flex-col gap-2 [&>*]:w-full">{acciones}</div>}
      </div>
    </header>
  )
}

/* ---------------- Badges de estado ---------------- */

export const BadgeViaje = ({ estado }: { estado: EstadoViaje }) => (
  <Badge tono={TONO_VIAJE[estado]} dot>
    {estado}
  </Badge>
)

export const BadgeSolicitud = ({ estado }: { estado: EstadoSolicitud }) => (
  <Badge tono={TONO_SOLICITUD[estado]} dot>
    {estado}
  </Badge>
)

export const BadgeVehiculo = ({ estado }: { estado: EstadoVehiculo }) => (
  <Badge tono={TONO_VEHICULO[estado]} dot>
    {estado}
  </Badge>
)

export const BadgeConductor = ({ estado }: { estado: EstadoConductor }) => (
  <Badge tono={TONO_CONDUCTOR[estado]} dot>
    {estado}
  </Badge>
)

export const BadgeMantenimiento = ({ estado }: { estado: EstadoMantenimiento }) => (
  <Badge tono={TONO_MANTENIMIENTO[estado]} dot>
    {estado}
  </Badge>
)

export const BadgePrioridad = ({ prioridad }: { prioridad: Prioridad }) => (
  <Badge tono={TONO_PRIORIDAD[prioridad]}>{prioridad}</Badge>
)

/* ---------------- Tabla con scroll horizontal ---------------- */

/**
 * Tabla en escritorio, lista de tarjetas en el teléfono.
 *
 * Es el mismo marcado en los dos casos: en pantallas chicas la tabla pasa a
 * `display: block` y cada fila queda como una tarjeta con sus datos etiquetados.
 * Así ningún módulo necesita mantener dos versiones de su listado, y el scroll
 * horizontal queda encerrado en la tabla de escritorio, nunca en la página.
 */
const CabecerasCtx = createContext<string[]>([])

export function Tabla({
  children,
  cabeceras,
  anchoMinimo = 1040,
}: {
  children: ReactNode
  cabeceras: string[]
  anchoMinimo?: number
}) {
  return (
    <CabecerasCtx.Provider value={cabeceras}>
      <div className="lg:overflow-x-auto">
        <table
          style={{ '--ancho-tabla': `${anchoMinimo}px` } as React.CSSProperties}
          className="block w-full border-collapse text-left text-[14.5px] lg:table lg:min-w-(--ancho-tabla)"
        >
          <thead className="hidden lg:table-header-group">
            <tr className="border-b border-line">
              {cabeceras.map((c, i) => (
                <th
                  key={`${c}-${i}`}
                  className="px-4 py-3 text-[12.5px] font-medium whitespace-nowrap text-ink-faint"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block space-y-2.5 p-3 lg:table-row-group lg:space-y-0 lg:p-0">
            {children}
          </tbody>
        </table>
      </div>
    </CabecerasCtx.Provider>
  )
}

export function Fila({
  children,
  onClick,
}: {
  children: ReactNode
  onClick?: () => void
}) {
  const cabeceras = useContext(CabecerasCtx)

  // Cada celda recibe el nombre de su columna para poder etiquetarse sola en el
  // teléfono, donde la cabecera de la tabla no está a la vista.
  const celdas = Children.map(children, (hijo, i) =>
    isValidElement<{ etiqueta?: string }>(hijo)
      ? cloneElement(hijo, { etiqueta: cabeceras[i] })
      : hijo,
  )

  return (
    <tr
      onClick={onClick}
      className={cx(
        'block rounded-xl border border-line bg-panel-2 px-3.5 py-2.5 transition-colors',
        'lg:table-row lg:rounded-none lg:border-0 lg:border-b lg:border-line-soft/70 lg:bg-transparent lg:px-0 lg:py-0 lg:last:border-0',
        onClick && 'cursor-pointer hover:border-accent/35 lg:hover:bg-panel-2',
      )}
    >
      {celdas}
    </tr>
  )
}

export function Celda({
  children,
  className,
  colSpan,
  etiqueta,
}: {
  children: ReactNode
  className?: string
  colSpan?: number
  /** Lo inyecta <Fila> desde las cabeceras de la tabla. */
  etiqueta?: string
}) {
  return (
    <td
      colSpan={colSpan}
      className={cx(
        'flex items-baseline justify-between gap-3 py-1.5 lg:table-cell lg:px-4 lg:py-3 lg:align-middle',
        // La columna de acción no tiene nombre: en el teléfono cierra la tarjeta
        // como un pie táctil, separado del resto de los datos.
        !etiqueta &&
          'mt-2 min-h-[44px] items-center justify-end border-t border-line pt-2 lg:mt-0 lg:min-h-0 lg:border-0 lg:pt-3',
        className,
      )}
    >
      {etiqueta && (
        <span className="shrink-0 text-[13.5px] text-ink-faint lg:hidden">{etiqueta}</span>
      )}
      <span className="min-w-0 text-right lg:contents lg:text-left">{children}</span>
    </td>
  )
}

/** Texto de una celda que se recorta en escritorio; en el teléfono se lee entero. */
export function Recorte({ texto, ancho = 180 }: { texto: string; ancho?: number }) {
  return (
    <span
      className="block lg:max-w-(--recorte) lg:truncate"
      style={{ '--recorte': `${ancho}px` } as React.CSSProperties}
      title={texto}
    >
      {texto}
    </span>
  )
}
