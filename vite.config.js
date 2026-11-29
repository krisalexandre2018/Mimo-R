import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const paginas = ['index', 'brinquedos', 'recreacao', 'reformas', 'galeria', 'contato'];

export default defineConfig({
  build: {
    rollupOptions: {
      input: Object.fromEntries(paginas.map((p) => [p, resolve(__dirname, `${p}.html`)])),
    },
  },
});
