import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { ciudadDe } from '@/lib/geo'
import { useDemo } from '@/store/DemoStore'
import type { TipoDocumento } from '@/store/types'
import { Button, EmptyState, Panel } from '@/components/ui/primitives'
import { Buscador, Campo, Select, Input } from '@/components/ui/forms'
import { DocumentoTarjeta, VisorDocumento } from '@/components/DocumentoVista'
import { PageHeader } from '@/components/admin/comunes'

const TIPOS: TipoDocumento[] = [
  'Remito',
  'Foto de carga',
  'Constancia de retiro',
  'Comprobante de entrega',
  'Documento del vehículo',
  'Documento del conductor',
  'Reporte de incidente',
]

export default function Documentos() {
  const { state, agregarDocumento, mutar } = useDemo()
  const { avisar } = useToast()
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState<TipoDocumento | ''>('')
  const [viajeId, setViajeId] = useState('')
  const [cliente, setCliente] = useState('')
  const [vehiculoId, setVehiculoId] = useState('')
  const [desde, setDesde] = useState('')
  const [visor, setVisor] = useState<string | null>(null)

  const clientes = useMemo(
    () => [...new Set(state.viajes.map((v) => v.cliente))].sort(),
    [state.viajes],
  )

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return state.documentos
      .filter((d) => (tipo ? d.tipo === tipo : true))
      .filter((d) => (viajeId ? d.viajeId === viajeId : true))
      .filter((d) => (cliente ? d.cliente === cliente : true))
      .filter((d) => (vehiculoId ? d.vehiculoId === vehiculoId : true))
      .filter((d) => (desde ? +new Date(d.fecha) >= +new Date(desde) : true))
      .filter((d) => (q ? [d.nombre, d.subidoPor, d.cliente ?? ''].join(' ').toLowerCase().includes(q) : true))
      .sort((a, b) => +new Date(b.fecha) - +new Date(a.fecha))
  }, [state.documentos, busqueda, tipo, viajeId, cliente, vehiculoId, desde])

  const hayFiltros = !!(busqueda || tipo || viajeId || cliente || vehiculoId || desde)

  function limpiar() {
    setBusqueda('')
    setTipo('')
    setViajeId('')
    setCliente('')
    setVehiculoId('')
    setDesde('')
  }

  function archivar(id: string) {
    const m = state.bandeja.find((x) => x.id === id)!
    const v = state.viajes.find((x) => x.id === m.viajeId)!
    agregarDocumento({ tipo: 'Remito', nombre: `Remito ${m.numero}, ${v.codigo}`, viajeId: v.id, preview: m.preview, simulado: true, subidoPor: state.conductores.find((c) => c.id === m.conductorId)?.nombre })
    mutar((s) => ({ ...s, bandeja: s.bandeja.filter((x) => x.id !== id) }))
    avisar({ tipo: 'ok', titulo: `Remito ${m.numero} guardado`, detalle: `En el viaje ${v.codigo} y en la carpeta de ${v.cliente}.` })
  }

  const docSeleccionado = state.documentos.find((d) => d.id === visor) ?? null
  const viajeDelDoc = state.viajes.find((v) => v.id === docSeleccionado?.viajeId)

  return (
    <div className="anim-in">
      <PageHeader
        titulo="Remitos y papeles"
        descripcion="Lo que mandan los conductores queda guardado por cliente, por viaje y por camión."
      />

      {state.bandeja.length > 0 && (
        <Panel className="mb-5">
          <h2 className="px-5 pt-4 text-[18px] font-bold">Llegaron por WhatsApp</h2>
          <ul className="grid gap-x-5 px-5 pb-2 lg:grid-cols-2">
            {state.bandeja.map((m) => {
              const v = state.viajes.find((x) => x.id === m.viajeId)!
              const c = state.conductores.find((x) => x.id === m.conductorId)!
              return (
                <li key={m.id} className="flex gap-4 py-3">
                  <img src={m.preview} alt={`Foto del remito ${m.numero}`} className="h-36 rounded border border-line" />
                  <div className="min-w-0">
                    <p className="text-[14.5px] text-ink-soft">{c.nombre}, {m.hora}</p>
                    <p className="mt-0.5 text-[17px] font-bold">Remito {m.numero}</p>
                    <p className="text-[15px]">{v.cliente}<span className="block text-ink-soft">Viaje <span className="font-mono">{v.codigo}</span>, a {ciudadDe(v.destino)}</span></p>
                    <Button variante="primario" className="mt-2.5" onClick={() => archivar(m.id)}>Guardar en el viaje</Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </Panel>
      )}

      <Panel className="mb-5 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <Buscador
            valor={busqueda}
            onChange={setBusqueda}
            placeholder="Buscar documento…"
            className="sm:col-span-2 lg:col-span-3 xl:col-span-2"
          />
          <Campo etiqueta="Tipo">
            {(id) => (
              <Select id={id} value={tipo} onChange={(e) => setTipo(e.target.value as TipoDocumento | '')}>
                <option value="">Todos</option>
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Viaje">
            {(id) => (
              <Select id={id} value={viajeId} onChange={(e) => setViajeId(e.target.value)}>
                <option value="">Todos</option>
                {state.viajes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.codigo}, {v.cliente}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Cliente">
            {(id) => (
              <Select id={id} value={cliente} onChange={(e) => setCliente(e.target.value)}>
                <option value="">Todos</option>
                {clientes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Vehículo">
            {(id) => (
              <Select id={id} value={vehiculoId} onChange={(e) => setVehiculoId(e.target.value)}>
                <option value="">Todos</option>
                {state.vehiculos.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.matricula}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
          <Campo etiqueta="Desde">
            {(id) => (
              <Input id={id} type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
            )}
          </Campo>
        </div>
        {hayFiltros && (
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-[13.5px] text-ink-soft">
              {filtrados.length} documento{filtrados.length === 1 ? '' : 's'} encontrado
              {filtrados.length === 1 ? '' : 's'}.
            </p>
            <Button tamanio="sm" onClick={limpiar}>
              Limpiar filtros
            </Button>
          </div>
        )}
      </Panel>

      {filtrados.length === 0 ? (
        <Panel>
          <EmptyState
            titulo="No hay documentos con esos filtros"
            descripcion="Cambiá el tipo, el viaje o la fecha para ver otros documentos."
            icono={<Search className="h-5 w-5" />}
            accion={<Button onClick={limpiar}>Limpiar filtros</Button>}
          />
        </Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtrados.map((d) => {
            const viaje = state.viajes.find((v) => v.id === d.viajeId)
            const vehiculo = state.vehiculos.find((v) => v.id === d.vehiculoId)
            const contexto = viaje
              ? `${viaje.codigo} · ${d.cliente ?? viaje.cliente}`
              : vehiculo
                ? `Vehículo ${vehiculo.matricula}`
                : (state.conductores.find((c) => c.id === d.conductorId)?.nombre ?? undefined)
            return (
              <DocumentoTarjeta key={d.id} doc={d} contexto={contexto} onClick={() => setVisor(d.id)} />
            )
          })}
        </div>
      )}


      <VisorDocumento
        doc={docSeleccionado}
        contexto={
          viajeDelDoc
            ? `Viaje ${viajeDelDoc.codigo}, ${viajeDelDoc.cliente}`
            : (docSeleccionado?.cliente ?? undefined)
        }
        onClose={() => setVisor(null)}
      />
    </div>
  )
}
