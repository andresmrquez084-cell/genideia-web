import { ahora, ahoraIso } from '@/lib/reloj'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Truck,
} from 'lucide-react'
import { useDemo } from '@/store/DemoStore'
import {
  buscarVehiculo,
  historialConductor,
  proximosViajes,
  viajeActual,
} from '@/store/selectores'
import { fechaLarga, hora, relativo } from '@/lib/format'
import { progresoViaje } from '@/lib/estados'
import { Badge, EmptyState, Panel, Progreso, cx } from '@/components/ui/primitives'
import { Select } from '@/components/ui/forms'
import { BadgeViaje } from '@/components/admin/comunes'

export default function ConductorInicio() {
  const { state, setConductorActivo } = useDemo()
  const conductor = state.conductores.find((c) => c.id === state.conductorActivoId)

  if (!conductor) {
    return (
      <Panel>
        <EmptyState
          titulo="No hay conductor seleccionado"
          descripcion="Elegí un conductor más abajo."
        />
      </Panel>
    )
  }

  const actual = viajeActual(state, conductor.id)
  const proximos = proximosViajes(state, conductor.id)
  const completados = historialConductor(state, conductor.id)
  const vehiculo = buscarVehiculo(state, conductor.vehiculoId)
  const incidentesAbiertos = state.incidentes.filter(
    (i) => i.estado === 'Abierto' && state.viajes.some((v) => v.id === i.viajeId && v.conductorId === conductor.id),
  )
  const docsVencidas = conductor.documentacion.filter((d) => +new Date(d.vence) < ahora())

  const saludo = obtenerSaludo()

  return (
    <div className="anim-in space-y-5">
      <header>
        <p className="text-[14px] text-ink-soft">{saludo},</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight">
          {conductor.nombre.split(' ')[0]}
        </h1>
        <p className="mt-1 text-[14px] text-ink-soft">
          {fechaLarga(ahoraIso())}
          {vehiculo && (
            <>
              {' · '}
              <span className="font-mono">{vehiculo.matricula}</span>
            </>
          )}
        </p>
      </header>

      {/* Alertas */}
      {(incidentesAbiertos.length > 0 || docsVencidas.length > 0) && (
        <div className="space-y-2">
          {incidentesAbiertos.map((i) => {
            const viaje = state.viajes.find((v) => v.id === i.viajeId)
            return (
              <Link
                key={i.id}
                to={viaje ? `/conductor/viaje/${viaje.id}` : '/conductor'}
                className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/8 px-3.5 py-3 text-[14px] text-danger"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <span className="font-medium">Incidente abierto, {i.tipo}</span>
                  <span className="mt-0.5 block text-[13.5px] opacity-90">
                    {viaje?.codigo} · {relativo(i.fecha)}
                  </span>
                </span>
              </Link>
            )
          })}
          {docsVencidas.map((d) => (
            <div
              key={d.nombre}
              className="flex items-start gap-2.5 rounded-xl border border-warn/30 bg-warn/8 px-3.5 py-3 text-[14px] text-warn"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <span className="font-medium">{d.nombre} vencida</span>
                <span className="mt-0.5 block text-[13.5px] opacity-90">
                  Comunicate con la oficina para renovarla.
                </span>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Viaje actual */}
      <section>
        <h2 className="mb-2.5 text-[13px] font-medium text-ink-faint">
          Viaje actual
        </h2>
        {actual ? (
          <Link
            to={`/conductor/viaje/${actual.id}`}
            className="panel block p-4 transition-colors hover:border-accent/40"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[14px] text-accent">{actual.codigo}</p>
                <p className="mt-0.5 text-[15px] font-semibold">{actual.cliente}</p>
              </div>
              <BadgeViaje estado={actual.estado} />
            </div>

            <div className="mt-3 space-y-1.5 text-[14px] text-ink-soft">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
                <span>
                  {actual.origen}
                  <br />
                  <span className="text-ink-faint">→ {actual.destino}</span>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <CalendarClock className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                Retiro {hora(actual.fecha)} · entrega estimada {actual.horaEntregaEstimada}
              </p>
            </div>

            <div className="mt-3.5">
              <Progreso
                valor={progresoViaje(actual.estado)}
                tono={actual.estado === 'Con incidente' ? 'danger' : 'accent'}
              />
            </div>

            <p className="mt-3.5 inline-flex items-center gap-1.5 text-[14px] font-medium text-accent">
              Abrir viaje
              <ArrowRight className="h-3.5 w-3.5" />
            </p>
          </Link>
        ) : (
          <Panel>
            <EmptyState
              titulo="No tenés un viaje en curso"
              descripcion="Cuando la oficina te asigne un viaje, aparece acá con las acciones del momento."
              icono={<Truck className="h-5 w-5" />}
            />
          </Panel>
        )}
      </section>

      {/* Próximos viajes */}
      <section>
        <h2 className="mb-2.5 text-[13px] font-medium text-ink-faint">
          Próximos viajes
        </h2>
        {proximos.length === 0 ? (
          <Panel className="px-4 py-5 text-center text-[14px] text-ink-faint">
            No hay viajes próximos asignados.
          </Panel>
        ) : (
          <ul className="space-y-2.5">
            {proximos.map((v) => (
              <li key={v.id}>
                <Link
                  to={`/conductor/viaje/${v.id}`}
                  className="panel flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:border-accent/35"
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-[13.5px] text-accent">{v.codigo}</span>
                    <span className="mt-0.5 block truncate text-[14.5px]">{v.cliente}</span>
                    <span className="mt-0.5 block text-[13px] text-ink-faint">
                      {fechaLarga(v.fecha)} · {hora(v.fecha)}
                    </span>
                  </span>
                  <BadgeViaje estado={v.estado} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Completados */}
      {completados.length > 0 && (
        <section>
          <h2 className="mb-2.5 text-[13px] font-medium text-ink-faint">
            Cerrados recientemente
          </h2>
          <ul className="space-y-2.5">
            {completados.slice(0, 3).map((v) => (
              <li key={v.id}>
                <Link
                  to={`/conductor/viaje/${v.id}`}
                  className={cx(
                    'panel flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:border-accent/25',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2
                      className={cx(
                        'h-4 w-4',
                        v.estado === 'Entregado' ? 'text-ok' : 'text-ink-faint',
                      )}
                    />
                    <span>
                      <span className="block font-mono text-[13.5px] text-ink-soft">{v.codigo}</span>
                      <span className="text-[14px]">{v.cliente}</span>
                    </span>
                  </span>
                  <Badge tono={v.estado === 'Entregado' ? 'ok' : 'neutro'}>{v.estado}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Cambio de conductor (solo para recorrer la demo) */}
      <section className="border-t border-line pt-4">
        <label htmlFor="cambiar-conductor" className="text-[13px] text-ink-faint">
          Ver el teléfono de otro conductor
        </label>
        <Select
          id="cambiar-conductor"
          value={conductor.id}
          onChange={(e) => setConductorActivo(e.target.value)}
          className="mt-1.5"
        >
          {state.conductores.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </Select>
      </section>
    </div>
  )
}

function obtenerSaludo() {
  const h = new Date(ahora()).getHours()
  if (h < 12) return 'Buen día'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
