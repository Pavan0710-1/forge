import { defineConfig } from 'vite';
import { routes } from './src/content.mjs';

export default defineConfig({
  plugins: [{
    name: 'forge-static-route-preview',
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url, 'http://localhost');
        if (url.pathname !== '/' && Object.hasOwn(routes, url.pathname)) {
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
