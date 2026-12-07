# syntax=docker/dockerfile:1
# Image « web » : la SPA React servie par nginx non root, qui relaie /api vers l'API (ADR-24).
# Contrôles : C-13 (en-têtes), C-14 (non root). Voir docs/security/architecture/ARCHITECTURE-AS-CODE.md
# Images épinglées par empreinte (RB-02) ; Dependabot (écosystème docker) met à jour tag et empreinte.

# --- Étape 1 : build de la SPA ----------------------------------------------------------------
FROM node:25-alpine@sha256:bdf2cca6fe3dabd014ea60163eca3f0f7015fbd5c7ee1b0e9ccb4ced6eb02ef4 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# En conteneur, l'application est servie à la racine (sur GitHub Pages : /quizy-platform/).
RUN npm run build -- --base=/

# --- Étape 2 : image d'exécution ----------------------------------------------------------------
# nginx stable (branche paire). Les correctifs Alpine publiés depuis l'image sont appliqués au build (RB-02).
FROM nginxinc/nginx-unprivileged:1.30-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03
USER root
RUN apk upgrade --no-cache
# Le gabarit est transformé au démarrage (envsubst) en /etc/nginx/conf.d/default.conf.
COPY infra/docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV API_UPSTREAM=http://api:3000
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
