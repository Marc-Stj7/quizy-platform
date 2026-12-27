# syntax=docker/dockerfile:1
# Image « web » : la SPA React servie par nginx non root, qui relaie /api vers l'API (ADR-24).
# Contrôles : C-13 (en-têtes), C-14 (non root). Voir docs/security/architecture/ARCHITECTURE-AS-CODE.md
# Images épinglées par empreinte (RB-02) ; Dependabot (écosystème docker) met à jour tag et empreinte.

# --- Étape 1 : build de la SPA ----------------------------------------------------------------
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# En conteneur, l'application est servie à la racine (sur GitHub Pages : /quizy-platform/).
RUN npm run build -- --base=/

# --- Étape 2 : image d'exécution ----------------------------------------------------------------
# Image officielle, branche stable (paire), variante sans module dynamique. Elle suit les versions de
# nginx en quelques heures ; `nginx-unprivileged` avait deux mois de retard (EX-003, close).
FROM nginx:1.30-alpine-slim@sha256:2192246648c6f5e77d39051cc572201eca0eb006a4bad0347eeab4768415b682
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
