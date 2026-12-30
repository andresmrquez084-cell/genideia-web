import { useRef, useState, type PointerEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ScanLine } from 'lucide-react'
import { useDemo } from '@/store/DemoStore'
import type { Encomienda, EstadoBulto } from '@/store/types'
import { barras, entregar, errorDeCamion, escanear, puestos, resumen } from '@/lib/encomiendas'
import { fechaHora } from '@/lib/format'
import type { Tono } from '@/lib/estados'
import { Badge, Button, Panel, cx } from '@/components/ui/primitives'
import { Buscador, Campo, Input } from '@/components/ui/forms'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { PageHeader } from '@/components/admin/comunes'

export const TONO_BULTO: Record<EstadoBulto, Tono> = { 'En depósito': 'neutro', 'En camión': 'info', 'En agencia': 'warn', Entregado: 'ok' }

export default function Encomiendas() {
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const e = state.encomiendas.find((x) => x.id === params.get('e')) ?? state.encomiendas[0]
  const lista = state.encomiendas.filter((x) => [x.codigo, x.destinatario, x.remitente, x.destino].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div className="anim-in">
      <PageHeader titulo="Encomiendas" descripcion="Cada bulto lleva su código. Se escanea cuando sube, cuando baja y cuando se entrega." />
      <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Panel className="overflow-hidden">
          <div className="p-3"><Buscador valor={q} onChange={setQ} placeholder="Buscar código, nombre o ciudad" /></div>
          <ul className="max-lg:flex max-lg:snap-x max-lg:overflow-x-auto">
            {lista.map((x) => {
              const { estado, atras } = resumen(x)
              return (
                <li key={x.id} className="border-t border-line-soft max-lg:w-[270px] max-lg:shrink-0 max-lg:snap-start max-lg:border-r">
                  <button type="button" onClick={() => setParams({ e: x.id }, { replace: true })} aria-pressed={x.id === e.id} className={cx('block h-full w-full px-4 py-3 text-left hover:bg-hover', x.id === e.id && 'bg-fondo-alt shadow-[inset_4px_0_0_var(--color-marca)]')}>
                    <span className="flex items-center justify-between gap-2"><strong className="truncate text-[16px]">{x.destinatario}</strong><span className="font-mono shrink-0 text-ink-soft">{x.codigo}</span></span>
                    <span className="mt-1 flex items-center justify-between gap-2 text-[14.5px] text-ink-soft"><span className="truncate">{x.destino}, {x.bultos.length} {x.bultos.length === 1 ? 'bulto' : 'bultos'}</span>{atras.length ? <Badge tono="danger">Falta {atras.length}</Badge> : <Badge tono={TONO_BULTO[estado]}>{estado}</Badge>}</span>
                  </button>
                </li>
              )
            })}
            {!lista.length && <li className="border-t border-line-soft px-4 py-6 text-ink-soft">No hay encomiendas con ese dato.</li>}
          </ul>
        </Panel>
        <Ficha key={e.id} e={e} />
      </div>
    </div>
  )
}

function Ficha({ e }: { e: Encomienda }) {
  const { state, mutar } = useDemo()
  const { avisar } = useToast()
  const ps = puestos(state, e)
  const { estado, atras } = resumen(e)
  const bien = ps.find((p) => p.va === e.destino)
  const [pid, setPid] = useState(() => (estado === 'En agencia' || (estado === 'En camión' && !atras.length) ? 'age' : (bien ?? ps[0]).id))
  const p = ps.find((x) => x.id === pid) ?? ps[0]
  const [mal, setMal] = useState<string | null>(null)
  const [firma, setFirma] = useState(false)
  const listo = e.bultos.every((b) => b.estado === 'En agencia')

  function lee(codigo: string) {
    const b = e.bultos.find((x) => x.codigo === codigo)!
    const error = b.estado === 'Entregado' ? 'Ese bulto ya se entregó.' : b.lugar === p.lugar ? 'Ese bulto ya estaba escaneado acá.' : errorDeCamion(e, p)
    setMal(error)
    if (error) return
    mutar((s) => escanear(s, codigo, p), { tipo: 'Bulto escaneado', descripcion: `${codigo} (${b.que}): ${p.texto}`, responsable: p.quien, viajeId: p.va ? p.id : null, solicitudId: null, vehiculoId: null })
    avisar({ tipo: 'ok', titulo: `${codigo} escaneado`, detalle: p.texto })
  }

  return (
    <div className="space-y-5">
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 pb-4">
          <div><h2 className="text-[22px] leading-tight font-bold">{e.destinatario}, {e.destino}</h2><p className="mt-1 text-[15px] text-ink-soft"><span className="font-mono text-ink">{e.codigo}</span>. Manda {e.remitente}. Tel. {e.telefono}</p></div>
          <div className="flex flex-wrap gap-2">
            <Link to="/seguimiento" state={{ codigo: e.codigo }} className="inline-flex min-h-10 items-center rounded-md border border-line px-4 text-[15px] hover:bg-hover">Ver como cliente</Link>
            {!e.entrega && <Button variante={listo ? 'primario' : 'secundario'} disabled={!listo} onClick={() => setFirma(true)}>Entregar</Button>}
          </div>
        </div>
        {!e.entrega && (
          <div className="border-t border-line bg-fondo-alt px-5 py-4">
            <p className="mb-2 flex items-center gap-2 font-bold"><ScanLine className="h-5 w-5" />Dónde estás escaneando</p>
            <div className="flex flex-wrap gap-2">
              {ps.map((x) => <button key={x.id} type="button" onClick={() => { setPid(x.id); setMal(null) }} aria-pressed={x.id === p.id} className={cx('min-h-11 rounded-md border px-3.5 text-left text-[15px]', x.id === p.id ? 'border-ink bg-ink font-semibold text-white' : 'border-line bg-panel hover:border-ink-faint')}>{x.texto}{x.va && <span className="block text-[13.5px] font-normal opacity-80">va a {x.va}</span>}</button>)}
            </div>
            <p role="status" className={cx('mt-3 text-[15px]', mal ? 'font-semibold text-danger' : 'text-ink-soft')}>{mal ?? (listo ? 'Están todos en la agencia. Ya se puede entregar.' : atras.length ? `Falta ${atras.length === 1 ? 'un bulto' : `${atras.length} bultos`}. Tocá su etiqueta para escanearlo.` : 'Tocá la etiqueta de cada bulto para escanearlo.')}</p>
          </div>
        )}
        <ul className="grid gap-4 border-t border-line p-5 sm:grid-cols-2 lg:grid-cols-3">
          {e.bultos.map((b, i) => {
            const { d, w } = barras(b.codigo)
            const falta = atras.includes(b)
            return (
              <li key={b.codigo}>
                <button type="button" data-paso={`bulto-${i + 1}`} onClick={() => lee(b.codigo)} disabled={!!e.entrega} className={cx('block w-full rounded-md border-2 bg-white p-3.5 text-left enabled:hover:border-ink', falta ? 'border-danger' : 'border-line')}>
                  <span className="flex items-baseline justify-between gap-2"><strong className="text-[20px]">{e.destino}</strong><span>{i + 1} de {e.bultos.length}</span></span>
                  <svg viewBox={`0 0 ${w} 1`} preserveAspectRatio="none" className="my-2.5 h-14 w-full" aria-hidden shapeRendering="crispEdges"><path d={d} fill="#111" /></svg>
                  <span className="font-mono block text-[18px]">{b.codigo}</span>
                  <span className="mt-0.5 block text-[15px] text-ink-soft">{b.que}, {b.kg} kg</span>
                  <span className={cx('mt-2.5 block border-t border-line-soft pt-2.5 text-[15px] font-semibold', falta && 'text-danger')}>{b.estado === 'En camión' ? `En camión ${b.lugar}` : b.estado === 'Entregado' ? 'Entregado' : `En ${b.lugar}`}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {e.entrega && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-5 py-4">
            <svg viewBox="0 0 240 60" className="h-16 w-60 border-b border-ink" aria-label={`Firma de ${e.entrega.recibio}`}><path d={e.entrega.firma ?? ''} fill="none" stroke="#1b2f6b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <p><strong>Recibió {e.entrega.recibio}</strong><span className="block text-ink-soft">{fechaHora(e.entrega.fecha)}</span></p>
          </div>
        )}
      </Panel>
      <Panel className="px-5 py-4">
        <h3 className="mb-2 text-[17px] font-bold">Por dónde pasó</h3>
        <ul>{e.movimientos.map((m) => <li key={m.id} className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-3 border-t border-line-soft py-2.5 text-[15px] sm:grid-cols-[110px_minmax(0,1fr)_150px]"><span className="font-mono">{m.bulto}</span><span>{m.texto}<span className="block text-ink-soft">{m.quien}</span></span><span className="text-ink-soft max-sm:col-start-2 sm:text-right">{fechaHora(m.fecha)}</span></li>)}</ul>
      </Panel>
      {firma && <Entrega e={e} onClose={() => setFirma(false)} />}
    </div>
  )
}

function Entrega({ e, onClose }: { e: Encomienda; onClose: () => void }) {
  const { mutar } = useDemo()
  const { avisar } = useToast()
  const [nombre, setNombre] = useState(e.destinatario)
  const [d, setD] = useState('')
  const baja = useRef(false)
  const xy = (ev: PointerEvent<SVGSVGElement>) => { const r = ev.currentTarget.getBoundingClientRect(); return `${(((ev.clientX - r.left) / r.width) * 240).toFixed(1)} ${(((ev.clientY - r.top) / r.height) * 60).toFixed(1)}` }
  function guardar() {
    mutar((s) => entregar(s, e.id, nombre.trim(), d), { tipo: 'Encomienda entregada', descripcion: `${e.codigo}: ${e.bultos.length} ${e.bultos.length === 1 ? 'bulto' : 'bultos'}, recibió ${nombre.trim()}`, responsable: `Agencia ${e.destino}`, viajeId: null, solicitudId: null, vehiculoId: null })
    avisar({ tipo: 'ok', titulo: 'Encomienda entregada', detalle: 'Quedó guardada con la firma.' })
    onClose()
  }
  return (
    <Modal abierto onClose={onClose} titulo={`Entregar ${e.codigo}`} descripcion={`${e.bultos.length} ${e.bultos.length === 1 ? 'bulto' : 'bultos'}, todos en la agencia.`} ancho="sm" pie={<><Button onClick={() => setD('')} disabled={!d}>Borrar firma</Button><Button variante="primario" onClick={guardar} disabled={!nombre.trim() || d.length < 30}>Entregar</Button></>}>
      <div className="space-y-4">
        <Campo etiqueta="Quién recibe">{(id) => <Input id={id} value={nombre} onChange={(ev) => setNombre(ev.target.value)} />}</Campo>
        <div>
          <p className="mb-1.5 text-[14px] font-medium text-ink-soft">Firma: dibujala con el dedo o el mouse</p>
          <svg viewBox="0 0 240 60" preserveAspectRatio="none" className="block aspect-[4/1] w-full touch-none rounded-md border-2 border-line bg-white" role="img" aria-label="Espacio para firmar"
            onPointerDown={(ev) => { ev.currentTarget.setPointerCapture(ev.pointerId); baja.current = true; const p = xy(ev); setD((x) => `${x}M${p}`) }}
            onPointerMove={(ev) => { if (baja.current) { const p = xy(ev); setD((x) => `${x}L${p}`) } }} onPointerUp={() => { baja.current = false }} onPointerCancel={() => { baja.current = false }}>
            <path d={d} fill="none" stroke="#1b2f6b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </Modal>
  )
}
