# Handoff — Campaña del sorteo del mate (Hecho con el Alma)

Verificado el 10/12/2026 por Claude Code; modo campaña agregado y verificado el 11/12/2026. Este archivo documenta los recursos que usa el anuncio. **No** contiene credenciales.

Campaña ya creada en Meta Ads por ChatGPT, en pausa. No se modificó:
- Campaña `120250522478750423`
- Conjunto de anuncios `120250522480560423` (US$30 total, público consumidor en Uruguay, cierre previsto el 19/12/2026)

## 1. Landing definitiva (verificada)

**URL para el anuncio:**
`https://links.hechoconelalma.shop/hechoconelalma?utm_source=meta&utm_medium=paid&utm_campaign=sorteo-mate-2026`

- `https://links.hechoconelalma.shop` redirige a `/hechoconelalma` (HTTP 200).
- Bloque del sorteo arriba de todo: foto del mate, «Sorteo del mate artesanal», cierre el 20/12/2026.
- El bloque se oculta solo el 20/12/2026 a las 23:59 (hora de Uruguay). El anuncio termina antes, el 19/12.
- **Modo campaña (11/12/2026):** si la URL trae `utm_campaign=sorteo-mate-2026` y el sorteo sigue vigente, la página muestra **solo** el bloque del sorteo con sus dos botones («Participar del sorteo» y «Descubrir otras piezas»). Así la persona que viene del anuncio no se distrae.
  - **El link del anuncio debe incluir `utm_campaign=sorteo-mate-2026`**. Los demás UTM pueden variar.
  - Sin ese parámetro (por ejemplo, desde la bio de Instagram) se ve la página completa: piezas, artistas, historias, registro, Instagram y WhatsApp de la marca (+598 92 391 032).
- Código: `src/pages/hechoconelalma.astro`. Textos y links: `src/data/hechoconelalma.json`.

## 2. Foto del mate para el anuncio

Es la foto real original que envió Claudia (archivo `mate-w03`). Es la misma toma que usan la landing y la portada del carrusel oficial. Se publicó sin metadatos (EXIF/GPS).

| Uso | URL pública | Tamaño |
|---|---|---|
| Original (3:4) | `https://links.hechoconelalma.shop/hechoconelalma/mate-sorteo-original.jpg` | 1200 × 1600, JPG |
| Feed 4:5 (recomendada para el anuncio) | `https://links.hechoconelalma.shop/hechoconelalma/mate-sorteo-4x5.jpg` | 1080 × 1350, JPG |

No usar imágenes generadas con IA para el mate. La publicación oficial de Instagram tiene la etiqueta «Contenido generado con IA»; el anuncio debe usar estas fotos reales.

## 3. Botones (verificados)

| Botón | Destino | Resultado |
|---|---|---|
| «Participar del sorteo» | `https://www.instagram.com/p/DgkI3c_nxIt/` | Carrusel oficial del sorteo, 3 imágenes, publicado por @hechoconelalma.uy el 5/12/2026 |
| «Descubrir otras piezas» | `https://www.hechoconelalma.shop/?utm_source=meta&utm_medium=paid&utm_campaign=sorteo-mate-2026&utm_content=landing-links#galeria` | HTTP 200; abre la vista «Obras disponibles» (catálogo) |

## 4. Pixel y eventos

- **Pixel / conjunto de datos:** «Hecho con el Alma - Web», ID `1638346774143215`.
  - Pertenece al portafolio Hecho con el Alma (`4324582664466932`).
  - Está conectado a la cuenta publicitaria `2102591413758616`.
  - La API de Conversiones automática quedó desactivada.
- **Instalado en la landing** (`seo.pixelMeta` en el JSON).
- **Prueba:** clics simulados en Chrome. Todas las solicitudes a `facebook.com/tr` respondieron HTTP 200.

| Evento | Cuándo se dispara | Tipo |
|---|---|---|
| `PageView` | Al cargar la landing | Estándar |
| `sorteo_visto` | Cuando el bloque del sorteo está visible | Personalizado |
| `sorteo_participar` | Clic en «Participar del sorteo» | Personalizado |
| `sorteo_descubrir_piezas` | Clic en «Descubrir otras piezas» | Personalizado |
| `SubscribedButtonClick` | Clic en cualquiera de los dos botones | Automático de Meta |

Para optimizar o reportar el anuncio se puede usar este Pixel. La campaña no requiere modificarse para eso.

## 5. Problemas detectados y correcciones

1. **No había Pixel en el portafolio ni en la landing.** Se creó el Pixel, se instaló en la landing y se probó (ver punto 4).
2. **No había una URL pública de la foto original del mate.** Se publicó el original y una versión 4:5 en el dominio de la landing (ver punto 2).
3. **WhatsApp viejo en la landing.** El número anterior se reemplazó por el de la marca en el PR #263, antes de este handoff.
4. **UTM en el catálogo:** `hechoconelalma.shop` borra los parámetros UTM de la barra de direcciones después de cargar. No afecta al anuncio. Para atribuir visitas al catálogo, confirmar que la herramienta de analítica de esa web los lea al cargar la página.
5. **Etiqueta de IA en la publicación oficial:** la publicación del carrusel muestra «Contenido generado con IA». Conviene que el anuncio use la foto real del punto 2.

## Pendientes fuera de este handoff

- Medio de pago de la cuenta publicitaria: lo carga el titular.
- Socias como administradoras del portafolio.
- Activar la campaña: solo con aprobación de Andrés.
