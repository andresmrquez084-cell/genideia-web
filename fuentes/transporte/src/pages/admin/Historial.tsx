import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { History, Search } from 'lucide-react'
import { useDemo } from '@/store/DemoStore'
import type { TipoEvento } from '@/store/types'
import { fecha, fechaLarga, hora, relativo } from '@/lib/format'
import { Button, EmptyState, Panel, cx } from '@/components/ui/primitives'
import { Buscador, Select } from '@/components/ui/forms'
import { PageHeader } from '@/components/admin/comunes'

const TIPOS: TipoEvento[] = [
  'Novedad en ruta',
  'Bulto escaneado',
  'Encomienda entregada',
  'Solicitud creada',
  'Viaje programado',
  'Conductor asignado',
  'Vehículo asignado',
  'Retiro confirmado',
  'Carga confirmada',
  'Remito cargado',
  'Documento cargado',
  'Viaje iniciado',
  'Incidente registrado',
  'Entrega confirmada',
  'Observación registrada',
  'Estado actualizado',
  'Programación modificada',
  'Solicitud actualizada',
]

const COLOR: Partial<Record<TipoEvento, string>> = {
  'Incidente registrado': 'bg-danger',
  'Entrega confirmada': 'bg-ok',
  'Encomienda entregada': 'bg-ok',
  'Novedad en ruta': 'bg-warn',
  'Carga confirmada': 'bg-ok',
  'Retiro confirmado': 'bg-cyan',
  'Remito cargado': 'bg-cyan',
  'Documento cargado': 'bg-cyan',
}

export default function Historial() {
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<TipoEvento | 'todos'>('todos')

  // `?viaje=` acota el historial a una sola operación (lo usa el recorrido guiado).
  const viajeFiltrado = params.get('viaje')
  const viaje = state.viajes.find((v) => v.id === viajeFiltrado)

  const eventos = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return [...state.eventos]
      .filter((e) => (viajeFiltrado ? e.viajeId === viajeFiltrado : true))
      .filter((e) => (filtro === 'todos' ? true : e.tipo === filtro))
      .filter((e) =>
        q ? [e.tipo, e.descripcion, e.responsable].join(' ').toLowerCase().includes(q) : true,
      )
      .sort((a, b) => +new Date(b.fecha) - +new Date(a.fecha))
  }, [state.eventos, busqueda, filtro, viajeFiltrado])

  /** Agrupado por día para que la línea temporal se lea de corrido. */
  const porDia = useMemo(() => {
    const mapa = new Map<string, typeof eventos>()
    for (const e of eventos) {
      const clave = fecha(e.fecha)
      const lista = mapa.get(clave)
      if (lista) lista.push(e)
      else mapa.set(clave, [e])
    }
    return [...mapa.entries()]
  }, [eventos])

  return (
    <div className="anim-in">
      <PageHeader
        titulo="Historial operativo"
        descripcion={
          viaje
            ? `Todo lo que ocurrió con el viaje ${viaje.codigo}, con fecha, hora y responsable.`
            : 'Línea temporal de todo lo que ocurrió en la operación, con fecha, hora y responsable.'
        }
      />

      {viaje && (
        <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-accent/25 bg-accent/8 px-4 py-2.5">
          <span className="text-[15px] text-ink">
            Mostrando solo el viaje <span className="font-mono text-accent">{viaje.codigo}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              const limpio = new URLSearchParams(params)
              limpio.delete('viaje')
              setParams(limpio, { replace: true })
            }}
            className="cursor-pointer text-[14.5px] text-accent underline-offset-2 hover:underline"
          >
            Ver todo el historial
          </button>
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3">
        <Buscador
          valor={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar por descripción o responsable…"
          className="lg:max-w-md"
        />
        <Select aria-label="Tipo de movimiento" value={filtro} onChange={(e) => setFiltro(e.target.value as TipoEvento | 'todos')} className="lg:max-w-md"><option value="todos">Todos los movimientos</option>{TIPOS.map((t) => <option key={t}>{t}</option>)}</Select>
      </div>

      {eventos.length === 0 ? (
        <Panel>
          <EmptyState
            titulo="No hay eventos con esos filtros"
            descripcion="Cambiá el tipo de evento o el texto buscado."
            icono={<Search className="h-5 w-5" />}
            accion={
              <Button
                onClick={() => {
                  setBusqueda('')
                  setFiltro('todos')
                }}
              >
                Limpiar filtros
              </Button>
            }
          />
        </Panel>
      ) : (
        <div className="space-y-6">
          {porDia.map(([dia, lista]) => (
            <Panel key={dia} className="overflow-hidden">
              <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                <h2 className="text-[14.5px] font-medium">{fechaLarga(lista[0].fecha)}</h2>
                <span className="text-[13px] text-ink-faint">
                  {lista.length} evento{lista.length === 1 ? '' : 's'}
                </span>
              </header>
              <ol className="px-5 py-4">
                {lista.map((e, i) => {
                  const contenido = (
                    <>
                      <div className="flex flex-col items-center">
                        <span
                          className={cx(
                            'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
                            COLOR[e.tipo] ?? 'bg-accent',
                          )}
                        />
                        {i < lista.length - 1 && <span className="w-px flex-1 bg-line" />}
                      </div>
                      <div className="pb-5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-[14px] font-medium">{e.tipo}</span>
                          <span className="text-[13px] text-ink-faint tabular-nums">
                            {hora(e.fecha)} · {relativo(e.fecha)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[14px] text-ink-soft">{e.descripcion}</p>
                        <p className="mt-0.5 text-[13px] text-ink-faint">
                          Responsable: {e.responsable}
                        </p>
                      </div>
                    </>
                  )
                  return (
                    <li key={e.id}>
                      {e.viajeId ? (
                        <Link
                          to={`/admin/viajes/${e.viajeId}`}
                          className="-mx-2 flex gap-3.5 rounded-lg px-2 transition-colors hover:bg-panel-2"
                        >
                          {contenido}
                        </Link>
                      ) : (
                        <div className="flex gap-3.5 px-0">{contenido}</div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </Panel>
          ))}
        </div>
      )}

      <p className="mt-5 flex items-center gap-2 text-[13px] text-ink-faint">
        <History className="h-3.5 w-3.5" />
        {state.eventos.length} movimientos registrados.
      </p>
    </div>
  )
}
