import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Route as RouteIcon, Search } from 'lucide-react'
import { useDemo } from '@/store/DemoStore'
import type { Solicitud } from '@/store/types'
import { fechaHora, numero } from '@/lib/format'
import { Button, ChipSimulado, Dato, EmptyState, Panel, PanelHeader } from '@/components/ui/primitives'
import { useToast } from '@/components/ui/Toast'
import { BadgePrioridad, BadgeSolicitud, PageHeader } from '@/components/admin/comunes'
import { SecuenciaSolicitud } from '@/components/admin/SecuenciaSolicitud'

/**
 * Ficha completa de una solicitud, con dirección propia.
 *
 * El parámetro acepta tanto el identificador interno (`sol-5`) como el número
 * visible (`SOL-0235`), para que los enlaces del recorrido guiado se puedan
 * escribir con el código que ve el prospecto.
 */
function buscarPorParametro(solicitudes: Solicitud[], parametro: string | undefined) {
  if (!parametro) return undefined
  const clave = parametro.trim().toLowerCase()
  return (
    solicitudes.find((s) => s.id.toLowerCase() === clave) ??
    solicitudes.find((s) => s.numero.toLowerCase() === clave)
  )
}

export default function SolicitudDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, cambiarEstadoSolicitud, convertirEnViaje } = useDemo()
  const { avisar } = useToast()

  const solicitud = buscarPorParametro(state.solicitudes, id)
  const viaje = solicitud ? state.viajes.find((v) => v.id === solicitud.viajeId) : undefined

  if (!solicitud) {
    return (
      <div className="anim-in">
        <Panel>
          <EmptyState
            titulo="No encontramos esa solicitud"
            descripcion="Volvé a la lista y elegila de nuevo."
            icono={<ClipboardList className="h-5 w-5" />}
            accion={<Button onClick={() => navigate('/admin/solicitudes')}>Volver a solicitudes</Button>}
          />
        </Panel>
      </div>
    )
  }

  const siguienteEstado =
    solicitud.estado === 'Nueva'
      ? 'En evaluación'
      : solicitud.estado === 'En evaluación'
        ? 'Aprobada'
        : null

  function convertir() {
    if (!solicitud) return
    const nuevo = convertirEnViaje(solicitud.id)
    if (!nuevo) {
      avisar({
        tipo: 'error',
        titulo: 'No se pudo convertir',
        detalle: 'La solicitud ya tiene un viaje asociado.',
      })
      return
    }
    avisar({
      tipo: 'ok',
      titulo: `Viaje ${nuevo.codigo} creado`,
      detalle: `Generado desde ${solicitud.numero}. Asigná vehículo y conductor para continuar.`,
    })
    navigate(`/admin/viajes/${nuevo.id}`)
  }

  return (
    <div className="anim-in">
      <Link
        to="/admin/solicitudes"
        className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-ink-soft transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Solicitudes
      </Link>

      <PageHeader
        titulo={`Solicitud ${solicitud.numero}`}
        descripcion={`${solicitud.cliente} · ${solicitud.origen} a ${solicitud.destino}`}
        acciones={
          <>
            {siguienteEstado && (
              <Button
                onClick={() => {
                  cambiarEstadoSolicitud(solicitud.id, siguienteEstado)
                  avisar({ tipo: 'ok', titulo: `Solicitud ${siguienteEstado.toLowerCase()}` })
                }}
              >
                {solicitud.estado === 'Nueva' ? 'Pasar a evaluación' : 'Aprobar'}
              </Button>
            )}
            {solicitud.estado === 'Aprobada' && (
              <Button variante="primario" data-paso="convertir" onClick={convertir}>
                <RouteIcon className="h-4 w-4" />
                Convertir en viaje
              </Button>
            )}
            {viaje && (
              <Button
                variante="primario"
                onClick={() => navigate(`/admin/viajes/${viaje.id}`)}
              >
                <RouteIcon className="h-4 w-4" />
                Abrir viaje {viaje.codigo}
              </Button>
            )}
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <BadgeSolicitud estado={solicitud.estado} />
        <BadgePrioridad prioridad={solicitud.prioridad} />
        {viaje && (
          <Link
            to={`/admin/viajes/${viaje.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/8 px-2.5 py-0.5 font-mono text-[13px] text-accent transition-colors hover:bg-accent/15"
          >
            <RouteIcon className="h-3 w-3" />
            {viaje.codigo}
          </Link>
        )}
        {viaje && (
          <Link
            to="/seguimiento"
            state={{ codigo: viaje.codigo }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-[13px] text-ink-soft transition-colors hover:border-accent/35 hover:text-accent"
          >
            <Search className="h-3 w-3" />
            Ver lo que consulta el cliente
          </Link>
        )}
        <ChipSimulado texto="Datos ficticios" />
      </div>

      <div className="mb-5">
        <SecuenciaSolicitud solicitud={solicitud} viaje={viaje} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <PanelHeader
            titulo="Datos de la solicitud"
            descripcion={`Ingresada el ${fechaHora(solicitud.creadaEn)}`}
            icono={<ClipboardList className="h-4.5 w-4.5" />}
          />
          <dl className="grid gap-5 px-5 py-4 sm:grid-cols-2">
            <Dato etiqueta="Cliente">{solicitud.cliente}</Dato>
            <Dato etiqueta="Responsable interno">{solicitud.responsable}</Dato>
            <Dato etiqueta="Origen">{solicitud.origen}</Dato>
            <Dato etiqueta="Destino">{solicitud.destino}</Dato>
            <Dato etiqueta="Tipo de carga">{solicitud.tipoCarga}</Dato>
            <Dato etiqueta="Peso estimado">
              {solicitud.pesoKg ? (
                `${numero(solicitud.pesoKg)} kg`
              ) : (
                <span className="text-ink-faint">A confirmar con el cliente.</span>
              )}
            </Dato>
            <Dato etiqueta="Fecha solicitada">{fechaHora(solicitud.fechaSolicitada)}</Dato>
            <Dato etiqueta="Estado">{solicitud.estado}</Dato>
            <Dato etiqueta="Observaciones" className="sm:col-span-2">
              {solicitud.observaciones || (
                <span className="text-ink-faint">Sin observaciones.</span>
              )}
            </Dato>
          </dl>
        </Panel>

        <Panel>
          <PanelHeader
            titulo="Viaje generado"
            descripcion="Lo que la solicitud produjo en la operación."
            icono={<RouteIcon className="h-4.5 w-4.5" />}
          />
          <div className="px-5 py-4">
            {viaje ? (
              <>
                <p className="font-mono text-[15px] text-accent">{viaje.codigo}</p>
                <dl className="mt-4 space-y-4">
                  <Dato etiqueta="Estado del viaje">{viaje.estado}</Dato>
                  <Dato etiqueta="Vehículo">
                    {state.vehiculos.find((v) => v.id === viaje.vehiculoId)?.matricula ?? (
                      <span className="text-ink-faint">Sin asignar</span>
                    )}
                  </Dato>
                  <Dato etiqueta="Conductor">
                    {state.conductores.find((c) => c.id === viaje.conductorId)?.nombre ?? (
                      <span className="text-ink-faint">Sin asignar</span>
                    )}
                  </Dato>
                  <Dato etiqueta="Entrega estimada">{viaje.horaEntregaEstimada}</Dato>
                </dl>
                <Button
                  variante="primario"
                  className="mt-5 w-full"
                  onClick={() => navigate(`/admin/viajes/${viaje.id}`)}
                >
                  <RouteIcon className="h-4 w-4" />
                  Abrir viaje {viaje.codigo}
                </Button>
              </>
            ) : solicitud.estado === 'Cancelada' ? (
              <p className="text-[14px] text-ink-soft">
                La solicitud fue cancelada, así que no generó ningún viaje.
              </p>
            ) : (
              <p className="text-[14px] text-ink-soft">
                Todavía no generó un viaje. Al aprobarla y convertirla se crea un código nuevo y se
                mantiene la relación con esta solicitud.
              </p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  )
}
