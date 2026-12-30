import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileCheck2, IdCard, Phone, Smartphone, Truck } from 'lucide-react'
import { TabsFlota } from '@/components/admin/TabsFlota'
import { useDemo } from '@/store/DemoStore'
import { buscarVehiculo, historialConductor, viajeActual } from '@/store/selectores'
import { diasHasta, fecha } from '@/lib/format'
import { Badge, Button, ChipSimulado, Dato, Panel } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'
import {
  BadgeConductor,
  BadgeViaje,
  Celda,
  Fila,
  PageHeader,
  Tabla,
} from '@/components/admin/comunes'

export default function Conductores() {
  const { state, setConductorActivo } = useDemo()
  const [detalleId, setDetalleId] = useState<string | null>(null)

  const detalle = state.conductores.find((c) => c.id === detalleId) ?? null
  const actualDetalle = detalle ? viajeActual(state, detalle.id) : undefined
  const historial = detalle ? historialConductor(state, detalle.id) : []

  return (
    <div className="anim-in">
      <TabsFlota />
      <PageHeader
        titulo="Conductores"
        descripcion="Asignaciones, documentación e historial. Todas las identidades y los datos son ficticios."
        acciones={<ChipSimulado texto="Datos ficticios" />}
      />

      <Panel className="overflow-hidden">
        <Tabla
          cabeceras={[
            'Nombre',
            'Cédula',
            'Teléfono',
            'Estado',
            'Vehículo asignado',
            'Viaje actual',
            'Próxima tarea',
            'Documentación',
          ]}
          anchoMinimo={960}
        >
          {state.conductores.map((c) => {
            const vehiculo = buscarVehiculo(state, c.vehiculoId)
            const actual = viajeActual(state, c.id)
            const vencidos = c.documentacion.filter((d) => diasHasta(d.vence) < 0).length
            const porVencer = c.documentacion.filter(
              (d) => diasHasta(d.vence) >= 0 && diasHasta(d.vence) < 30,
            ).length
            return (
              <Fila key={c.id} onClick={() => setDetalleId(c.id)}>
                <Celda className="font-medium whitespace-nowrap">{c.nombre}</Celda>
                <Celda className="font-mono text-[13.5px] whitespace-nowrap text-ink-soft">
                  {c.cedula}
                </Celda>
                <Celda className="whitespace-nowrap text-ink-soft">{c.telefono}</Celda>
                <Celda>
                  <BadgeConductor estado={c.estado} />
                </Celda>
                <Celda className="whitespace-nowrap">
                  {vehiculo ? (
                    <span className="font-mono text-[13.5px]">{vehiculo.matricula}</span>
                  ) : (
                    <span className="text-ink-faint">Sin asignar</span>
                  )}
                </Celda>
                <Celda className="whitespace-nowrap">
                  {actual ? (
                    <span className="font-mono text-[13.5px] text-accent">{actual.codigo}</span>
                  ) : (
                    <span className="text-ink-faint">Sin viaje activo</span>
                  )}
                </Celda>
                <Celda className="text-ink-soft">{c.proximaTarea}</Celda>
                <Celda>
                  {vencidos > 0 ? (
                    <Badge tono="danger">{vencidos} vencida</Badge>
                  ) : porVencer > 0 ? (
                    <Badge tono="warn">{porVencer} por vencer</Badge>
                  ) : (
                    <Badge tono="ok">Al día</Badge>
                  )}
                </Celda>
              </Fila>
            )
          })}
        </Tabla>
      </Panel>

      <Modal
        abierto={!!detalle}
        onClose={() => setDetalleId(null)}
        titulo={detalle?.nombre ?? ''}
        descripcion={detalle ? `Ingreso: ${fecha(detalle.ingreso)}` : undefined}
        pie={
          detalle && (
            <Button
              variante="primario"
              onClick={() => {
                setConductorActivo(detalle.id)
                setDetalleId(null)
              }}
            >
              <Smartphone className="h-4 w-4" />
              Usar este conductor en el perfil móvil
            </Button>
          )
        }
      >
        {detalle && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeConductor estado={detalle.estado} />
              <ChipSimulado texto="Identidad ficticia" />
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <Dato etiqueta="Cédula">
                <span className="inline-flex items-center gap-1.5">
                  <IdCard className="h-3.5 w-3.5 text-ink-faint" />
                  {detalle.cedula}
                </span>
              </Dato>
              <Dato etiqueta="Teléfono">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-ink-faint" />
                  {detalle.telefono}
                </span>
              </Dato>
              <Dato etiqueta="Vehículo asignado">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-ink-faint" />
                  {buscarVehiculo(state, detalle.vehiculoId)?.matricula ?? 'Sin asignar'}
                </span>
              </Dato>
              <Dato etiqueta="Próxima tarea">{detalle.proximaTarea}</Dato>
            </dl>

            <section>
              <h4 className="mb-2.5 text-[14px] font-medium">Viaje actual</h4>
              {actualDetalle ? (
                <Link
                  to={`/admin/viajes/${actualDetalle.id}`}
                  onClick={() => setDetalleId(null)}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-fondo-alt px-3.5 py-3 transition-colors hover:border-accent/35"
                >
                  <span>
                    <span className="font-mono text-[14px] text-accent">{actualDetalle.codigo}</span>
                    <span className="ml-2 text-[14px] text-ink-soft">{actualDetalle.cliente}</span>
                  </span>
                  <BadgeViaje estado={actualDetalle.estado} />
                </Link>
              ) : (
                <p className="rounded-lg border border-dashed border-line px-3.5 py-4 text-center text-[14px] text-ink-faint">
                  No tiene un viaje en curso.
                </p>
              )}
            </section>

            <section>
              <h4 className="mb-2.5 flex items-center gap-2 text-[14px] font-medium">
                <FileCheck2 className="h-4 w-4 text-accent" />
                Documentación
              </h4>
              <ul className="grid gap-2 sm:grid-cols-2">
                {detalle.documentacion.map((d) => {
                  const dias = diasHasta(d.vence)
                  return (
                    <li key={d.nombre} className="rounded-lg border border-line bg-fondo-alt px-3.5 py-2.5">
                      <p className="text-[14px]">{d.nombre}</p>
                      <p className="mt-1 text-[13px] text-ink-faint">Vence {fecha(d.vence)}</p>
                      <Badge tono={dias < 0 ? 'danger' : dias < 30 ? 'warn' : 'ok'} className="mt-2">
                        {dias < 0 ? 'Vencida' : `${dias} días`}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section>
              <h4 className="mb-2.5 text-[14px] font-medium">Historial de viajes</h4>
              {historial.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line px-3.5 py-4 text-center text-[14px] text-ink-faint">
                  Todavía no completó viajes.
                </p>
              ) : (
                <ul className="divide-y divide-line-soft/70 rounded-lg border border-line">
                  {historial.map((v) => (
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
