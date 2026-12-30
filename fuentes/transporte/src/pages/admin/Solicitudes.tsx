import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ClipboardList, Pencil, Plus, Route as RouteIcon, Search } from 'lucide-react'
import { ciudadDe } from '@/lib/geo'
import { useDemo, type DatosSolicitud } from '@/store/DemoStore'
import type { EstadoSolicitud, Prioridad, Solicitud } from '@/store/types'
import { ESTADOS_SOLICITUD, PRIORIDADES } from '@/lib/estados'
import { fecha, fechaHora, isoADatetimeLocal, datetimeLocalAIso, numero } from '@/lib/format'
import { Button, EmptyState, Panel, Dato, ChipSimulado } from '@/components/ui/primitives'
import { Buscador, Campo, FiltroPildoras, Input, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import {
  BadgePrioridad,
  BadgeSolicitud,
  Celda,
  Fila,
  PageHeader,
  Recorte,
  Tabla,
} from '@/components/admin/comunes'
import { SecuenciaSolicitud } from '@/components/admin/SecuenciaSolicitud'

const VACIO: Omit<DatosSolicitud, 'responsable'> = {
  cliente: '',
  origen: '',
  destino: '',
  tipoCarga: '',
  pesoKg: null,
  fechaSolicitada: '',
  prioridad: 'Normal',
  observaciones: '',
}

export default function Solicitudes() {
  const { state, escenario, crearSolicitud, actualizarSolicitud, cambiarEstadoSolicitud, convertirEnViaje } =
    useDemo()
  // Los responsables internos cambian con el escenario demostrativo.
  const RESPONSABLES = [...escenario.responsables, 'Mesa de operaciones']
  const vacio: DatosSolicitud = { ...VACIO, responsable: RESPONSABLES[0] }
  const { avisar } = useToast()
  const navigate = useNavigate()
  const location = useLocation() as { state?: { solicitudId?: string } }

  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<EstadoSolicitud | 'todos'>('todos')
  const [formAbierto, setFormAbierto] = useState(false)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [datos, setDatos] = useState<DatosSolicitud>(vacio)
  const [detalleId, setDetalleId] = useState<string | null>(location.state?.solicitudId ?? null)

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return state.solicitudes
      .filter((s) => (filtro === 'todos' ? true : s.estado === filtro))
      .filter((s) =>
        q
          ? [s.numero, s.cliente, s.origen, s.destino, s.tipoCarga, s.responsable]
              .join(' ')
              .toLowerCase()
              .includes(q)
          : true,
      )
      .sort((a, b) => +new Date(b.creadaEn) - +new Date(a.creadaEn))
  }, [state.solicitudes, busqueda, filtro])

  const detalle = state.solicitudes.find((s) => s.id === detalleId) ?? null
  const viajeGenerado = detalle ? state.viajes.find((v) => v.id === detalle.viajeId) : undefined

  function abrirNueva() {
    const manana = new Date()
    manana.setDate(manana.getDate() + 1)
    manana.setHours(8, 0, 0, 0)
    setDatos({ ...vacio, fechaSolicitada: manana.toISOString() })
    setEditandoId(null)
    setFormAbierto(true)
  }

  function abrirEdicion(s: Solicitud) {
    setDatos({
      cliente: s.cliente,
      origen: s.origen,
      destino: s.destino,
      tipoCarga: s.tipoCarga,
      pesoKg: s.pesoKg,
      fechaSolicitada: s.fechaSolicitada,
      prioridad: s.prioridad,
      responsable: s.responsable,
      observaciones: s.observaciones,
      estado: s.estado,
    })
    setEditandoId(s.id)
    setFormAbierto(true)
  }

  const formValido =
    datos.cliente.trim() &&
    datos.origen.trim() &&
    datos.destino.trim() &&
    datos.tipoCarga.trim() &&
    datos.fechaSolicitada

  function guardar() {
    if (!formValido) return
    if (editandoId) {
      actualizarSolicitud(editandoId, datos)
      avisar({ tipo: 'ok', titulo: 'Solicitud actualizada', detalle: 'Los cambios se registraron en el historial.' })
    } else {
      const nueva = crearSolicitud(datos)
      avisar({
        tipo: 'ok',
        titulo: `Solicitud ${nueva.numero} creada`,
        detalle: 'Ya aparece en el resumen y en el historial operativo.',
      })
    }
    setFormAbierto(false)
  }

  function convertir(s: Solicitud) {
    const viaje = convertirEnViaje(s.id)
    if (!viaje) {
      avisar({ tipo: 'error', titulo: 'No se pudo convertir', detalle: 'La solicitud ya tiene un viaje asociado.' })
      return
    }
    avisar({
      tipo: 'ok',
      titulo: `Viaje ${viaje.codigo} creado`,
      detalle: `Generado desde ${s.numero}. Asigná vehículo y conductor para continuar.`,
    })
    setDetalleId(null)
    navigate(`/admin/viajes/${viaje.id}`)
  }

  return (
    <div className="anim-in">
      <PageHeader
        titulo="Solicitudes"
        descripcion="Todos los pedidos de transporte en un solo lugar. Cuando aprobás uno, se convierte en viaje."
        acciones={
          <Button variante="primario" onClick={abrirNueva}>
            <Plus className="h-4 w-4" />
            Nueva solicitud
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <Buscador
          valor={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar por número, cliente, origen o destino…"
          className="lg:max-w-md"
        />
        <FiltroPildoras opciones={ESTADOS_SOLICITUD} valor={filtro} onChange={setFiltro} />
      </div>

      <Panel className="overflow-hidden">
        {filtradas.length === 0 ? (
          <EmptyState
            titulo="No hay solicitudes que coincidan"
            descripcion="Probá con otro texto de búsqueda o quitá el filtro de estado."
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
        ) : (
          <Tabla
            cabeceras={[
              'Número',
              'Cliente',
              'Recorrido',
              'Carga',
              'Para el',
              'Prioridad',
              'Estado',
              'Viaje',
            ]}
            anchoMinimo={980}
          >
            {filtradas.map((s) => (
              <Fila key={s.id} onClick={() => setDetalleId(s.id)}>
                <Celda className="font-mono text-[14px] whitespace-nowrap text-accent">
                  {s.numero}
                </Celda>
                <Celda className="font-medium whitespace-nowrap">{s.cliente}</Celda>
                <Celda className="whitespace-nowrap">{ciudadDe(s.origen)} a {ciudadDe(s.destino)}</Celda>
                <Celda className="text-ink-soft">
                  <Recorte texto={s.tipoCarga} ancho={230} />
                </Celda>
                <Celda className="whitespace-nowrap tabular-nums">{fecha(s.fechaSolicitada)}</Celda>
                <Celda>
                  <BadgePrioridad prioridad={s.prioridad} />
                </Celda>
                <Celda>
                  <BadgeSolicitud estado={s.estado} />
                </Celda>
                <Celda className="font-mono text-[13.5px] whitespace-nowrap">
                  {state.viajes.find((v) => v.id === s.viajeId)?.codigo ?? (
                    <span className="text-ink-faint">Sin armar</span>
                  )}
                </Celda>
              </Fila>
            ))}
          </Tabla>
        )}
      </Panel>

      {/* --- Formulario --- */}
      <Modal
        abierto={formAbierto}
        onClose={() => setFormAbierto(false)}
        titulo={editandoId ? 'Editar solicitud' : 'Nueva solicitud de transporte'}
        descripcion="Después la aprobás y se convierte en viaje."
        pie={
          <>
            <Button onClick={() => setFormAbierto(false)}>Cancelar</Button>
            <Button variante="primario" onClick={guardar} disabled={!formValido}>
              {editandoId ? 'Guardar cambios' : 'Crear solicitud'}
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Cliente" requerido className="sm:col-span-2">
            {(id) => (
              <Input
                id={id}
                value={datos.cliente}
                onChange={(e) => setDatos({ ...datos, cliente: e.target.value })}
                placeholder="Ej.: Agroinsumos del Litoral"
              />
            )}
          </Campo>
          <Campo etiqueta="Origen" requerido>
            {(id) => (
              <Input
                id={id}
                value={datos.origen}
                onChange={(e) => setDatos({ ...datos, origen: e.target.value })}
                placeholder="Ej.: Montevideo, Depósito Camino Carrasco"
              />
            )}
          </Campo>
          <Campo etiqueta="Destino" requerido>
            {(id) => (
              <Input
                id={id}
                value={datos.destino}
                onChange={(e) => setDatos({ ...datos, destino: e.target.value })}
                placeholder="Ej.: Paysandú, Planta industrial"
              />
            )}
          </Campo>
          <Campo etiqueta="Tipo de carga" requerido>
            {(id) => (
              <Input
                id={id}
                value={datos.tipoCarga}
                onChange={(e) => setDatos({ ...datos, tipoCarga: e.target.value })}
                placeholder="Ej.: Mercadería general paletizada"
              />
            )}
          </Campo>
          <Campo etiqueta="Peso estimado (kg)">
            {(id) => (
              <Input
                id={id}
                type="number"
                min={0}
                step={100}
                value={datos.pesoKg ?? ''}
                onChange={(e) =>
                  setDatos({ ...datos, pesoKg: e.target.value ? Number(e.target.value) : null })
                }
                placeholder="Ej.: 7200"
              />
            )}
          </Campo>
          <Campo etiqueta="Fecha y hora solicitada" requerido>
            {(id) => (
              <Input
                id={id}
                type="datetime-local"
                value={datos.fechaSolicitada ? isoADatetimeLocal(datos.fechaSolicitada) : ''}
                onChange={(e) =>
                  setDatos({
                    ...datos,
                    fechaSolicitada: e.target.value ? datetimeLocalAIso(e.target.value) : '',
                  })
                }
              />
            )}
          </Campo>
          <Campo etiqueta="Prioridad">
            {(id) => (
              <Select
                id={id}
                value={datos.prioridad}
                onChange={(e) => setDatos({ ...datos, prioridad: e.target.value as Prioridad })}
              >
                {PRIORIDADES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Responsable">
            {(id) => (
              <Select
                id={id}
                value={datos.responsable}
                onChange={(e) => setDatos({ ...datos, responsable: e.target.value })}
              >
                {RESPONSABLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          {editandoId && (
            <Campo etiqueta="Estado">
              {(id) => (
                <Select
                  id={id}
                  value={datos.estado}
                  onChange={(e) =>
                    setDatos({ ...datos, estado: e.target.value as EstadoSolicitud })
                  }
                >
                  {ESTADOS_SOLICITUD.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </Select>
              )}
            </Campo>
          )}
          <Campo etiqueta="Observaciones" className="sm:col-span-2">
            {(id) => (
              <Textarea
                id={id}
                value={datos.observaciones}
                onChange={(e) => setDatos({ ...datos, observaciones: e.target.value })}
                placeholder="Requisitos del cliente, restricciones de acceso, horarios…"
              />
            )}
          </Campo>
        </div>
      </Modal>

      {/* --- Detalle --- */}
      <Modal
        abierto={!!detalle}
        onClose={() => setDetalleId(null)}
        titulo={detalle ? `Solicitud ${detalle.numero}` : ''}
        descripcion={detalle ? `Ingresada el ${fechaHora(detalle.creadaEn)}` : undefined}
        pie={
          detalle && (
            <>
              <Button onClick={() => navigate(`/admin/solicitudes/${detalle.numero}`)}>
                <ClipboardList className="h-3.5 w-3.5" />
                Ver ficha completa
              </Button>
              <Button onClick={() => abrirEdicion(detalle)}>
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </Button>
              {detalle.estado !== 'Convertida en viaje' && detalle.estado !== 'Cancelada' && (
                <Button
                  onClick={() =>
                    cambiarEstadoSolicitud(
                      detalle.id,
                      detalle.estado === 'Nueva'
                        ? 'En evaluación'
                        : detalle.estado === 'En evaluación'
                          ? 'Aprobada'
                          : 'Aprobada',
                    )
                  }
                  disabled={detalle.estado === 'Aprobada'}
                >
                  {detalle.estado === 'Nueva' ? 'Pasar a evaluación' : 'Aprobar'}
                </Button>
              )}
              {detalle.estado === 'Aprobada' && (
                <Button variante="primario" onClick={() => convertir(detalle)}>
                  <RouteIcon className="h-4 w-4" />
                  Convertir en viaje
                </Button>
              )}
              {detalle.viajeId && (
                <Button
                  variante="primario"
                  onClick={() => {
                    setDetalleId(null)
                    navigate(`/admin/viajes/${detalle.viajeId}`)
                  }}
                >
                  Ver viaje asociado
                </Button>
              )}
            </>
          )
        }
      >
        {detalle && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeSolicitud estado={detalle.estado} />
              <BadgePrioridad prioridad={detalle.prioridad} />
              {viajeGenerado && (
                <button
                  type="button"
                  onClick={() => {
                    setDetalleId(null)
                    navigate(`/admin/viajes/${viajeGenerado.id}`)
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent/30 bg-accent/8 px-2.5 py-0.5 font-mono text-[13px] text-accent transition-colors hover:bg-accent/15"
                >
                  <RouteIcon className="h-3 w-3" />
                  {viajeGenerado.codigo}
                </button>
              )}
              <ChipSimulado texto="Datos ficticios" />
            </div>

            <SecuenciaSolicitud solicitud={detalle} viaje={viajeGenerado} />

            <dl className="grid gap-4 sm:grid-cols-2">
              <Dato etiqueta="Cliente">{detalle.cliente}</Dato>
              <Dato etiqueta="Responsable">{detalle.responsable}</Dato>
              <Dato etiqueta="Origen">{detalle.origen}</Dato>
              <Dato etiqueta="Destino">{detalle.destino}</Dato>
              <Dato etiqueta="Tipo de carga">{detalle.tipoCarga}</Dato>
              <Dato etiqueta="Peso estimado">
                {detalle.pesoKg ? (
                  `${numero(detalle.pesoKg)} kg`
                ) : (
                  <span className="text-ink-faint">A confirmar con el cliente.</span>
                )}
              </Dato>
              <Dato etiqueta="Fecha solicitada">{fechaHora(detalle.fechaSolicitada)}</Dato>
              <Dato etiqueta="Observaciones" className="sm:col-span-2">
                {detalle.observaciones || <span className="text-ink-faint">Sin observaciones.</span>}
              </Dato>
            </dl>

            {detalle.estado === 'Aprobada' && (
              <p className="rounded-lg border border-accent/25 bg-accent/8 px-3.5 py-2.5 text-[14px] text-accent">
                Al convertirla en viaje se genera un código nuevo y se mantiene la relación con esta
                solicitud.
              </p>
            )}

            {viajeGenerado && (
              <p className="rounded-lg border border-ok/25 bg-ok/8 px-3.5 py-2.5 text-[14px] text-ok">
                Esta solicitud generó el viaje{' '}
                <span className="font-mono">{viajeGenerado.codigo}</span>
                {viajeGenerado.vehiculoId && viajeGenerado.conductorId
                  ? ', que ya tiene vehículo y conductor asignados.'
                  : '. Todavía faltan asignarle vehículo y conductor.'}
              </p>
            )}
          </div>
        )}
      </Modal>

      <p className="mt-4 flex items-center gap-2 text-[13px] text-ink-faint">
        <ClipboardList className="h-3.5 w-3.5" />
        {state.solicitudes.length} solicitudes. Los clientes son inventados.
      </p>
    </div>
  )
}
