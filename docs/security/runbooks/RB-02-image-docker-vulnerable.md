# 🚨 RB-02 — Image Docker vulnérable

> **Gravité par défaut :** Haute (Critique si la faille est activement exploitée ou touche un composant exposé) · **Première action sous :** 24 h
> **Responsable d'incident :** Marcel · **Suppléant :** Mickael · **Dernière revue :** 29/11/2026

## Déclencheurs
- Job `image` de `ci.yml` ou `trivy-main` de `security-scheduled.yml` en échec (vulnérabilité haute ou critique).
- PR Dependabot (`package-ecosystem: docker`) sur une image de base.
- Annonce publique d'une faille dans `nginx`, `node`, `alpine`, `postgres` ou `openssl`.

## Objectif
Les images **en service** ne contiennent plus de vulnérabilité haute ou critique corrigeable ; celles sans correctif sont atténuées et inscrites au registre des exceptions.

## Avant de commencer
- [ ] Ticket `INC-AAAAMMJJ-image` ouvert.
- [ ] Noter l'image concernée : `web` (nginx + SPA), `api` (Node.js), `postgres`, `caddy`.

## Étapes

### 1. Identifier (≤ 1 h)
```bash
trivy image --severity HIGH,CRITICAL --ignore-unfixed quizy/web:local
```
Pour une image déjà déployée, scanner son SBOM sans la retélécharger :
```bash
trivy sbom --severity HIGH,CRITICAL sbom/react-quiz-web-image.cdx.json
```

Classer chaque ligne :

| Type (colonne de cible Trivy) | Origine | Correction |
|-------------------------------|---------|------------|
| `alpine`, `debian` | Paquet du système de l'image de base | Image de base plus récente (étape 3a) |
| `node-pkg` | Dépendance npm copiée dans l'image | [RB-03](RB-03-dependance-vulnerable.md) |
| Binaire (`nginx`, `node`) | Version du logiciel principal | Nouvelle version de l'image officielle (étape 3a) |

### 2. Évaluer l'exploitabilité (≤ 4 h)
- Le composant est-il **utilisé** à l'exécution ? (ex. `curl` présent mais jamais appelé)
- Est-il **exposé** au réseau ? (nginx : oui ; outil de build : non)
- La faille figure-t-elle au catalogue **CISA KEV** (exploitée activement) ? → Critique, correction sous 24 h.
- Ajuster la sévérité et la noter dans le ticket ([guide CI/CD §5](../GUIDE-CICD-SECURITE.md#5-délais-de-correction)).

### 3. Corriger

**a) Mettre à jour l'image de base** dans `infra/docker/*.Dockerfile` :
```dockerfile
FROM nginxinc/nginx-unprivileged:1.28-alpine@sha256:<nouvelle-empreinte>
```
Relever l'empreinte de la nouvelle version :
```bash
docker buildx imagetools inspect nginxinc/nginx-unprivileged:1.28-alpine
```

**b) Reconstruire sans cache** pour récupérer les derniers paquets :
```bash
docker build --pull --no-cache -f infra/docker/web.Dockerfile -t quizy/web:local .
```

**c) Rescanner** :
```bash
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 quizy/web:local
```

**d) Pas de correctif disponible** (`Status: affected`) :
1. Supprimer le paquet inutile dans le Dockerfile (`RUN apk del <paquet>`) ou changer de variante d'image (plus minimale).
2. Sinon, atténuer (réseau, désactivation de la fonction) et créer une **exception datée** (`.trivyignore` + [registre](../GUIDE-CICD-SECURITE.md#6-registre-des-exceptions)), 90 jours au plus.

### 4. Déployer et vérifier
1. PR avec le Dockerfile modifié ; CI verte (job `image`).
2. Déploiement :
   ```bash
   docker compose -f infra/compose/docker-compose.yml pull && docker compose -f infra/compose/docker-compose.yml up -d
   ```
   ```bash
   az containerapp update --name ca-quizy-web --resource-group rg-quizy-prod --image <registre>/quizy/web:<version>
   ```
3. Vérifier que **l'image en service** est la nouvelle (empreinte) :
   ```bash
   docker compose -f infra/compose/docker-compose.yml images
   ```
4. Régénérer et attacher le SBOM de l'image à la release.

### 5. Communiquer

| Qui | Quand | Quoi |
|-----|-------|------|
| Autre membre | À l'ouverture et à la clôture | CVE, image, correction |
| Organisations clientes (phase 3) | Si la faille était critique et exploitable | Correctif appliqué, date |

## Critères de clôture
- [ ] Plus aucune vulnérabilité haute ou critique corrigeable dans les images en service.
- [ ] Exceptions éventuelles inscrites, avec date d'expiration.
- [ ] SBOM des images à jour.

## Leçons
L'image était-elle épinglée par empreinte ? Dependabot `docker` était-il actif ? L'image peut-elle être plus minimale (moins de paquets = moins de CVE) ?
