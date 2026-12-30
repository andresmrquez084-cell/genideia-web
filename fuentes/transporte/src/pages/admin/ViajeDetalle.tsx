import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  History,
  MapPin,
  MessageCircle,
  Search,
  Smartphone,
  Truck,
  User,
  Waypoints,
} from 'lucide-react'
import { previewDocumento } from '@/data/preview'
import { AvisoAltura } from '@/components/AvisoAltura'
import { Restricciones, TONO_RUTA } from '@/pages/admin/Rutas'
import { metros, noPasa, rutaDeViaje } from '@/lib/geo'
import { useDemo } from '@/store/DemoStore'
import {
  buscarConductor,
  buscarVehiculo,
  documentosDeViaje,
  eventosDeViaje,
  incidentesDeViaje,
} from '@/store/selectores'
import { ESTADOS_VIAJE, FLUJO_VIAJE, progresoViaje } from '@/lib/estados'
import { datetimeLocalAIso, fechaHora, isoADatetimeLocal, numero } from '@/lib/format'
import type { EstadoViaje, TipoIncidente } from '@/store/types'
import { Badge, Button, Dato, EmptyState, Panel, PanelHeader, Progreso, cx } from '@/components/ui/primitives'
import { Campo, Input, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { BadgePrioridad, BadgeViaje, PageHeader } from '@/components/admin/comunes'
import { DocumentoTarjeta, VisorDocumento } from '@/components/DocumentoVista'

const TIPOS_INCIDENTE: TipoIncidente[] = [
  'Demora',
  'Problema mecánico',
  'Diferencia de carga',
  'Cliente ausente',
  'Documento faltante',
  'Otro',
]

export default function ViajeDetalle() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { avisar } = useToast()
  const {
    state,
    asignarRecursos,
    actualizarViaje,
    cambiarEstadoViaje,
    agregarObservacion,
    registrarIncidente,
    cerrarIncidente,
    escenario,
  } = useDemo()
  const [params] = useSearchParams()
  const previa = (useLocation() as { state?: { vehiculo?: string; conductor?: string } }).state

  const viaje = state.viajes.find((v) => v.id === id)

  const [asignarAbierto, setAsignarAbierto] = useState(params.get('asignar') === '1')
  const [reprogramarAbierto, setReprogramarAbierto] = useState(false)
  const [observacionAbierta, setObservacionAbierta] = useState(false)
  const [incidenteAbierto, setIncidenteAbierto] = useState(false)
  const [docVisor, setDocVisor] = useState<string | null>(null)

  const [vehiculoSel, setVehiculoSel] = useState(previa?.vehiculo ?? viaje?.vehiculoId ?? '')
  const [conductorSel, setConductorSel] = useState(previa?.conductor ?? viaje?.conductorId ?? '')
  const [nuevaFecha, setNuevaFecha] = useState('')
  const [nuevaHora, setNuevaHora] = useState('')
  const [textoObs, setTextoObs] = useState('')
  const [tipoInc, setTipoInc] = useState<TipoIncidente>('Demora')
  const [comentarioInc, setComentarioInc] = useState('')

  if (!viaje) {
    return (
      <div className="anim-in">
        <Panel>
          <EmptyState
            titulo="No encontramos ese viaje"
            descripcion="Puede que se haya reiniciado el ejemplo."
            icono={<Search className="h-5 w-5" />}
            accion={
              <Button variante="primario" onClick={() => navigate('/admin/viajes')}>
                Volver a viajes
              </Button>
            }
          />
        </Panel>
      </div>
    )
  }

  const ruta = rutaDeViaje(state, viaje)
  const camionSel = buscarVehiculo(state, vehiculoSel || null)
  const vehiculo = buscarVehiculo(state, viaje.vehiculoId)
  const conductor = buscarConductor(state, viaje.conductorId)
  const documentos = documentosDeViaje(state, viaje.id)
  const eventos = eventosDeViaje(state, viaje.id)
  const incidentes = incidentesDeViaje(state, viaje.id)
  const solicitud = state.solicitudes.find((s) => s.id === viaje.solicitudId)
  const docSeleccionado = state.documentos.find((d) => d.id === docVisor) ?? null

  const indiceActual = FLUJO_VIAJE.indexOf(viaje.estado)

  function abrirAsignacion() {
    setVehiculoSel(viaje!.vehiculoId ?? '')
    setConductorSel(viaje!.conductorId ?? '')
    setAsignarAbierto(true)
  }

  function abrirReprogramacion() {
    setNuevaFecha(isoADatetimeLocal(viaje!.fecha))
    setNuevaHora(viaje!.horaEntregaEstimada)
    setReprogramarAbierto(true)
  }

  function guardarAsignacion() {
    asignarRecursos(viaje!.id, vehiculoSel || null, conductorSel || null)
    setAsignarAbierto(false)
    avisar({ tipo: 'ok', titulo: 'Asignación actualizada', detalle: 'Se registró en el historial del viaje.' })
  }

  function guardarReprogramacion() {
    actualizarViaje(viaje!.id, {
      fecha: datetimeLocalAIso(nuevaFecha),
      horaEntregaEstimada: nuevaHora,
    })
    setReprogramarAbierto(false)
    avisar({ tipo: 'ok', titulo: 'Programación modificada' })
  }

  function guardarObservacion() {
    if (!textoObs.trim()) return
    agregarObservacion(viaje!.id, textoObs.trim(), escenario.responsables[0])
    setTextoObs('')
    setObservacionAbierta(false)
    avisar({ tipo: 'ok', titulo: 'Observación registrada' })
  }

  function guardarIncidente() {
    if (!comentarioInc.trim()) return
    registrarIncidente({
      viajeId: viaje!.id,
      tipo: tipoInc,
      comentario: comentarioInc.trim(),
      reportadoPor: escenario.responsables[0],
      preview: previewDocumento(tipoInc, `${viaje!.codigo}, reporte`, 'incidente'),
      simulado: true,
    })
    setComentarioInc('')
    setIncidenteAbierto(false)
    avisar({
      tipo: 'error',
      titulo: 'Incidente registrado',
      detalle: 'El viaje pasó a "Con incidente" y aparece en las alertas del resumen.',
    })
  }

  return (
    <div className="anim-in">
      <Link
        to="/admin/viajes"
        className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-ink-soft transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Viajes
      </Link>

      <PageHeader
        titulo={`Viaje ${viaje.codigo}`}
        descripcion={`${viaje.cliente} · ${viaje.origen} a ${viaje.destino}`}
        acciones={
          <>
              <Button onClick={abrirAsignacion}>
                <Truck className="h-4 w-4" />
                Asignar camión
              </Button>
              <Button onClick={abrirReprogramacion}>
                <CalendarClock className="h-4 w-4" />
                Cambiar fecha
              </Button>
              <Button variante="peligro" onClick={() => setIncidenteAbierto(true)}>
                <AlertTriangle className="h-4 w-4" />
                Informar incidente
              </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <BadgeViaje estado={viaje.estado} />
        <BadgePrioridad prioridad={viaje.prioridad} />
        {solicitud && (
          <Link
            to={`/admin/solicitudes/${solicitud.numero}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-[13px] text-ink-soft transition-colors hover:border-accent/35 hover:text-accent"
          >
            <ClipboardList className="h-3 w-3" />
            Generado desde {solicitud.numero}
          </Link>
        )}
        {viaje.conductorId && (
          <Link
            to={`/conductor/viaje/${viaje.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-[13px] text-ink-soft transition-colors hover:border-accent/35 hover:text-accent"
          >
            <Smartphone className="h-3 w-3" />
            Ver cómo lo recibe el conductor
          </Link>
        )}
        <Link
          to="/seguimiento"
          state={{ codigo: viaje.codigo }}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-[13px] text-ink-soft transition-colors hover:border-accent/35 hover:text-accent"
        >
          <Search className="h-3 w-3" />
          Ver lo que consulta el cliente
        </Link>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Columna principal */}
        <div className="space-y-5 xl:col-span-2">
          {/* Datos */}
          <Panel>
            <PanelHeader titulo="Datos del viaje" icono={<MapPin className="h-4.5 w-4.5" />} />
            <dl className="grid gap-4 px-5 py-4 sm:grid-cols-3">
              <Dato etiqueta="Cliente">{viaje.cliente}</Dato>
              <Dato etiqueta="Contacto del cliente">{viaje.contactoCliente}</Dato>
              <Dato etiqueta="Tipo de carga">{viaje.tipoCarga}</Dato>
              <Dato etiqueta="Origen">{viaje.origen}</Dato>
              <Dato etiqueta="Destino">{viaje.destino}</Dato>
              <Dato etiqueta="Retiro programado">{fechaHora(viaje.fecha)}</Dato>
              <Dato etiqueta="Entrega estimada">{viaje.horaEntregaEstimada}</Dato>
              <Dato etiqueta="Peso">
                {viaje.pesoKg ? `${numero(viaje.pesoKg)} kg` : <span className="text-ink-faint">Sin dato</span>}
              </Dato>
              <Dato etiqueta="Bultos / pallets">
                {viaje.bultos ?? <span className="text-ink-faint">A confirmar en carga</span>}
              </Dato>
              <Dato etiqueta="Vehículo">
                {vehiculo ? (
                  <Link to="/admin/flota" className="text-accent hover:underline">
                    {vehiculo.matricula}, {vehiculo.tipo}
                  </Link>
                ) : (
                  <span className="text-ink-faint">Sin asignar</span>
                )}
              </Dato>
              <Dato etiqueta="Conductor">
                {conductor ? (
                  <Link to="/admin/conductores" className="text-accent hover:underline">
                    {conductor.nombre}
                  </Link>
                ) : (
                  <span className="text-ink-faint">Sin asignar</span>
                )}
              </Dato>
              <Dato etiqueta="Contacto operativo">
                {viaje.contactoOperativo.nombre} · {viaje.contactoOperativo.telefono}
              </Dato>
              <Dato etiqueta="Indicaciones" className="sm:col-span-3">
                {viaje.indicaciones || <span className="text-ink-faint">Sin indicaciones.</span>}
              </Dato>
            </dl>
          </Panel>

          {ruta && (
            <Panel>
              <PanelHeader titulo={`Ruta: ${ruta.puntas.join(' a ')}`} descripcion={`${ruta.por}. ${ruta.km} km, unas ${ruta.horas}.`} icono={<Waypoints className="h-4.5 w-4.5" />} accion={<Badge tono={TONO_RUTA[ruta.estado]}>{ruta.estado}</Badge>} />
              <div className="px-5 pb-4">
                <Restricciones r={ruta} />
                {noPasa(ruta, vehiculo) && <div className="mt-3"><AvisoAltura ruta={ruta} camion={vehiculo!} /></div>}
                <Link to={`/admin/rutas?ruta=${ruta.id}`} className="mt-3 inline-flex min-h-10 items-center text-[15px] font-semibold underline underline-offset-4">Ver la ficha de la ruta</Link>
              </div>
            </Panel>
          )}

          {/* Línea temporal de estados */}
          <Panel>
            <PanelHeader
              titulo="Línea temporal de estados"
              descripcion="Avance del viaje dentro del flujo operativo."
              icono={<CheckCircle2 className="h-4.5 w-4.5" />}
              accion={
                <div className="flex items-center gap-2">
                  <label htmlFor="estado-viaje" className="text-[13.5px] text-ink-soft">
                    Estado
                  </label>
                  <Select
                    id="estado-viaje"
                    value={viaje.estado}
                    onChange={(e) => {
                      cambiarEstadoViaje(viaje.id, e.target.value as EstadoViaje, {
                        responsable: escenario.responsables[0],
                      })
                      avisar({ tipo: 'ok', titulo: `Estado actualizado a "${e.target.value}"` })
                    }}
                    className="h-9 w-52 py-1"
                  >
                    {ESTADOS_VIAJE.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </Select>
                </div>
              }
            />
            <div className="px-5 py-5">
              <Progreso
                valor={progresoViaje(viaje.estado)}
                tono={
                  viaje.estado === 'Entregado' ? 'ok' : viaje.estado === 'Con incidente' ? 'danger' : 'accent'
                }
              />
              <ol className="mt-5 space-y-0">
                {FLUJO_VIAJE.map((paso, i) => {
                  const completado = indiceActual >= 0 && i <= indiceActual
                  const actual = indiceActual === i
                  const evento = [...eventos]
                    .reverse()
                    .find((e) => e.descripcion.includes(paso) || (paso === 'Entregado' && e.tipo === 'Entrega confirmada'))
                  return (
                    <li key={paso} className="flex gap-3.5">
                      <div className="flex flex-col items-center">
                        <span
                          className={cx(
                            'mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                            completado
                              ? 'border-accent bg-accent'
                              : 'border-line-soft bg-panel',
                            actual && 'ring-4 ring-accent/20',
                          )}
                        />
                        {i < FLUJO_VIAJE.length - 1 && (
                          <span
                            className={cx(
                              'w-px flex-1',
                              completado && i < indiceActual ? 'bg-accent/50' : 'bg-line',
                            )}
                          />
                        )}
                      </div>
                      <div className={cx('pb-5', i === FLUJO_VIAJE.length - 1 && 'pb-0')}>
                        <p
                          className={cx(
                            'text-[14.5px]',
                            completado ? 'font-medium text-ink' : 'text-ink-faint',
                          )}
                        >
                          {paso}
                        </p>
                        {evento && completado && (
                          <p className="mt-0.5 text-[13px] text-ink-faint">
                            {fechaHora(evento.fecha)} · {evento.responsable}
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
              {(viaje.estado === 'Con incidente' || viaje.estado === 'Cancelado') && (
                <p
                  className={cx(
                    'mt-1 rounded-lg border px-3.5 py-2.5 text-[14px]',
                    viaje.estado === 'Con incidente'
                      ? 'border-danger/30 bg-danger/8 text-danger'
                      : 'border-line bg-fondo-alt text-ink-soft',
                  )}
                >
                  {viaje.estado === 'Con incidente'
                    ? 'El viaje está detenido por un incidente. Al resolverlo, se retoma el flujo desde el estado que corresponda.'
                    : 'El viaje fue cancelado. Queda registrado en el historial operativo.'}
                </p>
              )}
            </div>
          </Panel>

          {/* Documentos */}
          <Panel>
            <PanelHeader
              titulo="Documentación del viaje"
              descripcion={`${documentos.length} documento${documentos.length === 1 ? '' : 's'} asociado${documentos.length === 1 ? '' : 's'}.`}
              icono={<FileCheck2 className="h-4.5 w-4.5" />}
              accion={
                <Link
                  to="/admin/documentos"
                  className="text-[14px] text-accent hover:underline"
                >
                  Ver todos
                </Link>
              }
            />
            {documentos.length === 0 ? (
              <EmptyState
                titulo="Todavía no hay documentos"
                descripcion="Los remitos, fotos de carga y comprobantes se adjuntan desde el perfil del conductor."
                icono={<FileCheck2 className="h-5 w-5" />}
              />
            ) : (
              <div className="grid gap-3 px-5 py-4 sm:grid-cols-2 lg:grid-cols-3">
                {documentos.map((d) => (
                  <DocumentoTarjeta key={d.id} doc={d} onClick={() => setDocVisor(d.id)} />
                ))}
              </div>
            )}
          </Panel>
        </div>

        {/* Columna lateral */}
        <div className="space-y-5">
          {/* Incidentes */}
          <Panel>
            <PanelHeader
              titulo="Incidentes"
              icono={<AlertTriangle className="h-4.5 w-4.5" />}
              descripcion={incidentes.length ? undefined : 'Sin incidentes registrados.'}
            />
            {incidentes.length > 0 && (
              <ul className="divide-y divide-line-soft/70">
                {incidentes.map((i) => (
                  <li key={i.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14.5px] font-medium">{i.tipo}</span>
                      <Badge tono={i.estado === 'Abierto' ? 'danger' : 'ok'}>{i.estado}</Badge>
                    </div>
                    <p className="mt-1 text-[14px] text-ink-soft">{i.comentario}</p>
                    <p className="mt-1 text-[13px] text-ink-faint">
                      {fechaHora(i.fecha)} · {i.reportadoPor}
                    </p>
                    {i.estado === 'Abierto' && (
                      <Button
                        tamanio="sm"
                        className="mt-2"
                        onClick={() => {
                          cerrarIncidente(i.id)
                          avisar({ tipo: 'ok', titulo: 'Incidente cerrado' })
                        }}
                      >
                        Marcar como resuelto
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Observaciones */}
          <Panel>
            <PanelHeader
              titulo="Observaciones"
              icono={<MessageCircle className="h-4.5 w-4.5" />}
              accion={
                <Button tamanio="sm" onClick={() => setObservacionAbierta(true)}>
                  Registrar
                </Button>
              }
            />
            {viaje.observaciones.length === 0 ? (
              <EmptyState
                titulo="Sin observaciones"
                descripcion="Anotá acá lo que la operación necesite dejar por escrito."
                icono={<MessageCircle className="h-5 w-5" />}
              />
            ) : (
              <ul className="divide-y divide-line-soft/70">
                {[...viaje.observaciones].reverse().map((o) => (
                  <li key={o.id} className="px-5 py-3.5">
                    <p className="text-[14px]">{o.texto}</p>
                    <p className="mt-1 text-[13px] text-ink-faint">
                      {o.autor} · {fechaHora(o.fecha)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Historial del viaje */}
          <Panel>
            <PanelHeader
              titulo="Historial de acciones"
              descripcion="Todo lo que ocurrió con este viaje."
              icono={<History className="h-4.5 w-4.5" />}
            />
            <ul className="divide-y divide-line-soft/70">
              {eventos.map((e) => (
                <li key={e.id} className="px-5 py-3">
                  <p className="text-[13px] font-medium text-accent">{e.tipo}</p>
                  <p className="mt-0.5 text-[14px] text-ink-soft">{e.descripcion}</p>
                  <p className="mt-0.5 text-[13px] text-ink-faint">
                    {fechaHora(e.fecha)} · {e.responsable}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>

          {conductor && (
            <Panel className="p-4">
              <p className="flex items-center gap-2 text-[14px] text-ink-soft">
                <User className="h-4 w-4 text-accent" />
                Este viaje se puede recorrer desde el perfil del conductor.
              </p>
              <Link
                to={`/conductor/viaje/${viaje.id}`}
                className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium text-accent hover:underline"
              >
                Abrir como {conductor.nombre}
              </Link>
            </Panel>
          )}
        </div>
      </div>

      {/* --- Modales --- */}
      <Modal
        abierto={asignarAbierto}
        onClose={() => setAsignarAbierto(false)}
        titulo="Asignar vehículo y conductor"
        descripcion="La asignación actualiza también las fichas de flota y conductores."
        ancho="sm"
        pie={
          <>
            <Button onClick={() => setAsignarAbierto(false)}>Cancelar</Button>
            <Button variante="primario" onClick={guardarAsignacion}>
              Guardar asignación
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Campo etiqueta="Vehículo">
            {(id2) => (
              <Select id={id2} value={vehiculoSel} onChange={(e) => setVehiculoSel(e.target.value)}>
                <option value="">Sin asignar</option>
                {state.vehiculos.map((v) => (
                  <option
                    key={v.id}
                    value={v.id}
                    disabled={v.estado === 'En mantenimiento' || v.estado === 'Fuera de servicio'}
                  >
                    {v.matricula}, {v.tipo}, {metros(v.altoM)} ({v.estado}){noPasa(ruta, v) ? ' · no pasa' : ''}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          {noPasa(ruta, camionSel) && <AvisoAltura ruta={ruta!} camion={camionSel!} />}
          <Campo etiqueta="Conductor">
            {(id2) => (
              <Select id={id2} value={conductorSel} onChange={(e) => setConductorSel(e.target.value)}>
                <option value="">Sin asignar</option>
                {state.conductores.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.estado === 'Licencia'}>
                    {c.nombre} ({c.estado})
                  </option>
                ))}
              </Select>
            )}
          </Campo>
        </div>
      </Modal>

      <Modal
        abierto={reprogramarAbierto}
        onClose={() => setReprogramarAbierto(false)}
        titulo="Cambiar la programación"
        ancho="sm"
        pie={
          <>
            <Button onClick={() => setReprogramarAbierto(false)}>Cancelar</Button>
            <Button variante="primario" onClick={guardarReprogramacion} disabled={!nuevaFecha}>
              Guardar
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Campo etiqueta="Retiro programado" requerido>
            {(id2) => (
              <Input
                id={id2}
                type="datetime-local"
                value={nuevaFecha}
                onChange={(e) => setNuevaFecha(e.target.value)}
              />
            )}
          </Campo>
          <Campo etiqueta="Hora estimada de entrega">
            {(id2) => (
              <Input
                id={id2}
                type="time"
                value={nuevaHora}
                onChange={(e) => setNuevaHora(e.target.value)}
              />
            )}
          </Campo>
        </div>
      </Modal>

      <Modal
        abierto={observacionAbierta}
        onClose={() => setObservacionAbierta(false)}
        titulo="Registrar una observación"
        ancho="sm"
        pie={
          <>
            <Button onClick={() => setObservacionAbierta(false)}>Cancelar</Button>
            <Button variante="primario" onClick={guardarObservacion} disabled={!textoObs.trim()}>
              Registrar
            </Button>
          </>
        }
      >
        <Campo etiqueta="Observación" requerido>
          {(id2) => (
            <Textarea
              id={id2}
              value={textoObs}
              onChange={(e) => setTextoObs(e.target.value)}
              rows={4}
              placeholder="Ej.: El cliente pide adelantar la entrega para antes de las 13:00."
            />
          )}
        </Campo>
      </Modal>

      <Modal
        abierto={incidenteAbierto}
        onClose={() => setIncidenteAbierto(false)}
        titulo="Informar un incidente"
        descripcion="El viaje pasa a estado “Con incidente” y aparece en las alertas del resumen."
        ancho="sm"
        pie={
          <>
            <Button onClick={() => setIncidenteAbierto(false)}>Cancelar</Button>
            <Button variante="peligro" onClick={guardarIncidente} disabled={!comentarioInc.trim()}>
              Registrar incidente
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Campo etiqueta="Tipo de incidente">
            {(id2) => (
              <Select
                id={id2}
                value={tipoInc}
                onChange={(e) => setTipoInc(e.target.value as TipoIncidente)}
              >
                {TIPOS_INCIDENTE.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Descripción" requerido>
            {(id2) => (
              <Textarea
                id={id2}
                value={comentarioInc}
                onChange={(e) => setComentarioInc(e.target.value)}
                rows={4}
                placeholder="Qué pasó, dónde y qué se necesita."
              />
            )}
          </Campo>
        </div>
      </Modal>

      <VisorDocumento
        doc={docSeleccionado}
        contexto={`Viaje ${viaje.codigo}, ${viaje.cliente}`}
        onClose={() => setDocVisor(null)}
      />
    </div>
  )
}
