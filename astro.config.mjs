// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import versionSistemas from './scripts/version-sistemas.mjs';

// https://astro.build/config
export default defineConfig({
  integrations: [versionSistemas()],
  vite: {
    plugins: [tailwindcss()],
  },
});
