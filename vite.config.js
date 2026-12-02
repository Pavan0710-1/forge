import { defineConfig } from 'vite';
import { routes } from './src/content.mjs';
import { basePath } from './scripts/base-path.mjs';

export default defineConfig({
  base: basePath,
  plugins: [{
    name: 'forge-static-route-preview',
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url, 'http://localhost');
        const route = url.pathname.startsWith(basePath)
          ? url.pathname.slice(basePath.length - 1)
          : null;
        if (route && route !== '/' && Object.hasOwn(routes, route)) {
          request.url = url.pathname + '/' + url.search;
        }
        next();
      });
    },
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three/build/three.core.js')) return 'three-core';
        },
      },
    },
  },
});
