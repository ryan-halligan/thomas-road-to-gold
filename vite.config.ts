import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'road-to-gold-offline-assets',
      apply: 'build',
      // Vite has copied public/ and assigned final chunk names at this point.
      writeBundle({ dir }, bundle) {
        const assets = Object.keys(bundle).filter(name => /\.(js|css)$/.test(name));
        for (const folder of ['assets/intro', 'assets/portraits']) {
          for (const file of readdirSync(join(dir!, folder)).sort()) {
            if (/\.jpg$/i.test(file)) assets.push(folder + '/' + file);
          }
        }
        const worker = join(dir!, 'sw.js');
        const template = readFileSync(worker, 'utf8');
        writeFileSync(worker, template.replace('/* BUILD_ASSETS */', JSON.stringify(assets).slice(1, -1)));
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/')) return 'vendor';
        },
      },
    },
  },
});
