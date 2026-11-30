# syntax=docker/dockerfile:1
# Image « web » : la SPA React servie par nginx non root, qui relaie /api vers l'API (ADR-24).
# Contrôles : C-13 (en-têtes), C-14 (non root). Voir docs/security/architecture/ARCHITECTURE-AS-CODE.md
# Épingler les images par empreinte à la mise en place : FROM image:tag@sha256:<empreinte> (RB-02).

# --- Étape 1 : build de la SPA ----------------------------------------------------------------
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# En conteneur, l'application est servie à la racine (sur GitHub Pages : /quizy-platform/).
RUN npm run build -- --base=/

# --- Étape 2 : image d'exécution ----------------------------------------------------------------
FROM nginxinc/nginx-unprivileged:1.28-alpine
# Le gabarit est transformé au démarrage (envsubst) en /etc/nginx/conf.d/default.conf.
COPY infra/docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV API_UPSTREAM=http://api:3000
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
