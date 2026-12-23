import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa + HashRouter: o build funciona em qualquer hospedagem estática,
// inclusive recarregando rotas internas (checkout, pedidos) sem configurar fallback.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2020', assetsInlineLimit: 0 },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});
