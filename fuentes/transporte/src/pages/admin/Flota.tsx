import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileCheck2, Gauge, Search, Truck, Wrench } from 'lucide-react'
import { TabsFlota } from '@/components/admin/TabsFlota'
import { useDemo } from '@/store/DemoStore'
import { buscarConductor, viajesDeVehiculo } from '@/store/selectores'
import { ESTADOS_VEHICULO, estadoMantenimiento } from '@/lib/estados'
import { diasHasta, fecha, numero } from '@/lib/format'
import type { EstadoVehiculo } from '@/store/types'
import { Badge, Button, Dato, EmptyState, Panel, cx } from '@/components/ui/primitives'
import { Buscador, FiltroPildoras } from '@/components/ui/forms'
import { Modal } from '@/components/ui/Modal'
import {
  BadgeMantenimiento,
  BadgeVehiculo,
  BadgeViaje,
  PageHeader,
} from '@/components/admin/comunes'

export default function Flota() {
  const { state } = useDemo()
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<EstadoVehiculo | 'todos'>('todos')
  const [detalleId, setDetalleId] = useState<string | null>(null)

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return state.vehiculos
      .filter((v) => (filtro === 'todos' ? true : v.estado === filtro))
      .filter((v) =>
        q ? [v.matricula, v.tipo, v.marca, v.modelo].join(' ').toLowerCase().includes(q) : true,
      )
  }, [state.vehiculos, busqueda, filtro])

  const detalle = state.vehiculos.find((v) => v.id === detalleId) ?? null
  const viajesDetalle = detalle ? viajesDeVehiculo(state, detalle.id) : []

  return (
    <div className="anim-in">
      <TabsFlota />
      <PageHeader
        titulo="Flota"
        descripcion="Ficha de cada vehículo: disponibilidad, kilometraje, documentación y mantenimiento."
      />

      <div className="mb-4 flex flex-col gap-3">
        <Buscador
          valor={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar por matrícula, tipo o marca…"
          className="lg:max-w-md"
        />
        <FiltroPildoras opciones={ESTADOS_VEHICULO} valor={filtro} onChange={setFiltro} />
      </div>

      {filtrados.length === 0 ? (
        <Panel>
          <EmptyState
            titulo="No hay vehículos que coincidan"
            descripcion="Probá con otro texto o quitá el filtro de estado."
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtrados.map((v) => {
            const conductor = buscarConductor(state, v.conductorId)
            const mant = estadoMantenimiento(v)
            const kmRestantes = v.proximoMantenimientoKm - v.km
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setDetalleId(v.id)}
                className="panel cursor-pointer p-4 text-left transition-colors hover:border-accent/35 hover:bg-panel-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[15px] font-semibold tracking-wide">
                      {v.matricula}
                    </p>
                    <p className="mt-0.5 text-[14px] text-ink-soft">
                      {v.marca} {v.modelo} · {v.anio}
                    </p>
                  </div>
                  <BadgeVehiculo estado={v.estado} />
                </div>

                <p className="mt-3 flex items-center gap-2 text-[14px] text-ink-soft">
                  <Truck className="h-3.5 w-3.5 text-ink-faint" />
                  {v.tipo} · {v.capacidad}
                </p>

                <dl className="mt-3.5 grid grid-cols-2 gap-3 border-t border-line pt-3.5">
                  <Dato etiqueta="Kilometraje">{numero(v.km)} km</Dato>
                  <Dato etiqueta="Viajes realizados">{v.viajesRealizados}</Dato>
                  <Dato etiqueta="Conductor asignado">
                    {conductor?.nombre ?? <span className="text-ink-faint">Sin asignar</span>}
                  </Dato>
                  <Dato etiqueta="Próximo servicio">
                    <span className={cx(kmRestantes <= 0 && 'text-danger')}>
                      {kmRestantes > 0 ? `en ${numero(kmRestantes)} km` : 'vencido'}
                    </span>
                  </Dato>
                </dl>

                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <BadgeMantenimiento estado={mant} />
                  <span className="text-[13px] text-accent">Ver ficha</span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* --- Ficha completa --- */}
      <Modal
        abierto={!!detalle}
        onClose={() => setDetalleId(null)}
        titulo={detalle ? `Vehículo ${detalle.matricula}` : ''}
        descripcion={detalle ? `${detalle.marca} ${detalle.modelo} · ${detalle.anio}` : undefined}
        ancho="lg"
      >
        {detalle && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeVehiculo estado={detalle.estado} />
              <BadgeMantenimiento estado={estadoMantenimiento(detalle)} />
            </div>

            <dl className="grid gap-4 sm:grid-cols-3">
              <Dato etiqueta="Tipo de vehículo">{detalle.tipo}</Dato>
              <Dato etiqueta="Capacidad">{detalle.capacidad}</Dato>
              <Dato etiqueta="Kilometraje">{numero(detalle.km)} km</Dato>
              <Dato etiqueta="Conductor asignado">
                {buscarConductor(state, detalle.conductorId)?.nombre ?? (
                  <span className="text-ink-faint">Sin asignar</span>
                )}
              </Dato>
              <Dato etiqueta="Último mantenimiento">
                {fecha(detalle.ultimoMantenimiento)} · {numero(detalle.ultimoMantenimientoKm)} km
              </Dato>
              <Dato etiqueta="Próximo mantenimiento">
                {fecha(detalle.proximoMantenimientoFecha)} ·{' '}
                {numero(detalle.proximoMantenimientoKm)} km
              </Dato>
              <Dato etiqueta="Viajes realizados">{detalle.viajesRealizados}</Dato>
              <Dato etiqueta="Observaciones" className="sm:col-span-2">
                {detalle.observacionesMantenimiento}
              </Dato>
            </dl>

            <section>
              <h4 className="mb-2.5 flex items-center gap-2 text-[14px] font-medium">
                <FileCheck2 className="h-4 w-4 text-accent" />
                Documentación vigente
              </h4>
              <ul className="grid gap-2 sm:grid-cols-3">
                {detalle.documentacion.map((d) => {
                  const dias = diasHasta(d.vence)
                  return (
                    <li
                      key={d.nombre}
                      className="rounded-lg border border-line bg-fondo-alt px-3 py-2.5"
                    >
                      <p className="text-[14px]">{d.nombre}</p>
                      <p className="mt-1 text-[13px] text-ink-faint">Vence {fecha(d.vence)}</p>
                      <Badge
                        tono={dias < 0 ? 'danger' : dias < 30 ? 'warn' : 'ok'}
                        className="mt-2"
                      >
                        {dias < 0 ? 'Vencido' : `${dias} días`}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section>
              <h4 className="mb-2.5 flex items-center gap-2 text-[14px] font-medium">
                <Wrench className="h-4 w-4 text-accent" />
                Historial de servicios
              </h4>
              <ul className="divide-y divide-line-soft/70 rounded-lg border border-line">
                {detalle.historialServicios.map((s) => (
                  <li key={s.id} className="flex flex-wrap justify-between gap-2 px-3.5 py-2.5">
                    <div>
                      <p className="text-[14px]">{s.detalle}</p>
                      <p className="mt-0.5 text-[13px] text-ink-faint">
                        {s.taller} · {numero(s.km)} km
                      </p>
                    </div>
                    <p className="text-[13.5px] text-ink-soft tabular-nums">{fecha(s.fecha)}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h4 className="mb-2.5 flex items-center gap-2 text-[14px] font-medium">
                <Gauge className="h-4 w-4 text-accent" />
                Viajes de este vehículo
              </h4>
              {viajesDetalle.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line px-3.5 py-4 text-center text-[14px] text-ink-faint">
                  Todavía no tiene viajes asignados.
                </p>
              ) : (
                <ul className="divide-y divide-line-soft/70 rounded-lg border border-line">
                  {viajesDetalle.slice(0, 6).map((v) => (
                    <li key={v.id}>
                      <Link
                        to={`/admin/viajes/${v.id}`}
                        onClick={() => setDetalleId(null)}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 transition-colors hover:bg-panel-2"
                      >
                        <span className="font-mono text-[13.5px] text-accent">{v.codigo}</span>
                        <span className="min-w-0 flex-1 truncate text-[14px] text-ink-soft">
                          {v.cliente} · {fecha(v.fecha)}
                        </span>
                        <BadgeViaje estado={v.estado} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </Modal>
    </div>
  )
}
