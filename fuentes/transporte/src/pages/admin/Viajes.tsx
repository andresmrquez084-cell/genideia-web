import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LayoutGrid, List, MapPin, Plus, Search, Truck, User } from 'lucide-react'
import { ciudadDe } from '@/lib/geo'
import { useDemo, type DatosViaje } from '@/store/DemoStore'
import type { EstadoViaje, Prioridad } from '@/store/types'
import { ESTADOS_VIAJE, PRIORIDADES, progresoViaje } from '@/lib/estados'
import { datetimeLocalAIso, fecha, hora, isoADatetimeLocal } from '@/lib/format'
import { buscarConductor, buscarVehiculo } from '@/store/selectores'
import { Button, EmptyState, Panel, Progreso, cx } from '@/components/ui/primitives'
import { Buscador, Campo, FiltroPildoras, Input, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import {
  BadgePrioridad,
  BadgeViaje,
  Celda,
  Fila,
  PageHeader,
  Tabla,
} from '@/components/admin/comunes'

const VACIO: DatosViaje = {
  cliente: '',
  contactoCliente: '',
  origen: '',
  destino: '',
  fecha: '',
  horaEntregaEstimada: '18:00',
  tipoCarga: '',
  prioridad: 'Normal',
  pesoKg: null,
  indicaciones: '',
  vehiculoId: null,
  conductorId: null,
}

export default function Viajes() {
  const { state, crearViaje } = useDemo()
  const { avisar } = useToast()
  const navigate = useNavigate()

  const [vista, setVista] = useState<'tabla' | 'tarjetas'>('tabla')
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<EstadoViaje | 'todos'>('todos')
  const [formAbierto, setFormAbierto] = useState(false)
  const [datos, setDatos] = useState<DatosViaje>(VACIO)

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return state.viajes
      .filter((v) => (filtro === 'todos' ? true : v.estado === filtro))
      .filter((v) => {
        if (!q) return true
        const vehiculo = buscarVehiculo(state, v.vehiculoId)
        const conductor = buscarConductor(state, v.conductorId)
        return [v.codigo, v.cliente, v.origen, v.destino, vehiculo?.matricula, conductor?.nombre]
          .join(' ')
          .toLowerCase()
          .includes(q)
      })
      .sort((a, b) => +new Date(b.fecha) - +new Date(a.fecha))
  }, [state, busqueda, filtro])

  function abrirNuevo() {
    const manana = new Date()
    manana.setDate(manana.getDate() + 1)
    manana.setHours(7, 0, 0, 0)
    setDatos({ ...VACIO, fecha: manana.toISOString() })
    setFormAbierto(true)
  }

  const formValido =
    datos.cliente.trim() && datos.origen.trim() && datos.destino.trim() && datos.tipoCarga.trim() && datos.fecha

  function guardar() {
    if (!formValido) return
    const viaje = crearViaje(datos)
    setFormAbierto(false)
    avisar({
      tipo: 'ok',
      titulo: `Viaje ${viaje.codigo} creado`,
      detalle: 'Se registró en el historial operativo.',
    })
    navigate(`/admin/viajes/${viaje.id}`)
  }

  const disponibles = state.vehiculos.filter(
    (v) => v.estado !== 'En mantenimiento' && v.estado !== 'Fuera de servicio',
  )

  return (
    <div className="anim-in">
      <PageHeader
        titulo="Viajes"
        descripcion="Cada viaje con su camión, su conductor, sus papeles y todo lo que pasó."
        acciones={
          <>
            <div className="flex overflow-hidden rounded-lg border border-line">
              <button
                type="button"
                onClick={() => setVista('tabla')}
                aria-label="Vista de tabla"
                className={cx(
                  'flex h-10 cursor-pointer items-center gap-1.5 px-3 text-[14px] transition-colors',
                  vista === 'tabla' ? 'bg-accent/12 text-accent' : 'text-ink-soft hover:text-ink',
                )}
              >
                <List className="h-4 w-4" /> Tabla
              </button>
              <button
                type="button"
                onClick={() => setVista('tarjetas')}
                aria-label="Vista de tarjetas"
                className={cx(
                  'flex h-10 cursor-pointer items-center gap-1.5 border-l border-line px-3 text-[14px] transition-colors',
                  vista === 'tarjetas' ? 'bg-accent/12 text-accent' : 'text-ink-soft hover:text-ink',
                )}
              >
                <LayoutGrid className="h-4 w-4" /> Tarjetas
              </button>
            </div>
            <Button variante="primario" onClick={abrirNuevo}>
              <Plus className="h-4 w-4" />
              Nuevo viaje
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <Buscador
          valor={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar por código, cliente, matrícula o conductor…"
          className="lg:max-w-md"
        />
        <FiltroPildoras opciones={ESTADOS_VIAJE} valor={filtro} onChange={setFiltro} />
      </div>

      {filtrados.length === 0 ? (
        <Panel>
          <EmptyState
            titulo="No hay viajes que coincidan"
            descripcion="Ajustá la búsqueda o el filtro de estado para ver otros viajes."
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
      ) : vista === 'tabla' ? (
        <Panel className="overflow-hidden">
          <Tabla
            cabeceras={[
              'Código',
              'Cliente',
              'Recorrido',
              'Sale',
              'Entrega',
              'Camión',
              'Conductor',
              'Estado',
            ]}
            anchoMinimo={980}
          >
            {filtrados.map((v) => {
              const vehiculo = buscarVehiculo(state, v.vehiculoId)
              const conductor = buscarConductor(state, v.conductorId)
              return (
                <Fila key={v.id} onClick={() => navigate(`/admin/viajes/${v.id}`)}>
                  <Celda className="font-mono text-[14px] whitespace-nowrap text-accent">
                    {v.codigo}
                  </Celda>
                  <Celda className="font-medium whitespace-nowrap">{v.cliente}</Celda>
                  <Celda className="whitespace-nowrap">{ciudadDe(v.origen)} a {ciudadDe(v.destino)}</Celda>
                  <Celda className="whitespace-nowrap tabular-nums">{fecha(v.fecha).slice(0, 5)}, {hora(v.fecha)}</Celda>
                  <Celda className="tabular-nums">{v.horaEntregaEstimada}</Celda>
                  <Celda className="whitespace-nowrap">{vehiculo ? <span className="font-mono">{vehiculo.matricula}</span> : <span className="text-ink-faint">Sin asignar</span>}</Celda>
                  <Celda className="whitespace-nowrap">
                    {conductor?.nombre ?? <span className="text-ink-faint">Sin asignar</span>}
                  </Celda>
                  <Celda>
                    <BadgeViaje estado={v.estado} />
                  </Celda>
                </Fila>
              )
            })}
          </Tabla>
        </Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtrados.map((v) => {
            const vehiculo = buscarVehiculo(state, v.vehiculoId)
            const conductor = buscarConductor(state, v.conductorId)
            return (
              <Link
                key={v.id}
                to={`/admin/viajes/${v.id}`}
                className="panel flex flex-col gap-3.5 p-4 transition-colors hover:border-accent/35 hover:bg-panel-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[14px] text-accent">{v.codigo}</p>
                    <p className="mt-0.5 font-medium">{v.cliente}</p>
                  </div>
                  <BadgeViaje estado={v.estado} />
                </div>

                <div className="space-y-1.5 text-[14px] text-ink-soft">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
                    <span>
                      {v.origen}
                      <span className="mx-1.5 text-ink-faint">→</span>
                      {v.destino}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Truck className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                    {vehiculo ? `${vehiculo.tipo} · ${vehiculo.matricula}` : 'Vehículo sin asignar'}
                  </p>
                  <p className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                    {conductor?.nombre ?? 'Conductor sin asignar'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 text-[13px] text-ink-faint tabular-nums">
                  <span>
                    {fecha(v.fecha)} · {hora(v.fecha)}
                  </span>
                  <BadgePrioridad prioridad={v.prioridad} />
                </div>

                <Progreso
                  valor={progresoViaje(v.estado)}
                  tono={
                    v.estado === 'Entregado' ? 'ok' : v.estado === 'Con incidente' ? 'danger' : 'accent'
                  }
                />
              </Link>
            )
          })}
        </div>
      )}

      {/* --- Nuevo viaje --- */}
      <Modal
        abierto={formAbierto}
        onClose={() => setFormAbierto(false)}
        titulo="Nuevo viaje"
        descripcion="Creación manual. También se puede generar un viaje desde una solicitud aprobada."
        pie={
          <>
            <Button onClick={() => setFormAbierto(false)}>Cancelar</Button>
            <Button variante="primario" onClick={guardar} disabled={!formValido}>
              Crear viaje
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Cliente" requerido>
            {(id) => (
              <Input
                id={id}
                value={datos.cliente}
                onChange={(e) => setDatos({ ...datos, cliente: e.target.value })}
                placeholder="Ej.: Molinos Tacuarembó"
              />
            )}
          </Campo>
          <Campo etiqueta="Contacto del cliente">
            {(id) => (
              <Input
                id={id}
                value={datos.contactoCliente}
                onChange={(e) => setDatos({ ...datos, contactoCliente: e.target.value })}
                placeholder="Ej.: Ana Duarte, 093 000 177"
              />
            )}
          </Campo>
          <Campo etiqueta="Origen" requerido>
            {(id) => (
              <Input
                id={id}
                value={datos.origen}
                onChange={(e) => setDatos({ ...datos, origen: e.target.value })}
                placeholder="Ej.: Tacuarembó, Molino"
              />
            )}
          </Campo>
          <Campo etiqueta="Destino" requerido>
            {(id) => (
              <Input
                id={id}
                value={datos.destino}
                onChange={(e) => setDatos({ ...datos, destino: e.target.value })}
                placeholder="Ej.: Montevideo, Depósito Sayago"
              />
            )}
          </Campo>
          <Campo etiqueta="Retiro programado" requerido>
            {(id) => (
              <Input
                id={id}
                type="datetime-local"
                value={datos.fecha ? isoADatetimeLocal(datos.fecha) : ''}
                onChange={(e) =>
                  setDatos({ ...datos, fecha: e.target.value ? datetimeLocalAIso(e.target.value) : '' })
                }
              />
            )}
          </Campo>
          <Campo etiqueta="Hora estimada de entrega">
            {(id) => (
              <Input
                id={id}
                type="time"
                value={datos.horaEntregaEstimada}
                onChange={(e) => setDatos({ ...datos, horaEntregaEstimada: e.target.value })}
              />
            )}
          </Campo>
          <Campo etiqueta="Tipo de carga" requerido>
            {(id) => (
              <Input
                id={id}
                value={datos.tipoCarga}
                onChange={(e) => setDatos({ ...datos, tipoCarga: e.target.value })}
                placeholder="Ej.: Harina en bolsas de 25 kg"
              />
            )}
          </Campo>
          <Campo etiqueta="Peso estimado (kg)">
            {(id) => (
              <Input
                id={id}
                type="number"
                min={0}
                value={datos.pesoKg ?? ''}
                onChange={(e) =>
                  setDatos({ ...datos, pesoKg: e.target.value ? Number(e.target.value) : null })
                }
                placeholder="Ej.: 12000"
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
          <Campo etiqueta="Vehículo">
            {(id) => (
              <Select
                id={id}
                value={datos.vehiculoId ?? ''}
                onChange={(e) => setDatos({ ...datos, vehiculoId: e.target.value || null })}
              >
                <option value="">Asignar más adelante</option>
                {disponibles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.matricula}, {v.tipo}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Conductor">
            {(id) => (
              <Select
                id={id}
                value={datos.conductorId ?? ''}
                onChange={(e) => setDatos({ ...datos, conductorId: e.target.value || null })}
              >
                <option value="">Asignar más adelante</option>
                {state.conductores.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}, {c.estado}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Indicaciones para el conductor" className="sm:col-span-2">
            {(id) => (
              <Textarea
                id={id}
                value={datos.indicaciones}
                onChange={(e) => setDatos({ ...datos, indicaciones: e.target.value })}
                placeholder="Accesos, horarios de descarga, requisitos de la carga…"
              />
            )}
          </Campo>
        </div>
      </Modal>
    </div>
  )
}
