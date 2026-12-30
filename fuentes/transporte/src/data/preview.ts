/**
 * Vistas previas simuladas de documentos.
 *
 * En el prototipo no hay archivos reales: se generan imágenes SVG embebidas
 * que representan el documento. Cuando el conductor saca una foto desde el
 * celular, en cambio, se guarda la imagen real reducida en localStorage.
 */

const PALETA: Record<string, [string, string]> = {
  doc: ['#dfe1dc', '#2b4552'],
  foto: ['#3b4146', '#9fb0b8'],
  incidente: ['#ead9d5', '#a3231b'],
}

function svg(inner: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400">${inner}</svg>`,
  )}`
}

/** Documento tipo remito / comprobante: hoja con líneas y sello. */
export function previewDocumento(titulo: string, subtitulo: string, variante: keyof typeof PALETA = 'doc') {
  const [bg, ac] = PALETA[variante]
  const lineas = Array.from({ length: 9 })
    .map((_, i) => {
      const y = 150 + i * 22
      const w = i % 3 === 0 ? 210 : i % 3 === 1 ? 250 : 170
      return `<rect x="35" y="${y}" width="${w}" height="7" rx="3.5" fill="#20221f" opacity="${0.16 + (i % 3) * 0.05}"/>`
    })
    .join('')
  return svg(`
    <rect width="320" height="400" fill="${bg}"/>
    <rect x="18" y="18" width="284" height="364" rx="3" fill="#fffef9"/>
    <rect x="18" y="18" width="284" height="364" rx="3" fill="none" stroke="${ac}" stroke-opacity="0.35"/>
    <rect x="35" y="46" width="46" height="46" rx="8" fill="${ac}" opacity="0.22"/>
    <path d="M46 69h24M46 61h24M46 77h16" stroke="${ac}" stroke-width="3" stroke-linecap="round"/>
    <text x="95" y="68" fill="#20221f" font-family="Helvetica,Arial" font-size="17" font-weight="700">${titulo}</text>
    <text x="95" y="88" fill="#565b55" font-family="Helvetica,Arial" font-size="12">${subtitulo}</text>
    <rect x="35" y="112" width="250" height="1" fill="${ac}" opacity="0.3"/>
    ${lineas}
    <circle cx="243" cy="335" r="38" fill="none" stroke="${ac}" stroke-opacity="0.5" stroke-width="2"/>
    <text x="243" y="332" fill="${ac}" font-family="Helvetica,Arial" font-size="10" font-weight="700" text-anchor="middle" opacity="0.85">PAPEL DE</text>
    <text x="243" y="346" fill="${ac}" font-family="Helvetica,Arial" font-size="10" font-weight="700" text-anchor="middle" opacity="0.85">EJEMPLO</text>
  `)
}

/** Foto de carga simulada: pallets dentro de una caja de camión. */
export function previewFoto(titulo: string) {
  const [bg, ac] = PALETA.foto
  const pallets = [
    [40, 250, 70, 90],
    [118, 232, 76, 108],
    [202, 262, 66, 78],
  ]
    .map(
      ([x, y, w, h]) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#c9a227" opacity="0.5"/>
         <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="#e8c65a" stroke-opacity="0.55"/>
         <rect x="${x}" y="${y + h - 14}" width="${w}" height="14" fill="#8b6b18" opacity="0.6"/>`,
    )
    .join('')
  return svg(`
    <rect width="320" height="400" fill="${bg}"/>
    <rect x="0" y="0" width="320" height="230" fill="#596066"/>
    <path d="M0 230h320" stroke="${ac}" stroke-opacity="0.35"/>
    <rect x="24" y="40" width="272" height="170" rx="6" fill="#23282c" stroke="${ac}" stroke-opacity="0.25"/>
    <path d="M24 125h272M160 40v170" stroke="${ac}" stroke-opacity="0.15"/>
    ${pallets}
    <rect x="0" y="340" width="320" height="60" fill="#000000" opacity="0.55"/>
    <text x="20" y="366" fill="#f1f5f9" font-family="Helvetica,Arial" font-size="13" font-weight="700">${titulo}</text>
    <text x="20" y="384" fill="#a8b2c7" font-family="Helvetica,Arial" font-size="11">Imagen de ejemplo</text>
  `)
}
