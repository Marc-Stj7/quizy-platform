# 🧰 Mise en place, choix des outils, dépendances et SBOM

> **Projet :** React Quiz · **Auteur :** Marcel
> **Version :** 1.4 (27/12/2026) — §4.4 : délai de 7 jours avant une nouvelle version, image ZAP figée · 1.3 (13/12/2026) — versions des actions ; majeures de Node ignorées aussi dans les images Docker (§4.4) · 1.2 (01/12/2026) — §4.4 : versions majeures npm ignorées par Dependabot · 1.1 (30/11/2026) — §6 aligné sur les réglages du dépôt `quizy-platform` · 1.0 (29/11/2026) · **Décisions :** D10 à D13, ADR-25 à ADR-29 du [DAT](../DAT.md)
> **Documents liés :** [Guide CI/CD](GUIDE-CICD-SECURITE.md) · [SECURITY.md](../../SECURITY.md) · [Modèle de menaces](THREAT-MODEL.md)

---

## 1. Principes de choix

Un outil n'entre dans le projet que s'il respecte ces cinq critères :

1. **Gratuit et open source**, ou gratuit pour un dépôt public.
2. **Maintenu** : une version publiée dans les 6 derniers mois, des failles corrigées.
3. **Rapport SARIF ou JSON** : les résultats arrivent dans l'onglet *Security* de GitHub ou dans un artefact lisible.
4. **Exécutable en local** avec la même configuration qu'en CI : un développeur reproduit une alerte sur son poste.
5. **N'ajoute pas de dépendance npm** au projet, sauf justification écrite en PR.

---

## 2. Inventaire des outils

| Outil | Rôle | Où | Licence | Version de référence | Configuration |
|-------|------|----|---------|----------------------|---------------|
| Node.js | Exécution, build, CLI, API | Poste, CI, conteneur | MIT | **24 LTS** (22 minimum) | `.nvmrc`, `engines` dans `package.json` |
| npm | Dépendances, `npm audit`, `npm sbom` | Poste, CI | Artistic 2.0 | **11** (livré avec Node 24) ; 10 accepté pour `npm ci` | `package-lock.json` |
| **CodeQL** | SAST (analyse de flux de données) | CI | Gratuit en dépôt public | action `v3` | `.github/workflows/codeql.yml` |
| **Semgrep CE** | SAST (règles lisibles, règles maison) | Poste, CI | LGPL-2.1 (moteur) | image `semgrep/semgrep:1.95.0` | `.semgrep/quizy-rules.yml` |
| **ESLint** | Qualité + pureté de `domain/` et `formats/` | Poste, CI | MIT | 9.x | `eslint.config.js` |
| **Dependabot** | SCA continue, mises à jour automatiques | GitHub | Service GitHub | — | `.github/dependabot.yml` |
| `npm audit` | SCA rapide sur le lockfile | Poste, CI | — | npm ≥ 10 | — |
| **Trivy** | SCA, licences, images Docker, IaC, SBOM | Poste, CI | Apache-2.0 | action `v0.36.0` épinglée par empreinte (Trivy v0.70.0, [incident de mars 2026](GUIDE-CICD-SECURITE.md#41-épingler-les-actions-par-sha)) | `trivy.yaml`, `.trivyignore` |
| **Gitleaks** | Détection de secrets (historique et pré-commit) | Poste, CI | MIT | 8.21.2 | `.gitleaks.toml`, `.githooks/pre-commit` |
| **OWASP ZAP** | DAST (scan « baseline ») | CI | Apache-2.0 | action `v0.15.0` | `.zap/rules.tsv` |
| **OpenSSF Scorecard** | Hygiène du dépôt et du pipeline | CI (hebdo) | Apache-2.0 | action `v2.6.0` | `security-scheduled.yml` |
| `npm sbom` | SBOM CycloneDX de l'application | Poste, CI | — | npm ≥ 10 | — |
| **Docker** + Compose | Conteneurs (phase 3), DAST d'image | Poste, CI | Apache-2.0 | Engine ≥ 27, Compose v2 | `infra/` |
| **OpenTofu** | Infrastructure as Code (cible Azure) | Poste, CI | MPL-2.0 | 1.8 | `infra/opentofu/azure/` |
| **Mermaid** | Schémas (flux, architecture) dans le Markdown | GitHub | MIT | rendu natif GitHub | `docs/**/*.md` |

Les numéros de version sont ceux de référence au 29/11/2026. Dependabot propose les mises à jour des actions et des images ; la version de Semgrep, de Gitleaks et de l'image ZAP se met à jour à la main (§4.4).

### Alternatives écartées

| Besoin | Écarté | Raison |
|--------|--------|--------|
| SCA | Snyk | Gratuit limité, compte requis |
| SCA / images | OSV-Scanner + Grype | Deux outils au lieu d'un (Trivy) ; OSV-Scanner reste une bonne alternative |
| IaC | Checkov | Trivy couvre déjà Dockerfile et OpenTofu |
| Secrets | TruffleHog | Gitleaks suffit, plus rapide en pré-commit |
| Hooks Git | Husky | Ajoute une dépendance npm ; `core.hooksPath` fait la même chose |
| Modélisation des menaces | Microsoft Threat Modeling Tool | Windows uniquement, format binaire difficile à relire en PR |
| Schémas | Structurizr, Python `diagrams` | Installation de Java ou de Python + Graphviz ; Mermaid s'affiche directement sur GitHub |

---

## 3. Installation sur le poste développeur

### 3.1 Prérequis communs

| Outil | Windows (`winget`) | macOS (`brew`) | Linux |
|-------|--------------------|----------------|-------|
| Node.js 24 | `winget install OpenJS.NodeJS.LTS` | `brew install node@24` | `nvm install 24` |
| Git | `winget install Git.Git` | `brew install git` | gestionnaire de paquets |
| Gitleaks | `winget install Gitleaks.Gitleaks` | `brew install gitleaks` | binaire de la release GitHub |
| Trivy | `winget install AquaSecurity.Trivy` | `brew install trivy` | dépôt APT/RPM d'Aqua Security |
| Docker | Docker Desktop | Docker Desktop ou Colima | Docker Engine |
| OpenTofu (phase 3) | `winget install OpenTofu.Tofu` | `brew install opentofu` | script d'installation officiel |

Semgrep se lance sans installation, par Docker :

```bash
docker run --rm -v "${PWD}:/src" semgrep/semgrep:1.95.0 semgrep scan --config p/javascript --config /src/.semgrep/
```

### 3.2 Après le clonage

Installer les dépendances à partir du lockfile, sans le modifier :

```bash
npm ci
```

Activer le crochet `pre-commit` Gitleaks (une seule fois par clone) :

```bash
git config core.hooksPath .githooks
```

> **npm 10 (Node 22) :** `npm install <paquet>` peut échouer avec « Cannot read properties of null (reading 'edgesOut') », un défaut du résolveur de npm 10.9 sur ce projet. `npm ci` fonctionne. Pour ajouter une dépendance, utiliser npm 11 : `npx -y npm@11 install <paquet>`.
>
> **npm 11 :** les scripts d'installation (`postinstall`) des dépendances sont **bloqués par défaut** et listés par `npm install-scripts ls`. Le projet fonctionne sans eux (esbuild utilise son binaire précompilé). N'en autoriser un (`npm install-scripts approve <paquet>`) qu'après l'avoir lu (règle H5 du guide CI/CD).

Vérifier que tout fonctionne :

```bash
npm run lint && npm test && npm run validate:banks
```

```bash
gitleaks git --redact --verbose
```

```bash
trivy fs --config trivy.yaml .
```

### 3.3 Ajouts à `package.json`

```json
{
  "engines": { "node": ">=22" },
  "bin": { "quizy": "cli/bin/quizy.js", "qz": "cli/bin/quizy.js", "quiz-cli": "cli/bin/quizy.js" },
  "scripts": {
    "qz": "node cli/bin/quizy.js",
    "validate:banks": "node cli/bin/quizy.js validate --all",
    "sbom": "node scripts/sbom-runtime.mjs sbom/react-quiz-web.cdx.json",
    "sbom:full": "node -e \"require('fs').mkdirSync('sbom',{recursive:true})\" && npm sbom --sbom-format cyclonedx > sbom/react-quiz-full.cdx.json",
    "security:local": "npm audit --audit-level=high && gitleaks git --redact && trivy fs --config trivy.yaml ."
  }
}
```

Fichier `.nvmrc` à la racine : `24`.

### 3.4 Ajouts au `.gitignore`

```gitignore
# Secrets et configuration locale (PB-04)
.env
.env.*
!.env.example
infra/compose/.env

# Rapports et SBOM générés (la CI les conserve en artefacts)
sbom/
*.sarif
npm-audit.json
coverage/

# OpenTofu : l'état et les plans contiennent des secrets (C-27)
.terraform/
*.tfstate
*.tfstate.*
*.tfplan
```

Gitleaks doit être en version **8.19 ou plus** (commande `gitleaks git`).

---

## 4. Politique des dépendances

### 4.1 Avant d'ajouter une dépendance npm

La PR qui ajoute une dépendance répond à ces questions dans sa description :

| Question | Seuil d'acceptation |
|----------|---------------------|
| Pourquoi ne pas l'écrire nous-mêmes ou utiliser la bibliothèque standard ? | Gain réel (sécurité, temps, fiabilité) |
| Nom exact vérifié sur npmjs.com (pas de *typosquatting*) ? | Oui, lien vers la page du paquet |
| Maintenance | Version publiée dans les 12 derniers mois, issues traitées |
| Popularité | ≥ 10 000 téléchargements hebdomadaires, ou justification |
| Licence | Autorisée (§4.3) |
| Dépendances transitives | Nombre indiqué (`npm ls <paquet> --all`) ; préférer les paquets légers |
| Vulnérabilités connues | `npm audit` et Trivy propres après ajout |
| Scripts d'installation | Signaler tout `postinstall` |

### 4.2 Dépendances du projet

| Paquet | Type | Phase | Justification |
|--------|------|-------|---------------|
| `react`, `react-dom` | Exécution | 0 | Framework UI (ADR-02) |
| `react-router` | Exécution | 0 | Routage (ADR-06, ADR-10) |
| `@fontsource-variable/manrope` | Exécution | 0 | Police servie localement (ADR-11) |
| `vite`, `@vitejs/plugin-react` | Développement | 0 | Build (ADR-01, ADR-10) |
| `tailwindcss`, `@tailwindcss/vite` | Développement | 0 | Styles (ADR-11) |
| `vitest`, `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/user-event`, `jsdom` | Développement | 0 | Tests |
| `eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `prettier` | Développement | 0 | Qualité |
| CLI Quizy | — | 1 | **Aucune** (bibliothèque standard Node, ADR-13) |
| `fastify` | Exécution (API) | 3 | Framework HTTP (ADR-18) |
| `@fastify/cookie`, `@fastify/rate-limit` | Exécution (API) | 3 | Sessions, limitation de débit (R20, R28) |
| `pg` | Exécution (API) | 3 | Pilote PostgreSQL, requêtes paramétrées (R27) |
| `argon2` | Exécution (API) | 3 | Hachage des mots de passe (R20) ; contient du code natif : à surveiller |

Les en-têtes HTTP de la phase 3 sont posés par **nginx** (conteneur web), ce qui évite `@fastify/helmet`.

### 4.3 Politique de licences

| Catégorie | Licences | Règle |
|-----------|----------|-------|
| Autorisées | MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0, 0BSD, CC0-1.0, BlueOak-1.0.0, Unlicense | Sans formalité |
| À valider en PR | MPL-2.0, LGPL-2.1/3.0, CC-BY-4.0, Python-2.0 | Décision notée dans la PR, avec sa justification |
| Interdites | GPL-2.0/3.0 et AGPL-3.0 dans le code livré au navigateur ou dans l'API ; licences « non commerciales » ; licence absente | Refus |

Trivy contrôle les licences en CI (`--scanners license`, voir `trivy.yaml`).

### 4.4 Mises à jour

- Dependabot ouvre chaque lundi une PR **groupée** pour les mises à jour mineures et correctives des paquets npm. Il **ignore les versions majeures** (`ignore` dans `.github/dependabot.yml`) : elles changent la stack décidée au [DAT §3](../DAT.md#3-stack-technique). Même règle pour l'image Docker `node` : le projet suit les versions LTS, et une version impaire (25, 27…) ne le devient jamais.
- Dependabot attend **7 jours** après la sortie d'une version avant de la proposer (`cooldown`) : un paquet piégé est souvent retiré entre-temps. Les mises à jour **de sécurité** ne sont pas retardées.
- L'image **ZAP** est figée par version et empreinte (`docker_name` dans `ci.yml` et `security-scheduled.yml`). Dependabot ne la voit pas : une fois par trimestre, ou si ZAP publie un correctif de sécurité, prendre une version sortie depuis au moins 7 jours, relever son empreinte avec `docker buildx imagetools inspect ghcr.io/zaproxy/zaproxy:X.Y.Z` et changer les deux fichiers ensemble (un test vérifie qu'ils sont identiques). ZAP met encore à jour ses règles d'analyse au démarrage : le scanner est figé, pas la liste des failles recherchées.
- Une montée de version majeure (React, Vite, Vitest, ESLint…) passe par un **ticket dédié** : notes de migration lues, ADR dans le DAT, une PR par paquet ou par famille (ex. `vitest` et `@vitest/coverage-v8` ensemble), CI verte.
- Les alertes de vulnérabilité restent affichées dans l'onglet **Security**, même pour une version majeure ignorée : si seule une version majeure corrige une CVE, on ouvre le ticket de migration dans les délais du guide CI/CD §5.
- Une PR de sécurité Dependabot (alerte CVE) est traitée selon les délais du [guide CI/CD §5](GUIDE-CICD-SECURITE.md#5-délais-de-correction).
- On ne fusionne jamais une mise à jour qui échoue en CI. On ne lance jamais `npm audit fix --force` sans relire les changements majeurs (voir ADR-10).

---

## 5. SBOM (Software Bill of Materials)

### 5.1 À quoi ça sert

Le SBOM est la **liste des composants** d'une version livrée : chaque paquet, sa version, sa licence et ses dépendances. Il sert à :

- répondre en quelques minutes à « sommes-nous touchés par la CVE X ? » (runbook [RB-03](runbooks/RB-03-dependance-vulnerable.md)) ;
- vérifier les licences ;
- donner aux établissements clients (phase 3) la liste de ce qu'ils exécutent.

### 5.2 Format retenu : CycloneDX (JSON)

| Critère | CycloneDX (retenu) | SPDX |
|---------|--------------------|------|
| Origine | OWASP, orienté sécurité | Linux Foundation, orienté licences |
| Génération | `npm sbom`, Trivy | `npm sbom`, Trivy |
| Lecture par Trivy | Oui | Oui |
| Lisibilité | Bonne | Bonne |

Les deux sont des normes reconnues ; on en garde **un seul** pour ne pas doubler les fichiers.

### 5.3 Ce qu'on génère

| SBOM | Commande | Contenu | Quand |
|------|----------|---------|-------|
| `react-quiz-web.cdx.json` | `npm run sbom` (script `scripts/sbom-runtime.mjs`) | Dépendances **livrées** (exécution) | Chaque build, attaché à chaque release |
| `react-quiz-full.cdx.json` | `npm sbom --sbom-format cyclonedx` | Toutes les dépendances, outils de build compris | Chaque build (artefact CI) |
| `react-quiz-web-image.cdx.json` | `trivy image --format cyclonedx --output … <image>` | Image Docker web : paquets Alpine + nginx | Chaque build d'image |
| `react-quiz-api-image.cdx.json` | idem pour l'image API | Phase 3 | Chaque build d'image API |

> **Pourquoi un script ?** `npm sbom --omit dev` renvoie un SBOM **vide** (constaté le 29/11/2026 avec npm 10.9 et 11.x). `scripts/sbom-runtime.mjs` génère le SBOM complet puis ne garde que les composants que `npm ls --omit dev` déclare livrés ; il échoue si la liste est vide, pour qu'un SBOM vide ne passe jamais inaperçu.

### 5.4 Lire un SBOM

```json
{
  "bomFormat": "CycloneDX",
  "specVersion": "1.5",
  "metadata": { "timestamp": "2026-11-29T12:00:00Z", "component": { "name": "quizy-platform", "version": "2.0.0" } },
  "components": [
    {
      "type": "library",
      "bom-ref": "react-dom@18.3.1",
      "name": "react-dom",
      "version": "18.3.1",
      "purl": "pkg:npm/react-dom@18.3.1",
      "licenses": [ { "license": { "id": "MIT" } } ]
    }
  ],
  "dependencies": [ { "ref": "react-dom@18.3.1", "dependsOn": ["react@18.3.1", "scheduler@0.23.2"] } ]
}
```

| Champ | Ce qu'il dit |
|-------|--------------|
| `metadata.component` | L'application décrite et sa version |
| `components[].purl` | Identifiant universel du paquet (`pkg:npm/nom@version`), celui que citent les bases de vulnérabilités |
| `components[].licenses` | Licence déclarée |
| `dependencies` | Qui dépend de qui : permet de remonter d'une bibliothèque vulnérable au paquet qui l'a tirée |

Questions courantes :

```bash
jq -r '.components[] | "\(.name)@\(.version)"' sbom/react-quiz-web.cdx.json | sort
```

```bash
jq -r '.components[] | select(.name=="cross-spawn") | .version' sbom/react-quiz-full.cdx.json
```

```bash
trivy sbom --severity HIGH,CRITICAL sbom/react-quiz-web.cdx.json
```

La dernière commande rescanne un SBOM **ancien** avec la base de vulnérabilités **du jour** : c'est ainsi qu'on vérifie une version déjà livrée sans la reconstruire.

### 5.5 Conservation

- Artefact CI de chaque build : 90 jours.
- Fichiers attachés à chaque **release GitHub** : permanents, avec la release.
- Un SBOM n'est jamais modifié à la main ; il est régénéré.

---

## 6. Réglages GitHub (une fois)

Pas à pas détaillé, avec les vérifications : [settings_devsecops.md](../settings_devsecops.md).

| Réglage | Où | Valeur |
|---------|----|--------|
| Visibilité | Settings → General | **Public** (D10) |
| Branche par défaut | Settings → General | `develop` |
| Dependency graph, Dependabot alerts, security updates | Settings → Code security | Activés |
| Secret scanning + push protection | Settings → Code security | Activés |
| Code scanning | Settings → Code security | « Advanced » (workflow `codeql.yml` fourni) |
| Private vulnerability reporting | Settings → Code security | Activé |
| Permissions des workflows | Settings → Actions → General | « Read repository contents » ; création de PR par Actions **interdite** |
| Actions autorisées | Settings → Actions → General | « Allow actions created by GitHub » + liste : `aquasecurity/trivy-action@*`, `zaproxy/action-baseline@*`, `ossf/scorecard-action@*`, `opentofu/setup-opentofu@*` |
| Protection de `main` et `develop` | Settings → Branches | PR obligatoire, aucune approbation (projet personnel), contrôles requis : `lint`, `test`, `test-cli` (4 variantes pour `develop`, 6 avec macOS pour `main`), `banks`, `sast`, `sca`, `secrets`, `iac`, `build`, `analyze` (CodeQL) ; en plus sur `main` : `image`, `dast` |
| Environnement `github-pages` | Settings → Environments | Déploiement depuis les tags `v*.*.*` uniquement |
| CODEOWNERS | — | Aucun : projet personnel, un seul propriétaire (`@Marc-Stj7`) |

### Mises à jour manuelles (chaque trimestre)

- Version de l'image Semgrep (`.github/workflows/ci.yml`).
- Version de Gitleaks (`GITLEAKS_VERSION` dans `ci.yml`).
- Revue de `.trivyignore`, `.gitleaksignore` et des exceptions du [guide CI/CD §6](GUIDE-CICD-SECURITE.md#6-registre-des-exceptions) : supprimer celles qui ont expiré.
