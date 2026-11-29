# syntax=docker/dockerfile:1
# Image « api » (phase 3) : Node.js 24 + Fastify, non root, dépendances de production uniquement.
# Le dossier api/ (package.json, package-lock.json, src/, migrations/) arrive en phase 3.
# Contrôles : C-12 (secrets lus dans des fichiers *_FILE), C-14 (non root, lecture seule dans Compose).

FROM node:24-alpine AS deps
WORKDIR /app
COPY api/package.json api/package-lock.json ./
# argon2 contient du code natif : des binaires précompilés existent pour Alpine (musl) ;
# sinon ajouter temporairement « apk add --no-cache python3 make g++ » dans CETTE étape seulement.
RUN npm ci --omit=dev

FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node api/ ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:3000/api/v1/health || exit 1
CMD ["node", "src/server.js"]
