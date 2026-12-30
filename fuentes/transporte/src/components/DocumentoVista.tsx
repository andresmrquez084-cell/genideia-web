import { FileText } from 'lucide-react'
import type { Documento } from '@/store/types'
import { fechaHora } from '@/lib/format'
import { Badge, ChipSimulado, cx } from './ui/primitives'
import { Modal } from './ui/Modal'
import { Dato } from './ui/primitives'

const TONO_DOC: Record<Documento['tipo'], 'accent' | 'info' | 'ok' | 'warn' | 'danger' | 'neutro'> = {
  Remito: 'accent',
  'Foto de carga': 'info',
  'Constancia de retiro': 'info',
  'Comprobante de entrega': 'ok',
  'Documento del vehículo': 'neutro',
  'Documento del conductor': 'neutro',
  'Reporte de incidente': 'danger',
}

export function DocumentoTarjeta({
  doc,
  contexto,
  onClick,
  className,
}: {
  doc: Documento
  contexto?: string
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'panel group flex cursor-pointer flex-col overflow-hidden text-left transition-colors hover:border-accent/35',
        className,
      )}
    >
      <div className="relative aspect-4/3 w-full overflow-hidden bg-fondo-alt">
        {doc.preview ? (
          <img
            src={doc.preview}
            alt={doc.nombre}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-ink-faint">
            <FileText className="h-8 w-8" />
          </span>
        )}
        <span className="absolute top-2 left-2">
          <Badge tono={TONO_DOC[doc.tipo]}>{doc.tipo}</Badge>
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-3.5 py-3">
        <p className="line-clamp-2 text-[14px] font-medium">{doc.nombre}</p>
        {contexto && <p className="text-[13px] text-ink-soft">{contexto}</p>}
        <p className="mt-auto pt-1 text-[13px] text-ink-faint">{fechaHora(doc.fecha)}</p>
      </div>
    </button>
  )
}

export function VisorDocumento({
  doc,
  contexto,
  onClose,
}: {
  doc: Documento | null
  contexto?: string
  onClose: () => void
}) {
  return (
    <Modal abierto={!!doc} onClose={onClose} titulo={doc?.nombre ?? ''} ancho="md">
      {doc && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tono={TONO_DOC[doc.tipo]}>{doc.tipo}</Badge>
            {doc.simulado ? (
              <ChipSimulado texto="Archivo simulado" />
            ) : (
              <ChipSimulado texto="Cargado por vos" />
            )}
          </div>

          {doc.preview ? (
            <img
              src={doc.preview}
              alt={doc.nombre}
              className="mx-auto max-h-[52vh] w-auto rounded-xl border border-line"
            />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-line text-ink-faint">
              <FileText className="h-8 w-8" />
            </div>
          )}

          <dl className="grid gap-4 sm:grid-cols-2">
            <Dato etiqueta="Fecha y hora">{fechaHora(doc.fecha)}</Dato>
            <Dato etiqueta="Cargado por">{doc.subidoPor}</Dato>
            {contexto && (
              <Dato etiqueta="Relacionado con" className="sm:col-span-2">
                {contexto}
              </Dato>
            )}
          </dl>

          <p className="rounded-lg border border-line bg-fondo-alt px-3.5 py-2.5 text-[13.5px] text-ink-soft">
            En el prototipo los archivos se representan con imágenes generadas o con la foto que se
            tomó desde el celular. En una implementación real se almacenan en el servidor de la
            empresa.
          </p>
        </div>
      )}
    </Modal>
  )
}
