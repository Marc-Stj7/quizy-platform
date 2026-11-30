import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Politique de sécurité du contenu (SECURITY.md §7.2).
// GitHub Pages ne permet pas d'envoyer des en-têtes HTTP : on ajoute donc une balise <meta>.
// Elle n'est injectée qu'au build, car le serveur de développement de Vite a besoin de scripts en ligne.
// Le conteneur nginx envoie la même politique en en-tête, avec frame-ancestors en plus.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function contentSecurityPolicy() {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

export default defineConfig({
  // GitHub Pages : https://marc-stj7.github.io/quizy-platform/ ; le conteneur nginx reconstruit avec --base=/
  base: '/quizy-platform/',
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
  build: {
    // Les polices restent des fichiers : une police intégrée en « data: » serait bloquée par la CSP.
    assetsInlineLimit: (filePath) => (/\.woff2?$/.test(filePath) ? false : undefined),
  },
  test: {
    // Les tests de la CLI déclarent `// @vitest-environment node` en tête de fichier.
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
    // Les parcours complets simulent des dizaines de clics : 5 s par défaut est trop juste en CI.
    testTimeout: 20000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}', 'cli/**/*.js'],
      exclude: ['src/main.jsx', 'cli/bin/**'],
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
