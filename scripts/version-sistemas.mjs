// Los sistemas de /prototipos/ son archivos sueltos con nombre fijo y el navegador los guarda 4 horas.
// Al compilar, cada script, estilo y captura suma ?v=<huella de su contenido>: si el archivo cambia, cambia la
// dirección y se baja de nuevo. Así nadie mezcla una versión vieja con una nueva.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TAG = /<(?:script|link|img)\b[^>]*>/g;
const REF = /\b(src|href)="((?!https?:|\/\/|data:)[^"?#]+\.(?:js|css|webp))"/g;

export default function versionSistemas() {
  return {
    name: 'version-sistemas',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
        const pages = readdirSync(join(dist, 'prototipos')).map((app) => join(dist, 'prototipos', app, 'index.html'));
        let total = 0;
        for (const page of [...pages, join(dist, 'sistemas/index.html')].filter((p) => existsSync(p))) {
          const html = readFileSync(page, 'utf8').replace(TAG, (tag) => tag.replace(REF, (all, attr, url) => {
            if (url.startsWith('/_astro/')) return all; // Astro ya le pone huella al nombre
            const file = url.startsWith('/') ? join(dist, url) : resolve(dirname(page), url);
            if (!existsSync(file)) { logger.warn(`${page.slice(dist.length)} pide ${url}, que no existe`); return all; }
            total++;
            return `${attr}="${url}?v=${hash(file)}"`;
          }));
          writeFileSync(page, html);
        }
        logger.info(`${total} archivos con versión`);
      },
    },
  };
}
