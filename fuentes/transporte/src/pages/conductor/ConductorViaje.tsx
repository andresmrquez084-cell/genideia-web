import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  FileText,
  MapPin,
  Package,
  Phone,
  Play,
  Truck,
} from 'lucide-react'
import { archivoAPreview } from '@/lib/imagen'
import { previewDocumento, previewFoto } from '@/data/preview'
import { CargarNovedad, Novedades, TONO_RUTA } from '@/pages/admin/Rutas'
import { metros, rutaDeViaje } from '@/lib/geo'
import { useDemo } from '@/store/DemoStore'
import { buscarVehiculo, documentosDeViaje, incidentesDeViaje } from '@/store/selectores'
import { FLUJO_VIAJE, progresoViaje } from '@/lib/estados'
import { fechaHora, hora, numero } from '@/lib/format'
import type { EstadoViaje, TipoDocumento, TipoIncidente } from '@/store/types'
import { Badge, Button, Dato, EmptyState, Panel, Progreso, cx } from '@/components/ui/primitives'
import { Campo, Input, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { BadgeViaje } from '@/components/admin/comunes'
import { DocumentoTarjeta, VisorDocumento } from '@/components/DocumentoVista'
import { SubidaDocumento } from './SubidaDocumento'

const TIPOS_INCIDENTE: TipoIncidente[] = [
  'Demora',
  'Problema mecánico',
  'Diferencia de carga',
  'Cliente ausente',
  'Documento faltante',
  'Otro',
]

type Subida = { tipo: TipoDocumento; titulo: string; descripcion: string; siguiente?: EstadoViaje }

export default function ConductorViaje() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { avisar } = useToast()
  const { state, cambiarEstadoViaje, actualizarViaje, agregarDocumento, registrarIncidente } =
    useDemo()

  const viaje = state.viajes.find((v) => v.id === id)

  const [subida, setSubida] = useState<Subida | null>(null)
  const [cargaAbierta, setCargaAbierta] = useState(false)
  const [bultos, setBultos] = useState('')
  const [incidenteAbierto, setIncidenteAbierto] = useState(false)
  const [tipoInc, setTipoInc] = useState<TipoIncidente>('Demora')
  const [comentarioInc, setComentarioInc] = useState('')
  const [fotoInc, setFotoInc] = useState<string | null>(null)
  const [docVisor, setDocVisor] = useState<string | null>(null)

  const [novedad, setNovedad] = useState(false)

  if (!viaje) {
    return (
      <Panel>
        <EmptyState
          titulo="No encontramos ese viaje"
          descripcion="Puede que se haya reiniciado el ejemplo."
          icono={<Truck className="h-5 w-5" />}
          accion={
            <Button variante="primario" onClick={() => navigate('/conductor')}>
              Volver al inicio
            </Button>
          }
        />
      </Panel>
    )
  }

  const ruta = rutaDeViaje(state, viaje)
  const vehiculo = buscarVehiculo(state, viaje.vehiculoId)
  const documentos = documentosDeViaje(state, viaje.id)
  const incidentes = incidentesDeViaje(state, viaje.id)
  const indiceActual = FLUJO_VIAJE.indexOf(viaje.estado)
  const docSeleccionado = state.documentos.find((d) => d.id === docVisor) ?? null
  const tieneComprobante = documentos.some((d) => d.tipo === 'Comprobante de entrega')

  function avanzar(estado: EstadoViaje, mensaje: string, detalle?: string) {
    cambiarEstadoViaje(viaje!.id, estado)
    avisar({ tipo: 'ok', titulo: mensaje, detalle })
  }

  /**
   * Si el conductor confirma sin sacar la foto, se genera una imagen
   * representativa para que la demostración quede completa. Queda marcada
   * como "archivo simulado" en el visor.
   */
  function previewODefecto(preview: string | null, titulo: string) {
    return preview ?? previewDocumento(titulo, `${viaje!.codigo}, ${viaje!.cliente}`)
  }

  /** Confirmación de carga: cantidad de bultos + remito. */
  function confirmarCarga(preview: string | null) {
    const cantidad = Number(bultos)
    if (cantidad > 0) actualizarViaje(viaje!.id, { bultos: cantidad }, true)
    agregarDocumento({
      tipo: 'Remito',
      nombre: `Remito de carga, ${viaje!.codigo}`,
      viajeId: viaje!.id,
      preview: previewODefecto(preview, 'Remito de carga'),
      subidoPor: state.conductores.find((c) => c.id === viaje!.conductorId)?.nombre,
      simulado: !preview,
    })
    cambiarEstadoViaje(viaje!.id, 'Carga confirmada', {
      detalle: `${viaje!.codigo}, ${cantidad > 0 ? `${cantidad} bultos confirmados` : 'carga confirmada'}`,
      tipoEvento: 'Carga confirmada',
    })
    setCargaAbierta(false)
    setBultos('')
    avisar({
      tipo: 'ok',
      titulo: 'Carga confirmada',
      detalle: 'El remito quedó adjunto y la administración ya lo ve.',
    })
  }

  function confirmarSubida(preview: string | null) {
    if (!subida) return
    agregarDocumento({
      tipo: subida.tipo,
      nombre: `${subida.tipo}, ${viaje!.codigo}`,
      viajeId: viaje!.id,
      preview:
        preview ??
        (subida.tipo === 'Foto de carga'
          ? previewFoto(`${viaje!.tipoCarga}, ${viaje!.codigo}`)
          : previewODefecto(null, subida.tipo)),
      subidoPor: state.conductores.find((c) => c.id === viaje!.conductorId)?.nombre,
      simulado: !preview,
    })
    if (subida.siguiente) cambiarEstadoViaje(viaje!.id, subida.siguiente)
    avisar({ tipo: 'ok', titulo: `${subida.tipo} cargado`, detalle: 'Quedó asociado al viaje.' })
    setSubida(null)
  }

  function guardarIncidente() {
    if (!comentarioInc.trim()) return
    registrarIncidente({
      viajeId: viaje!.id,
      tipo: tipoInc,
      comentario: comentarioInc.trim(),
      preview: fotoInc ?? previewDocumento(tipoInc, `${viaje!.codigo}, reporte`, 'incidente'),
      simulado: !fotoInc,
    })
    setComentarioInc('')
    setFotoInc(null)
    setIncidenteAbierto(false)
    avisar({
      tipo: 'error',
      titulo: 'Incidente informado',
      detalle: 'La oficina ya lo ve en el panel de administración.',
    })
  }

  const cerrado = viaje.estado === 'Entregado' || viaje.estado === 'Cancelado'

  return (
    <div className="anim-in space-y-5">
      <Link
        to="/conductor"
        className="inline-flex items-center gap-1.5 text-[14px] text-ink-soft transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Mis viajes
      </Link>

      {/* Encabezado */}
      <header>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[14px] text-accent">{viaje.codigo}</p>
            <h1 className="mt-0.5 text-xl font-semibold tracking-tight">{viaje.cliente}</h1>
          </div>
          <BadgeViaje estado={viaje.estado} />
        </div>
        <div className="mt-3">
          <Progreso
            valor={progresoViaje(viaje.estado)}
            tono={
              viaje.estado === 'Entregado' ? 'ok' : viaje.estado === 'Con incidente' ? 'danger' : 'accent'
            }
          />
        </div>
      </header>

      {/* Acciones del momento */}
      <Panel className="p-4">
        <h2 className="mb-3 text-[13px] font-medium text-ink-faint">
          {cerrado ? 'Viaje cerrado' : 'Qué toca ahora'}
        </h2>

        {viaje.estado === 'Programado' && (
          <p className="rounded-lg border border-line bg-fondo-alt px-3.5 py-3 text-[14px] text-ink-soft">
            La oficina todavía no confirmó la asignación de este viaje.
          </p>
        )}

        {viaje.estado === 'Asignado' && (
          <Button
            variante="primario"
            tamanio="lg"
            className="w-full"
            onClick={() =>
              avanzar('En camino al retiro', 'Viaje iniciado', 'Buen viaje. Avisá al llegar al retiro.')
            }
          >
            <Play className="h-4.5 w-4.5" />
            Iniciar viaje al retiro
          </Button>
        )}

        {viaje.estado === 'En camino al retiro' && (
          <Button
            variante="primario"
            tamanio="lg"
            className="w-full"
            onClick={() => avanzar('En carga', 'Llegada confirmada', 'Ahora podés confirmar la carga.')}
          >
            <MapPin className="h-4.5 w-4.5" />
            Confirmar llegada al retiro
          </Button>
        )}

        {viaje.estado === 'En carga' && (
          <Button
            variante="primario"
            tamanio="lg"
            className="w-full"
            onClick={() => setCargaAbierta(true)}
          >
            <Package className="h-4.5 w-4.5" />
            Confirmar carga y cargar remito
          </Button>
        )}

        {viaje.estado === 'Carga confirmada' && (
          <div className="space-y-2.5">
            <Button
              variante="primario"
              tamanio="lg"
              className="w-full"
              onClick={() => avanzar('En tránsito', 'Traslado iniciado')}
            >
              <Truck className="h-4.5 w-4.5" />
              Iniciar traslado
            </Button>
            <Button
              tamanio="lg"
              className="w-full"
              onClick={() =>
                setSubida({
                  tipo: 'Foto de carga',
                  titulo: 'Fotografiar la carga',
                  descripcion: 'Opcional: dejá registro de cómo salió la carga.',
                })
              }
            >
              <Camera className="h-4 w-4" />
              Agregar foto de la carga
            </Button>
          </div>
        )}

        {viaje.estado === 'En tránsito' && (
          <Button
            variante="primario"
            tamanio="lg"
            className="w-full"
            onClick={() => avanzar('En destino', 'Llegada al destino confirmada')}
          >
            <MapPin className="h-4.5 w-4.5" />
            Confirmar llegada al destino
          </Button>
        )}

        {viaje.estado === 'En destino' && (
          <div className="space-y-2.5">
            <Button
              tamanio="lg"
              className="w-full"
              onClick={() =>
                setSubida({
                  tipo: 'Comprobante de entrega',
                  titulo: 'Cargar comprobante de entrega',
                  descripcion: 'Fotografiá el remito firmado por quien recibe.',
                })
              }
            >
              <Camera className="h-4 w-4" />
              {tieneComprobante ? 'Agregar otro comprobante' : 'Cargar comprobante de entrega'}
            </Button>
            <Button
              variante="primario"
              tamanio="lg"
              className="w-full"
              onClick={() =>
                avanzar(
                  'Entregado',
                  'Entrega confirmada',
                  'El viaje se cerró y la administración ya lo ve actualizado.',
                )
              }
            >
              <CheckCircle2 className="h-4.5 w-4.5" />
              Confirmar entrega
            </Button>
            {!tieneComprobante && (
              <p className="text-center text-[13px] text-ink-faint">
                Se recomienda cargar el comprobante antes de confirmar.
              </p>
            )}
          </div>
        )}

        {viaje.estado === 'Con incidente' && (
          <div className="space-y-2.5">
            <p className="rounded-lg border border-danger/30 bg-danger/8 px-3.5 py-3 text-[14px] text-danger">
              El viaje está marcado con un incidente. La oficina fue avisada.
            </p>
            <Button
              variante="primario"
              tamanio="lg"
              className="w-full"
              onClick={() => avanzar('En tránsito', 'Viaje retomado')}
            >
              <Play className="h-4.5 w-4.5" />
              Retomar el viaje
            </Button>
          </div>
        )}

        {viaje.estado === 'Entregado' && (
          <p className="flex items-center gap-2.5 rounded-lg border border-ok/30 bg-ok/8 px-3.5 py-3 text-[14px] text-ok">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Entrega confirmada. No quedan acciones pendientes.
          </p>
        )}

        {viaje.estado === 'Cancelado' && (
          <p className="rounded-lg border border-line bg-fondo-alt px-3.5 py-3 text-[14px] text-ink-soft">
            Este viaje fue cancelado por la oficina.
          </p>
        )}

        {!cerrado && viaje.estado !== 'Programado' && (
          <Button
            variante="peligro"
            tamanio="lg"
            className="mt-2.5 w-full"
            onClick={() => setIncidenteAbierto(true)}
          >
            <AlertTriangle className="h-4 w-4" />
            Informar incidente
          </Button>
        )}
      </Panel>

      {ruta && (
        <Panel>
          <div className="flex items-start justify-between gap-3 px-4 pt-4"><h2 className="text-[17px] font-bold">Cómo está la ruta</h2><Badge tono={TONO_RUTA[ruta.estado]}>{ruta.estado}</Badge></div>
          <p className="px-4 pt-1 pb-3 text-[15px] text-ink-soft">{ruta.por}, unas {ruta.horas}.{ruta.altoMax ? ` Alto máximo ${metros(ruta.altoMax)} en ${ruta.altoDonde}.` : ''}</p>
          <Novedades r={ruta} max={2} />
          <div className="px-4 pb-4"><Button className="w-full" tamanio="lg" onClick={() => setNovedad(true)}>Avisar algo de la ruta</Button></div>
        </Panel>
      )}
      {novedad && ruta && <CargarNovedad r={ruta} quien={state.conductores.find((c) => c.id === viaje.conductorId)?.nombre ?? 'Conductor'} onClose={() => setNovedad(false)} />}

      {/* Datos del viaje */}
      <Panel className="p-4">
        <h2 className="mb-3 text-[13px] font-medium text-ink-faint">
          Datos del viaje
        </h2>
        <dl className="grid grid-cols-2 gap-4">
          <Dato etiqueta="Origen" className="col-span-2">
            {viaje.origen}
          </Dato>
          <Dato etiqueta="Destino" className="col-span-2">
            {viaje.destino}
          </Dato>
          <Dato etiqueta="Retiro">{hora(viaje.fecha)}</Dato>
          <Dato etiqueta="Entrega estimada">{viaje.horaEntregaEstimada}</Dato>
          <Dato etiqueta="Matrícula">
            {vehiculo ? (
              <span className="font-mono">{vehiculo.matricula}</span>
            ) : (
              <span className="text-ink-faint">Sin asignar</span>
            )}
          </Dato>
          <Dato etiqueta="Tipo de carga">{viaje.tipoCarga}</Dato>
          {viaje.pesoKg && <Dato etiqueta="Peso">{numero(viaje.pesoKg)} kg</Dato>}
          {viaje.bultos != null && <Dato etiqueta="Bultos">{viaje.bultos}</Dato>}
          <Dato etiqueta="Indicaciones" className="col-span-2">
            {viaje.indicaciones || <span className="text-ink-faint">Sin indicaciones.</span>}
          </Dato>
        </dl>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
          <a
            href={`tel:${viaje.contactoOperativo.telefono.replace(/\s/g, '')}`}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-panel-2 px-3.5 py-2.5 text-[14px] transition-colors hover:border-accent/35"
          >
            <Phone className="h-3.5 w-3.5 text-accent" />
            {viaje.contactoOperativo.nombre} · {viaje.contactoOperativo.telefono}
          </a>
        </div>
        <p className="mt-2 text-[13px] text-ink-faint">
          Contacto inventado.
        </p>
      </Panel>

      {/* Incidentes del viaje */}
      {incidentes.length > 0 && (
        <Panel className="p-4">
          <h2 className="mb-3 text-[13px] font-medium text-ink-faint">
            Incidentes informados
          </h2>
          <ul className="space-y-3">
            {incidentes.map((i) => (
              <li key={i.id} className="rounded-lg border border-line bg-fondo-alt px-3.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-medium">{i.tipo}</span>
                  <Badge tono={i.estado === 'Abierto' ? 'danger' : 'ok'}>{i.estado}</Badge>
                </div>
                <p className="mt-1 text-[13.5px] text-ink-soft">{i.comentario}</p>
                <p className="mt-1 text-[13px] text-ink-faint">{fechaHora(i.fecha)}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {/* Documentos */}
      <Panel className="p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-medium text-ink-faint">
            Documentación
          </h2>
          {!cerrado && (
            <Button
              tamanio="sm"
              onClick={() =>
                setSubida({
                  tipo: 'Constancia de retiro',
                  titulo: 'Cargar documento',
                  descripcion: 'Constancia de retiro u otro documento del viaje.',
                })
              }
            >
              <Camera className="h-3.5 w-3.5" />
              Agregar
            </Button>
          )}
        </div>
        {documentos.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-3.5 py-6 text-center text-[14px] text-ink-faint">
            Todavía no cargaste documentos en este viaje.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {documentos.map((d) => (
              <DocumentoTarjeta key={d.id} doc={d} onClick={() => setDocVisor(d.id)} />
            ))}
          </div>
        )}
      </Panel>

      {/* Estados recorridos */}
      <Panel className="p-4">
        <h2 className="mb-3 text-[13px] font-medium text-ink-faint">
          Estados del viaje
        </h2>
        <ol className="space-y-2.5">
          {FLUJO_VIAJE.map((paso, i) => {
            const completado = indiceActual >= 0 && i <= indiceActual
            return (
              <li key={paso} className="flex items-center gap-2.5">
                <span
                  className={cx(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2',
                    completado ? 'border-accent bg-accent' : 'border-line-soft',
                  )}
                />
                <span className={cx('text-[14px]', completado ? 'text-ink' : 'text-ink-faint')}>
                  {paso}
                </span>
              </li>
            )
          })}
        </ol>
      </Panel>

      {/* --- Modales --- */}
      <SubidaDocumento
        abierto={cargaAbierta}
        onClose={() => setCargaAbierta(false)}
        onConfirmar={confirmarCarga}
        viaje={viaje}
        tipo="Remito"
        titulo="Confirmar la carga"
        descripcion="Indicá la cantidad y adjuntá el remito."
        etiquetaConfirmar="Confirmar carga"
        extra={
          <Campo etiqueta="Cantidad de bultos o pallets">
            {(id2) => (
              <Input
                id={id2}
                type="number"
                min={0}
                inputMode="numeric"
                value={bultos}
                onChange={(e) => setBultos(e.target.value)}
                placeholder="Ej.: 18"
              />
            )}
          </Campo>
        }
      />

      <SubidaDocumento
        abierto={!!subida}
        onClose={() => setSubida(null)}
        onConfirmar={confirmarSubida}
        viaje={viaje}
        tipo={subida?.tipo ?? 'Remito'}
        titulo={subida?.titulo ?? ''}
        descripcion={subida?.descripcion}
      />

      <Modal
        abierto={incidenteAbierto}
        onClose={() => setIncidenteAbierto(false)}
        titulo="Informar un incidente"
        descripcion="La oficina lo ve al instante en el panel de administración."
        ancho="sm"
        pie={
          <>
            <Button onClick={() => setIncidenteAbierto(false)}>Cancelar</Button>
            <Button variante="peligro" onClick={guardarIncidente} disabled={!comentarioInc.trim()}>
              Informar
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
          <Campo etiqueta="Comentario" requerido>
            {(id2) => (
              <Textarea
                id={id2}
                rows={4}
                value={comentarioInc}
                onChange={(e) => setComentarioInc(e.target.value)}
                placeholder="Contá qué pasó y dónde estás."
              />
            )}
          </Campo>
          <FotoIncidente valor={fotoInc} onChange={setFotoInc} />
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

/* ---------------- Foto opcional del incidente ---------------- */

function FotoIncidente({
  valor,
  onChange,
}: {
  valor: string | null
  onChange: (v: string | null) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div>
      <p className="mb-1.5 text-[14px] font-medium text-ink-soft">Fotografía (opcional)</p>
      {valor ? (
        <div className="relative overflow-hidden rounded-xl border border-line">
          <img src={valor} alt="Foto del incidente" className="max-h-52 w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 cursor-pointer rounded-full bg-ink text-white px-2.5 py-1 text-[12.5px]"
          >
            Quitar
          </button>
        </div>
      ) : (
        <Button className="w-full" onClick={() => input.current?.click()}>
          <Camera className="h-4 w-4" />
          Adjuntar foto
        </Button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (file) onChange(await archivoAPreview(file))
        }}
      />
      <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-faint">
        <FileText className="h-3 w-3" />
        Se guarda solo en este dispositivo.
      </p>
    </div>
  )
}
