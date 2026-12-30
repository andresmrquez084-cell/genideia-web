import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { Wrench } from 'lucide-react'
import { TabsFlota } from '@/components/admin/TabsFlota'
import { useDemo } from '@/store/DemoStore'
import { estadoMantenimiento } from '@/lib/estados'
import { diasHasta, fecha, importe, numero } from '@/lib/format'
import { Dato, Panel, cx } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'
import {
  BadgeMantenimiento,
  Celda,
  Fila,
  PageHeader,
  Tabla,
} from '@/components/admin/comunes'

export default function Mantenimiento() {
  const { state } = useDemo()
  const [params] = useSearchParams()
  const [detalleId, setDetalleId] = useState<string | null>(params.get('v'))

  const filas = state.vehiculos
    .map((v) => ({ vehiculo: v, estado: estadoMantenimiento(v) }))
    .sort((a, b) => orden(a.estado) - orden(b.estado))

  const vencidos = filas.filter((f) => f.estado === 'Vencido').length
  const proximos = filas.filter((f) => f.estado === 'Próximo').length
  const enTaller = filas.filter((f) => f.estado === 'En mantenimiento').length
  const alDia = filas.filter((f) => f.estado === 'Al día').length

  const detalle = state.vehiculos.find((v) => v.id === detalleId) ?? null

  return (
    <div className="anim-in">
      <TabsFlota />
      <PageHeader
        titulo="Mantenimiento"
        descripcion={`${vencidos} con el service vencido, ${proximos} por vencer, ${enTaller} en el taller y ${alDia} al día. Avisa por kilómetros y por fecha.`}
      />

      <Panel className=" overflow-hidden">
        <Tabla
          cabeceras={[
            'Vehículo',
            'Kilometraje actual',
            'Próximo servicio',
            'Kilómetros restantes',
            'Fecha estimada',
            'Estado',
            'Observaciones',
          ]}
        >
          {filas.map(({ vehiculo: v, estado }) => {
            const restantes = v.proximoMantenimientoKm - v.km
            const dias = diasHasta(v.proximoMantenimientoFecha)
            return (
              <Fila key={v.id} onClick={() => setDetalleId(v.id)}>
                <Celda className="whitespace-nowrap">
                  <span className="font-mono text-[14px] font-medium">{v.matricula}</span>
                  <span className="ml-2 text-[13.5px] text-ink-faint">{v.tipo}</span>
                </Celda>
                <Celda className="tabular-nums">{numero(v.km)} km</Celda>
                <Celda className="tabular-nums">{numero(v.proximoMantenimientoKm)} km</Celda>
                <Celda
                  className={cx(
                    'tabular-nums',
                    restantes <= 0 ? 'text-danger' : restantes <= 3000 ? 'text-warn' : 'text-ink-soft',
                  )}
                >
                  <span className="mb-1 hidden h-2 w-32 overflow-hidden rounded-sm bg-line-soft lg:block"><span className={cx('block h-full', restantes <= 0 ? 'bg-danger' : restantes <= 3000 ? 'bg-warn' : 'bg-ok')} style={{ width: `${Math.min(100, Math.max(4, ((v.km - v.ultimoMantenimientoKm) / (v.proximoMantenimientoKm - v.ultimoMantenimientoKm)) * 100))}%` }} /></span>
                  {restantes > 0 ? `${numero(restantes)} km` : `${numero(Math.abs(restantes))} km excedidos`}
                </Celda>
                <Celda className="whitespace-nowrap tabular-nums">
                  {fecha(v.proximoMantenimientoFecha)}
                  <span className={cx('ml-2 text-[13px]', dias < 0 ? 'text-danger' : 'text-ink-faint')}>
                    {dias < 0 ? `${Math.abs(dias)} d de atraso` : `en ${dias} d`}
                  </span>
                </Celda>
                <Celda>
                  <BadgeMantenimiento estado={estado} />
                </Celda>
                <Celda className="max-w-xs text-[13.5px] text-ink-soft">
                  {v.observacionesMantenimiento}
                </Celda>
              </Fila>
            )
          })}
        </Tabla>
      </Panel>

      <Modal
        abierto={!!detalle}
        onClose={() => setDetalleId(null)}
        titulo={detalle ? `Mantenimiento, ${detalle.matricula}` : ''}
        descripcion={detalle ? `${detalle.marca} ${detalle.modelo} · ${detalle.tipo}` : undefined}
      >
        {detalle && (
          <div className="space-y-5">
            <BadgeMantenimiento estado={estadoMantenimiento(detalle)} />

            <dl className="grid gap-4 sm:grid-cols-2">
              <Dato etiqueta="Kilometraje actual">{numero(detalle.km)} km</Dato>
              <Dato etiqueta="Próximo servicio">{numero(detalle.proximoMantenimientoKm)} km</Dato>
              <Dato etiqueta="Último servicio">
                {fecha(detalle.ultimoMantenimiento)} · {numero(detalle.ultimoMantenimientoKm)} km
              </Dato>
              <Dato etiqueta="Fecha estimada">{fecha(detalle.proximoMantenimientoFecha)}</Dato>
              <Dato etiqueta="Observaciones" className="sm:col-span-2">
                {detalle.observacionesMantenimiento}
              </Dato>
            </dl>

            <section>
              <h4 className="mb-2.5 flex items-center gap-2 text-[14px] font-medium">
                <Wrench className="h-4 w-4 text-accent" />
                Historial de servicios
              </h4>
              <ul className="divide-y divide-line-soft/70 rounded-lg border border-line">
                {detalle.historialServicios.map((s) => (
                  <li key={s.id} className="flex flex-wrap justify-between gap-2 px-3.5 py-3">
                    <div>
                      <p className="text-[14px]">{s.detalle}</p>
                      <p className="mt-0.5 text-[13px] text-ink-faint">
                        {s.taller} · {numero(s.km)} km
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13.5px] text-ink-soft tabular-nums">{fecha(s.fecha)}</p>
                      <p className="mt-0.5 text-[13px] text-ink-faint tabular-nums">
                        {importe(s.costo, state.moneda)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </Modal>
    </div>
  )
}

function orden(estado: string) {
  return ['Vencido', 'En mantenimiento', 'Próximo', 'Al día'].indexOf(estado)
}
