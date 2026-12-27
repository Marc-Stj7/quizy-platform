# syntax=docker/dockerfile:1
# Image « web » : la SPA React servie par nginx non root, qui relaie /api vers l'API (ADR-24).
# Contrôles : C-13 (en-têtes), C-14 (non root). Voir docs/security/architecture/ARCHITECTURE-AS-CODE.md
# Images épinglées par empreinte (RB-02) ; Dependabot (écosystème docker) met à jour tag et empreinte.

# --- Étape 1 : build de la SPA ----------------------------------------------------------------
FROM node:24-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# En conteneur, l'application est servie à la racine (sur GitHub Pages : /quizy-platform/).
RUN npm run build -- --base=/

# --- Étape 2 : image d'exécution ----------------------------------------------------------------
# Image officielle, branche stable (paire), variante sans module dynamique. Elle suit les versions de
# nginx en quelques heures ; `nginx-unprivileged` avait deux mois de retard (EX-003, close).
FROM nginx:1.31-alpine-slim@sha256:16e1ee2677b0d3bd86f318c5d92e53e77fd84ee60a51313f712b805367059865
# Les correctifs Alpine publiés depuis l'image sont appliqués au build (RB-02).
# L'utilisateur 101 n'écrit que dans conf.d (gabarit transformé au démarrage) et /tmp.
RUN apk upgrade --no-cache \
    && rm /etc/nginx/conf.d/default.conf \
    && chown 101:101 /etc/nginx/conf.d
COPY infra/docker/nginx/nginx.conf /etc/nginx/nginx.conf
# Le gabarit est transformé au démarrage (envsubst) en /etc/nginx/conf.d/default.conf.
COPY infra/docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV API_UPSTREAM=http://api:3000
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
