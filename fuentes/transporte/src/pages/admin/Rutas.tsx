import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useDemo, nuevoId } from '@/store/DemoStore'
import type { EstadoRuta, Ruta, TipoNovedad } from '@/store/types'
import { fecha, relativo } from '@/lib/format'
import { ahoraIso } from '@/lib/reloj'
import { metros, rutaDeViaje } from '@/lib/geo'
import type { Tono } from '@/lib/estados'
import { Mapa } from '@/components/Mapa'
import { Badge, Button, Panel, cx } from '@/components/ui/primitives'
import { Campo, Input, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { BadgeViaje, PageHeader } from '@/components/admin/comunes'

export const TONO_RUTA: Record<EstadoRuta, Tono> = { Normal: 'ok', 'Con precaución': 'warn', Cortada: 'danger' }
const TIPOS: TipoNovedad[] = ['Obstrucción', 'Obra', 'Estado del camino', 'Altura o peso', 'Observación']

export default function Rutas() {
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const r = state.rutas.find((x) => x.id === params.get('ruta')) ?? state.rutas[0]
  const [cargar, setCargar] = useState(false)
  const elegir = (id: string) => setParams({ ruta: id }, { replace: true })
  const viajes = state.viajes.filter((v) => rutaDeViaje(state, v)?.id === r.id && v.estado !== 'Entregado' && v.estado !== 'Cancelado')

  return (
    <div className="anim-in">
      <PageHeader titulo="Rutas" descripcion="Cómo está cada camino, qué camión pasa y qué contó el último que lo hizo." acciones={<Button variante="primario" onClick={() => setCargar(true)}><Plus className="h-4 w-4" />Cargar novedad</Button>} />
      <div className="mb-4 lg:hidden">
        <Select aria-label="Elegir ruta" value={r.id} onChange={(e) => elegir(e.target.value)} className="min-h-12 text-[17px]">{state.rutas.map((x) => <option key={x.id} value={x.id}>{x.puntas.join(' a ')}: {x.estado}</option>)}</Select>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)_390px]">
        <Panel className="hidden overflow-hidden lg:block">
          <ul>
            {state.rutas.map((x) => (
              <li key={x.id} className="border-b border-line-soft last:border-0">
                <button type="button" onClick={() => elegir(x.id)} aria-pressed={x.id === r.id} className={cx('block w-full px-4 py-3 text-left hover:bg-hover', x.id === r.id && 'bg-fondo-alt shadow-[inset_4px_0_0_var(--color-marca)]')}>
                  <strong className="block text-[16px] leading-tight">{x.puntas.join(' a ')}</strong>
                  <span className="mt-1.5 flex items-center justify-between gap-2 text-[14px] text-ink-soft">{x.km} km <Badge tono={TONO_RUTA[x.estado]}>{x.estado}</Badge></span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="panel bg-[#e3e8e6] p-2"><Mapa rutas={state.rutas} elegida={r.id} onRuta={elegir} className="mx-auto block max-h-[620px] w-full" /></div>
        <Panel>
          <div className="px-5 pt-5 pb-4">
            <div className="flex items-start justify-between gap-3"><h2 className="text-[22px] leading-tight font-bold">{r.puntas.join(' a ')}</h2><Badge tono={TONO_RUTA[r.estado]}>{r.estado}</Badge></div>
            <p className="mt-1 text-[15px] text-ink-soft">{r.por}. {r.km} km, unas {r.horas}.</p>
            <Restricciones r={r} />
            <p className="mt-3 text-[15px]">{r.acceso}</p>
          </div>
          {viajes.length > 0 && (
            <div className="border-t border-line px-5 py-3">
              <h3 className="mb-1 font-bold">Viajes por esta ruta</h3>
              {viajes.map((v) => <Link key={v.id} to={`/admin/viajes/${v.id}`} className="flex min-h-11 items-center justify-between gap-3 hover:underline"><span className="font-mono">{v.codigo}</span><span className="min-w-0 flex-1 truncate text-ink-soft">{v.cliente}</span><BadgeViaje estado={v.estado} /></Link>)}
            </div>
          )}
          <Novedades r={r} />
        </Panel>
      </div>
      {cargar && <CargarNovedad r={r} quien={state.conductores[0].nombre} oficina onClose={() => setCargar(false)} />}
    </div>
  )
}

/** Alto máximo de la ruta y qué camiones propios quedan afuera. */
export function Restricciones({ r }: { r: Ruta }) {
  const { state } = useDemo()
  const no = r.altoMax ? state.vehiculos.filter((v) => v.altoM > r.altoMax!) : []
  return (
    <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line">
      <div className="bg-panel px-3 py-2.5"><dt className="text-[14px] text-ink-soft">Alto máximo</dt><dd className="text-[20px] font-bold">{r.altoMax ? metros(r.altoMax) : 'Sin límite'}</dd></div>
      <div className="bg-panel px-3 py-2.5"><dt className="text-[14px] text-ink-soft">Peso máximo</dt><dd className="text-[20px] font-bold">{r.pesoMax}</dd></div>
      {r.altoMax && <div className="col-span-2 bg-panel px-3 py-2.5 text-[15px]"><dt className="sr-only">Camiones que no pasan</dt><dd>En {r.altoDonde}. {no.length ? <>No {no.length === 1 ? 'pasa' : 'pasan'}: <span className="font-mono text-danger">{no.map((v) => v.matricula).join(', ')}</span></> : 'Pasan todos tus camiones.'}</dd></div>}
    </dl>
  )
}

export function Novedades({ r, max = 9 }: { r: Ruta; max?: number }) {
  const { mutar } = useDemo()
  const cerrar = (id: string) => mutar((s) => ({ ...s, rutas: s.rutas.map((x) => {
    if (x.id !== r.id) return x
    const novedades = x.novedades.map((n) => (n.id === id ? { ...n, vigente: false } : n))
    return { ...x, novedades, estado: novedades.some((n) => n.vigente && n.tipo !== 'Altura o peso') ? x.estado : 'Normal' }
  }) }), { tipo: 'Novedad en ruta', descripcion: `${r.puntas.join(' a ')}: se dio por resuelta una novedad`, responsable: 'Oficina', viajeId: null, solicitudId: null, vehiculoId: null })
  return (
    <div className="border-t border-line px-5 py-4">
      <h3 className="mb-2 font-bold">Lo que contaron los conductores</h3>
      <ul className="space-y-3">
        {r.novedades.slice(0, max).map((n) => (
          <li key={n.id} className={cx('border-l-[3px] pl-3', n.vigente ? 'border-warn' : 'border-line')}>
            <p className="text-[15px]"><strong>{n.lugar}.</strong> {n.texto}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[14px] text-ink-soft">{n.autor}, {relativo(n.fecha)} <span className="sr-only">{fecha(n.fecha)}</span>{n.vigente && <button type="button" onClick={() => cerrar(n.id)} className="min-h-8 font-semibold text-ink underline underline-offset-4">Ya se resolvió</button>}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function CargarNovedad({ r, quien, oficina, onClose }: { r: Ruta; quien: string; oficina?: boolean; onClose: () => void }) {
  const { state, escenario, mutar } = useDemo()
  const { avisar } = useToast()
  const [tipo, setTipo] = useState<TipoNovedad>('Obstrucción')
  const [lugar, setLugar] = useState('')
  const [texto, setTexto] = useState('')
  const [estado, setEstado] = useState<EstadoRuta>('Con precaución')
  const [alto, setAlto] = useState('')
  const autor = oficina ? escenario.responsables[0] : quien
  const num = Number(alto.replace(',', '.'))
  const ok = lugar.trim() && texto.trim() && (tipo !== 'Altura o peso' || !alto || (num > 1 && num < 8))
  function guardar() {
    mutar((s) => ({ ...s, rutas: s.rutas.map((x) => (x.id !== r.id ? x : {
      ...x, estado: tipo === 'Observación' || tipo === 'Altura o peso' ? x.estado : estado,
      ...(tipo === 'Altura o peso' && num ? { altoMax: num, altoDonde: lugar.trim() } : {}),
      novedades: [{ id: nuevoId('nv'), fecha: ahoraIso(), autor, tipo, lugar: lugar.trim(), texto: texto.trim(), vigente: tipo !== 'Observación' }, ...x.novedades],
    })) }), { tipo: 'Novedad en ruta', descripcion: `${r.puntas.join(' a ')}: ${lugar.trim()}. ${texto.trim()}`, responsable: autor, viajeId: null, solicitudId: null, vehiculoId: null })
    const n = state.viajes.filter((v) => rutaDeViaje(state, v)?.id === r.id && v.estado !== 'Entregado' && v.estado !== 'Cancelado').length
    avisar({ tipo: 'ok', titulo: 'Novedad guardada', detalle: n ? `La ven en ${n === 1 ? 'el viaje' : `los ${n} viajes`} que ${n === 1 ? 'pasa' : 'pasan'} por ahí.` : 'Queda en la ficha de la ruta.' })
    onClose()
  }
  return (
    <Modal abierto onClose={onClose} titulo="Cargar novedad" descripcion={r.puntas.join(' a ')} ancho="sm" pie={<><Button onClick={onClose}>Cancelar</Button><Button variante="primario" onClick={guardar} disabled={!ok}>Guardar</Button></>}>
      <div className="space-y-4">
        <Campo etiqueta="Qué pasa">{(id) => <Select id={id} value={tipo} onChange={(e) => setTipo(e.target.value as TipoNovedad)}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</Select>}</Campo>
        <Campo etiqueta="Dónde" requerido>{(id) => <Input id={id} value={lugar} onChange={(e) => setLugar(e.target.value)} placeholder="Ej.: ruta 5, km 130" />}</Campo>
        <Campo etiqueta="Contalo en una frase" requerido>{(id) => <Textarea id={id} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ej.: rama caída sobre la mano derecha" />}</Campo>
        {tipo === 'Altura o peso' && <Campo etiqueta="Alto máximo, en metros">{(id) => <Input id={id} inputMode="decimal" value={alto} onChange={(e) => setAlto(e.target.value)} placeholder="Ej.: 3,80" />}</Campo>}
        {tipo !== 'Observación' && tipo !== 'Altura o peso' && <Campo etiqueta="Cómo queda la ruta">{(id) => <Select id={id} value={estado} onChange={(e) => setEstado(e.target.value as EstadoRuta)}><option>Con precaución</option><option>Cortada</option></Select>}</Campo>}
      </div>
    </Modal>
  )
}
