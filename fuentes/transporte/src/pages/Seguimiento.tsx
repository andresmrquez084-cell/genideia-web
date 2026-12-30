import { useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useDemo } from '@/store/DemoStore'
import { eventosDeViaje, viajePorCodigo } from '@/store/selectores'
import { resumen } from '@/lib/encomiendas'
import { ESTADOS_EN_CURSO } from '@/lib/estados'
import { fecha, fechaHora } from '@/lib/format'
import { ciudadDe } from '@/lib/geo'
import { Badge, Button, Panel, cx } from '@/components/ui/primitives'
import { TONO_BULTO } from '@/pages/admin/Encomiendas'

/** Consulta del cliente: solo el avance, nada interno. Sirve para un viaje entero o para una encomienda. */
export default function Seguimiento() {
  const { state } = useDemo()
  const desde = (useLocation() as { state?: { codigo?: string } }).state?.codigo ?? ''
  const [codigo, setCodigo] = useState(desde)
  const [consulta, setConsulta] = useState(desde)
  const enc = state.encomiendas.find((e) => e.codigo === consulta.replace(/-\d$/, ''))
  const viaje = viajePorCodigo(state, consulta)
  const buscar = (c: string) => { setCodigo(c); setConsulta(c.trim().toUpperCase()) }

  return (
    <main className="mx-auto w-full max-w-[640px] px-4 pt-7 pb-14">
      <h1 className="text-[28px] leading-tight font-bold">¿Dónde está mi envío?</h1>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); buscar(codigo) }} className="mt-4 flex gap-2">
        <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código" aria-label="Código del envío" className="font-mono h-13 min-w-0 flex-1 rounded-md border-2 border-line bg-panel px-4 text-[20px] uppercase placeholder:normal-case focus:border-ink focus:outline-none" />
        <Button type="submit" variante="primario" tamanio="lg" className="h-13!">Buscar</Button>
      </form>
      <p className="mt-2.5 text-[15px] text-ink-soft">Probá con {['E-7041', 'E-7043', 'V-2402'].map((c, i) => <span key={c}>{i ? (i === 2 ? ' o ' : ', ') : ''}<button type="button" onClick={() => buscar(c)} className="font-mono min-h-8 text-ink underline underline-offset-4">{c}</button></span>)}</p>

      {consulta && !enc && !viaje && <Panel className="mt-6 px-5 py-7"><strong className="text-[18px]">No encontramos {consulta}</strong><p className="mt-1 text-ink-soft">Fijate que esté igual que en tu comprobante.</p></Panel>}

      {enc && (() => {
        const { estado, atras } = resumen(enc)
        const paso = ['En depósito', 'En camión', 'En agencia', 'Entregado'].indexOf(estado)
        const frase = estado === 'Entregado' ? `Lo recibió ${enc.entrega?.recibio}` : estado === 'En agencia' ? `Ya podés retirarlo en ${enc.destino}` : estado === 'En camión' ? `Va en camino a ${enc.destino}` : 'Lo estamos preparando'
        return (
          <Panel className="anim-in mt-6">
            <Cabeza codigo={enc.codigo} frase={frase} sub={`Para ${enc.destinatario}`} />
            <Pasos l={['Recibido', 'En camino', `En ${enc.destino}`, 'Entregado']} i={paso} />
            {atras.length > 0 && <p className="mx-5 mb-4 rounded-md bg-fondo-alt px-4 py-3 text-[15px]">{atras.length === 1 ? 'Un bulto sale' : `${atras.length} bultos salen`} después: sigue en {atras[0].lugar}.</p>}
            <ul className="border-t border-line px-5 py-2">{enc.bultos.map((b) => <li key={b.codigo} className="flex min-h-12 items-center justify-between gap-3 border-b border-line-soft last:border-0"><span>{b.que}<span className="font-mono block text-ink-soft">{b.codigo}</span></span><Badge tono={TONO_BULTO[b.estado]}>{b.estado}</Badge></li>)}</ul>
            <p className="border-t border-line px-5 py-3 text-[14.5px] text-ink-soft">Última novedad: {fechaHora(enc.movimientos[0].fecha)}</p>
          </Panel>
        )
      })()}

      {viaje && (() => {
        const i = viaje.estado === 'Entregado' ? 3 : viaje.estado === 'En destino' ? 2 : ['En tránsito', 'Con incidente'].includes(viaje.estado) ? 1 : 0
        const frase = viaje.estado === 'Cancelado' ? 'Este viaje se canceló' : viaje.estado === 'Con incidente' ? 'Hay una demora y la estamos resolviendo' : i === 3 ? 'Entregado' : i === 2 ? `Llegó a ${ciudadDe(viaje.destino)}` : i === 1 ? `Va en camino a ${ciudadDe(viaje.destino)}` : ESTADOS_EN_CURSO.includes(viaje.estado) ? 'Se está cargando' : 'Está programado'
        const ultimo = eventosDeViaje(state, viaje.id)[0]
        return (
          <Panel className="anim-in mt-6">
            <Cabeza codigo={viaje.codigo} frase={frase} sub={viaje.cliente} />
            {viaje.estado !== 'Cancelado' && <Pasos l={['Programado', 'En camino', 'En destino', 'Entregado']} i={i} />}
            <dl className="grid gap-3 border-t border-line px-5 py-4 text-[15px] sm:grid-cols-2">
              <div><dt className="text-ink-soft">Sale de</dt><dd>{viaje.origen}</dd></div><div><dt className="text-ink-soft">Llega a</dt><dd>{viaje.destino}</dd></div>
              <div><dt className="text-ink-soft">Carga</dt><dd>{viaje.tipoCarga}</dd></div><div><dt className="text-ink-soft">Entrega estimada</dt><dd>{fecha(viaje.fecha)}, {viaje.horaEntregaEstimada}</dd></div>
            </dl>
            {ultimo && <p className="border-t border-line px-5 py-3 text-[14.5px] text-ink-soft">Última novedad: {fechaHora(ultimo.fecha)}</p>}
          </Panel>
        )
      })()}
    </main>
  )
}

const Cabeza = ({ codigo, frase, sub }: { codigo: string; frase: string; sub: string }) => (
  <div className="px-5 pt-5 pb-4"><p className="font-mono text-ink-soft">{codigo}</p><h2 className="mt-0.5 text-[24px] leading-tight font-bold">{frase}</h2><p className="mt-1 text-ink-soft">{sub}</p></div>
)

const Pasos = ({ l, i }: { l: string[]; i: number }) => (
  <ol className="grid grid-cols-4 gap-1.5 px-5 pb-5">{l.map((t, k) => <li key={t} aria-current={k === i ? 'step' : undefined} className={cx('border-t-[6px] pt-2 text-[14px] leading-tight', k <= i ? 'border-marca' : 'border-line', k === i ? 'font-bold' : 'text-ink-soft')}>{t}</li>)}</ol>
)
