import { ahoraIso } from '@/lib/reloj'
import { useRef, useState, type ReactNode } from 'react'
import { Camera, Image as ImageIcon, X } from 'lucide-react'
import type { TipoDocumento, Viaje } from '@/store/types'
import { archivoAPreview } from '@/lib/imagen'
import { fechaHora } from '@/lib/format'
import { Button, Dato, cx } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'

/**
 * Carga de un documento desde el celular: sacar foto o elegir un archivo.
 * La vista previa se guarda reducida en localStorage.
 */
export function SubidaDocumento({
  abierto,
  onClose,
  onConfirmar,
  viaje,
  tipo,
  titulo,
  descripcion,
  extra,
  etiquetaConfirmar = 'Confirmar',
}: {
  abierto: boolean
  onClose: () => void
  onConfirmar: (preview: string | null) => void
  viaje: Viaje
  tipo: TipoDocumento
  titulo: string
  descripcion?: string
  /** Campos adicionales del paso (por ejemplo, la cantidad de bultos). */
  extra?: ReactNode
  etiquetaConfirmar?: string
}) {
  const [preview, setPreview] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputCamara = useRef<HTMLInputElement>(null)
  const inputArchivo = useRef<HTMLInputElement>(null)
  const [momento] = useState(() => ahoraIso())

  async function elegir(file: File | undefined) {
    if (!file) return
    setError(null)
    setCargando(true)
    try {
      setPreview(await archivoAPreview(file))
    } catch {
      setError('No se pudo procesar la imagen. Probá con otro archivo.')
    } finally {
      setCargando(false)
    }
  }

  function cerrar() {
    setPreview(null)
    setError(null)
    onClose()
  }

  return (
    <Modal
      abierto={abierto}
      onClose={cerrar}
      titulo={titulo}
      descripcion={descripcion}
      ancho="sm"
      pie={
        <>
          <Button onClick={cerrar}>Cancelar</Button>
          <Button
            variante="primario"
            onClick={() => {
              onConfirmar(preview)
              setPreview(null)
            }}
            disabled={cargando}
          >
            {etiquetaConfirmar}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {extra}
        <div
          className={cx(
            'relative flex min-h-44 items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-fondo-alt',
            preview && 'border-solid',
          )}
        >
          {preview ? (
            <>
              <img src={preview} alt="Vista previa del documento" className="max-h-72 w-auto" />
              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Quitar imagen"
                className="absolute top-2 right-2 cursor-pointer rounded-full bg-ink/45 p-1.5 text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <p className="px-6 py-8 text-center text-[14px] text-ink-faint">
              {cargando ? 'Procesando la imagen…' : 'Todavía no adjuntaste una imagen.'}
            </p>
          )}
        </div>

        {error && <p className="text-[13.5px] text-danger">{error}</p>}

        <div className="grid grid-cols-2 gap-2.5">
          <Button onClick={() => inputCamara.current?.click()} tamanio="lg">
            <Camera className="h-4 w-4" />
            Fotografiar
          </Button>
          <Button onClick={() => inputArchivo.current?.click()} tamanio="lg">
            <ImageIcon className="h-4 w-4" />
            Elegir archivo
          </Button>
        </div>

        <input
          ref={inputCamara}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => elegir(e.target.files?.[0])}
        />
        <input
          ref={inputArchivo}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => elegir(e.target.files?.[0])}
        />

        <dl className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-fondo-alt px-3.5 py-3">
          <Dato etiqueta="Tipo de documento">{tipo}</Dato>
          <Dato etiqueta="Fecha y hora">{fechaHora(momento)}</Dato>
          <Dato etiqueta="Viaje relacionado" className="col-span-2">
            {viaje.codigo}, {viaje.cliente}
          </Dato>
        </dl>

        <p className="text-[13px] text-ink-faint">
          Podés confirmar sin adjuntar imagen: en ese caso queda registrado el documento sin archivo.
          En el prototipo la imagen se guarda solo en este dispositivo.
        </p>
      </div>
    </Modal>
  )
}
