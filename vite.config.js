import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// CSP en <meta> pour GitHub Pages (SECURITY.md §7.2). Ajoutée au build seulement : le serveur de
// développement de Vite injecte des scripts en ligne que cette politique bloquerait.
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'";
const cspMeta = {
  name: 'quizy-csp-meta',
  apply: 'build',
  transformIndexHtml: (html) => html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
};

export default defineConfig({
  base: '/quizy-platform/', // GitHub Pages ; le conteneur nginx reconstruit avec --base=/
  plugins: [react(), cspMeta],
  test: {
    include: ['tests/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/domain/**', 'src/formats/**', 'src/components/Rich.jsx', 'cli/**'],
      exclude: ['cli/bin/**'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
        'src/domain/**': { lines: 90, functions: 90, statements: 90 },
        'src/formats/**': { lines: 90, functions: 90, statements: 90 },
      },
    },
  },
});
