# 🛡️ Guide de sécurisation du pipeline CI/CD

> **Projet :** React Quiz · **Auteur :** Marcel
> **Version :** 1.2 (13/12/2026) — EX-003 close (§6), versions d'actions à jour (§4.1) · 1.1 (30/11/2026) — actions épinglées par empreinte (§4.1), incident `trivy-action` · 1.0 (29/11/2026)
> **Fichiers concernés :** [`ci.yml`](../../.github/workflows/ci.yml) · [`codeql.yml`](../../.github/workflows/codeql.yml) · [`security-scheduled.yml`](../../.github/workflows/security-scheduled.yml) · [`dependabot.yml`](../../.github/dependabot.yml) · [`.semgrep/`](../../.semgrep/) · [`.zap/rules.tsv`](../../.zap/rules.tsv) · [`trivy.yaml`](../../trivy.yaml) · [`.gitleaks.toml`](../../.gitleaks.toml)

Ce guide explique **où** chaque test de sécurité s'exécute dans le cycle de livraison, **quand** il bloque, **comment lire** son rapport et **que faire** d'une alerte. Les outils sont présentés dans [MISE-EN-PLACE-OUTILS.md](MISE-EN-PLACE-OUTILS.md).

---

## 1. Les tests de sécurité en bref

| Famille | Question posée | Outils | Entrée analysée |
|---------|----------------|--------|-----------------|
| **SAST** — analyse statique | « Le **code** contient-il un défaut dangereux ? » | CodeQL, Semgrep | Code source |
| **SCA** — analyse des composants | « Utilise-t-on une **bibliothèque** vulnérable ou mal licenciée ? » | `npm audit`, Trivy, Dependabot | `package-lock.json`, SBOM, images |
| **DAST** — analyse dynamique | « L'application **en marche** se défend-elle ? » | OWASP ZAP | Site servi (build), plus tard l'API |
| Secrets | « Une **clé** a-t-elle été committée ? » | Gitleaks | Tout l'historique Git |
| IaC | « L'**infrastructure** décrite est-elle sûre ? » | Trivy config, `tofu validate` | Dockerfile, OpenTofu |
| Hygiène | « Le **dépôt** et le pipeline sont-ils bien protégés ? » | OpenSSF Scorecard | Réglages GitHub, workflows |

Aucun outil ne voit tout. Le SAST trouve une injection dans le code mais ne sait pas si l'en-tête CSP est servi ; le DAST voit l'en-tête mais pas la ligne de code. D'où la combinaison.

---

## 2. Où s'exécute chaque test

```mermaid
flowchart LR
  subgraph DEV["Poste développeur"]
    A[pre-commit : Gitleaks] --> B[npm run security:local]
  end
  subgraph PR["Pull Request / push"]
    C[lint · test · test-cli · banks]
    D[SAST : Semgrep + CodeQL]
    E[SCA : npm audit + Trivy fs + licences]
    F[Secrets : Gitleaks historique]
    G[IaC : Trivy config + tofu validate]
  end
  subgraph BUILD["Build"]
    H[vite build + SBOM CycloneDX]
    J[Image : build + Trivy image + SBOM image]
    I[DAST : ZAP baseline sur l'image web]
  end
  subgraph REL["Tag v*.*.*"]
    K[Déploiement GitHub Pages]
    L[SBOM attachés à la release]
  end
  subgraph WEEK["Chaque lundi"]
    M[CodeQL · Trivy sur main · ZAP sur la production · Scorecard]
  end
  B --> C
  C & D & E & F & G --> H --> J --> I --> K --> L
```

| Étape | Déclencheur | Jobs | Durée indicative |
|-------|-------------|------|------------------|
| Poste | `git commit` | Gitleaks sur les fichiers indexés | < 2 s |
| PR et push | `pull_request`, `push` sur `main` / `develop` | `lint`, `test`, `test-cli`, `banks`, `sast`, `sca`, `secrets`, `iac` (en parallèle) | 3 à 5 min |
| Build | Tous les jobs précédents verts | `build` (+ SBOM), puis `image`, puis `dast` | 5 à 8 min |
| Release | Tag `v*.*.*` sur `main` | `deploy` (GitHub Pages + SBOM sur la release) | 1 min |
| Hebdomadaire | `schedule` (lundi) | CodeQL, `trivy-main`, `zap-production`, `scorecard` | 10 min |

**Pourquoi un passage hebdomadaire ?** Une dépendance sans faille lundi peut avoir une CVE publiée mardi, sans que le code change. Seul un scan programmé la détecte.

---

## 3. Politique de blocage

Un job bloquant en échec **interdit la fusion** (protection de branche, [mise en place §6](MISE-EN-PLACE-OUTILS.md#6-réglages-github-une-fois)).

| Job | Bloque si… | Ne bloque pas, mais signale |
|-----|------------|-----------------------------|
| `sast` (Semgrep) | Un résultat de sévérité `ERROR` | `WARNING`, `INFO` (onglet Security) |
| CodeQL | Alerte de sévérité de sécurité **haute** ou **critique** (règle de protection « Code scanning results ») | Moyenne, basse |
| `sca` | `npm audit` : vulnérabilité **haute** ou **critique** ; Trivy : haute ou critique **avec un correctif disponible** ; licence interdite | Vulnérabilités sans correctif (traitées par exception, §6) |
| `secrets` | Un secret, quel qu'il soit | — |
| `iac` | Mauvaise configuration **haute** ou **critique** ; `tofu validate` en échec | Moyenne, basse |
| `dast` | Une règle ZAP classée `FAIL` dans `.zap/rules.tsv` | Règles `WARN` |
| `image` | Vulnérabilité haute ou critique corrigeable dans l'image | Le reste (rapport SARIF) |

---

## 4. Durcissement du pipeline

Le pipeline a accès au code, aux secrets et au déploiement : c'est une cible. Règles appliquées dans les fichiers fournis :

| # | Règle | Application |
|---|-------|-------------|
| H1 | **Permissions minimales** : `permissions: contents: read` en tête de chaque workflow ; un job n'obtient `security-events: write`, `pages: write` ou `contents: write` que s'il en a besoin | Tous les workflows |
| H2 | **Actions épinglées par empreinte (SHA)**, pas par étiquette, car une étiquette peut être déplacée par un attaquant | Voir §4.1 |
| H3 | **Pas de `pull_request_target`** avec extraction du code de la PR | Aucun workflow ne l'utilise |
| H4 | **Pas d'injection de script** : jamais de `${{ github.event.* }}` directement dans `run:` ; passer par une variable d'environnement | Voir l'exemple ci-dessous |
| H5 | **Installation reproductible** : `npm ci` (jamais `npm install`) ; cache npm indexé sur le lockfile | `setup-node` avec `cache: npm` |
| H6 | **Secrets dans des environnements** protégés (`github-pages`, phase 3 : `production`) avec approbation manuelle du déploiement | Réglages GitHub |
| H7 | **OIDC plutôt que des secrets longs** pour le cloud (phase 3) : identité fédérée Azure, aucune clé stockée dans GitHub | Playbook [PB-03](playbooks/PB-03-mauvaise-configuration-iam.md) |
| H8 | **Binaires téléchargés vérifiés** par somme de contrôle (Gitleaks) | Job `secrets` |
| H9 | **Exécutions concurrentes annulées** (`concurrency`) | `ci.yml` |
| H10 | Toute modification de `.github/`, `infra/` ou `docs/security/` passe par une PR relue à froid, avec la [liste de relecture d'infrastructure](architecture/ARCHITECTURE-AS-CODE.md#9-liste-de-relecture-dune-pr-dinfrastructure) (projet personnel : pas de `CODEOWNERS`) | [CONTRIBUTING §5](../../CONTRIBUTING.md) |
| H11 | **Artefacts à durée limitée** (90 jours), sans secret | `retention-days` |
| H12 | **Scorecard** chaque semaine pour vérifier H1, H2, H6, H10 | `security-scheduled.yml` |

```yaml
# ❌ Injection : un titre de PR contenant "; curl … | sh" serait exécuté
- run: echo "Titre : ${{ github.event.pull_request.title }}"

# ✅ Le titre est une donnée, jamais du code
- env:
    PR_TITLE: ${{ github.event.pull_request.title }}
  run: echo "Titre : $PR_TITLE"
```

### 4.1 Épingler les actions par SHA

Toutes les actions des workflows sont épinglées par empreinte, avec la version en commentaire :

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

Pour ajouter ou changer une action à la main :

1. Relever l'empreinte du commit visé par le tag (40 caractères) : `git ls-remote --tags https://github.com/<propriétaire>/<action>`. Pour un tag annoté, prendre la ligne qui finit par `^{}` (le commit, pas l'objet tag).
2. Écrire `uses: <propriétaire>/<action>@<sha40> # vX.Y.Z`, avec la version **exacte** en commentaire.
3. Garder le commentaire de version : Dependabot (`package-ecosystem: github-actions`) met alors à jour **l'empreinte et le commentaire** ensemble.
4. Avant d'accepter une mise à jour, lire les notes de version et l'avis de sécurité éventuel de l'action.

Un outil comme `pinact` ou la page « Secure workflow » de StepSecurity peut automatiser l'étape 2 ; relire le résultat avant de committer.

> **Pourquoi c'est obligatoire : l'incident `trivy-action` (mars 2026).** Un attaquant a réécrit presque tous les tags de `aquasecurity/trivy-action` (0.0.1 à 0.34.2) pour les faire pointer vers un code qui volait les secrets des pipelines ([GHSA-69fq-xp46-6x23](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23)). Seule la **v0.35.0** (commit `57a97c7`) est restée saine ; elle installe Trivy **v0.69.3**, elle aussi saine. Un workflow qui référençait un tag exécutait le code de l'attaquant sans aucun changement dans le dépôt ; une empreinte, elle, ne peut pas être déplacée. Le projet utilise donc `trivy-action` épinglée par empreinte (v0.36.0 depuis le 13/12/2026, qui installe Trivy v0.70.0), et ne doit jamais revenir en dessous de la v0.35.0, ni utiliser Trivy v0.69.4 à v0.69.6.

### 4.2 `npm ci --ignore-scripts`

Les scripts `postinstall` d'une dépendance s'exécutent dans la CI avec ses droits : c'est le vecteur de la plupart des attaques de la chaîne d'approvisionnement npm. L'option `--ignore-scripts` les bloque. **npm 11 (Node 24) les bloque désormais par défaut** : vérifier en CI que le journal d'installation ne demande pas d'approbation inattendue. **À tester** sur le projet : certains paquets à code natif (`argon2` en phase 3) en ont besoin. Si le build fonctionne avec l'option, la garder dans les jobs `lint`, `sast` et `sca`.

---

## 5. Délais de correction

| Sévérité | Exemples | Délai pour corriger ou atténuer | Délai pour une exception (§6) |
|----------|----------|---------------------------------|-------------------------------|
| **Critique** (CVSS 9.0–10) | Secret valide exposé, RCE dans une dépendance d'exécution | **24 h** (secret : immédiat, [RB-01](runbooks/RB-01-fuite-secret.md)) ; 7 jours au plus | Non |
| **Haute** (7.0–8.9) | XSS exploitable, injection SQL, CVE haute en exécution | **7 jours** | 30 jours, avec atténuation |
| **Moyenne** (4.0–6.9) | En-tête manquant, CVE moyenne, configuration IaC moyenne | **30 jours** | 90 jours |
| **Basse** (0.1–3.9) | Information divulguée sans impact | Prochaine version | 180 jours |

La sévérité de l'outil est un point de départ. On l'**ajuste au contexte** et on l'écrit dans le ticket : une CVE haute dans un outil de build (`devDependencies`) qui ne traite que nos propres fichiers peut descendre à moyenne ; une moyenne dans le code d'authentification peut monter.

---

## 6. Registre des exceptions

Une alerte qu'on ne corrige pas tout de suite (faux positif, pas de correctif, risque accepté) est **documentée ici**, jamais ignorée en silence.

| ID | Date | Outil | Alerte | Emplacement | Décision | Justification | Atténuation | Expire le | Validé par |
|----|------|-------|--------|-------------|----------|---------------|-------------|-----------|------------|
| EX-001 | *exemple* | Trivy | CVE-AAAA-NNNNN (moyenne) | image `nginx-unprivileged` (`libxml2`) | Accepté temporairement | Pas de version corrigée publiée ; nginx n'utilise pas la fonction touchée | Rescan hebdomadaire | +90 j | Marcel |
| EX-002 | 29/11/2026 | Trivy config | `AVD-AZU-0013` : Key Vault sans liste de contrôle réseau qui refuse par défaut | `infra/opentofu/azure/main.tf` (`azurerm_key_vault.main`) | Accepté jusqu'à la mise en production phase 3 | La résolution des références de secrets par Container Apps derrière un pare-feu doit être testée sur un abonnement réel | Mode RBAC, aucune politique d'accès, identités managées seules, journal d'activité ; cible : point de terminaison privé (contrôle C-22, Architecture as Code §6.1) | 31/05/2027 | Marcel |
| EX-003 | 30/11/2026 | Trivy image | 6 CVE nginx (4 critiques, 2 hautes) : CVE-2026-113425, -121810, -123007, -123633, -118899, -123634 | image `web` (`nginx` 1.30.6 de `nginx-unprivileged:1.30-alpine`) | ✅ **Close le 13/12/2026** : image de base remplacée par l'image officielle `nginx:1.30-alpine-slim` (nginx 1.30.9) | Corrigé en nginx 1.30.7, mais aucune image `nginx-unprivileged` publiée ne l'embarque encore (dernière : 19/10/2026) ; `apk upgrade` ne touche pas ce paquet (dépôt nginx.org absent de l'image) | Fonctions touchées non activées dans `infra/docker/nginx/default.conf.template` : pas de proxy mail, ni HTTP/2, ni HTTP/3, ni TLS (écoute en clair sur 8080 derrière Caddy), ni `resolver` ; Dependabot (docker) proposera la nouvelle image | — (était : 31/12/2026) | Marcel, 01/12/2026 (release 2.0.0) |

Mécanisme technique, selon l'outil, avec **un commentaire qui renvoie à l'ID** :

| Outil | Où |
|-------|----|
| CodeQL | Onglet Security → alerte → *Dismiss* (raison + « EX-00X ») |
| Semgrep | Commentaire `// nosemgrep: <règle> — EX-00X` sur la ligne |
| Trivy | `.trivyignore` : `CVE-AAAA-NNNNN exp:AAAA-MM-JJ # EX-00X` |
| Gitleaks | `.gitleaksignore` : empreinte du résultat `# EX-00X` (uniquement un faux positif ; un vrai secret se révoque) |
| ZAP | `.zap/rules.tsv` : `IGNORE` ou `WARN` + commentaire |

---

## 7. Lire les rapports

### 7.1 Où trouver les résultats

| Outil | Onglet *Security → Code scanning* (SARIF) | Journal du job | Artefact |
|-------|:---:|:---:|:---:|
| CodeQL | ✅ | — | — |
| Semgrep | ✅ | ✅ | `semgrep.sarif` |
| Trivy (fs, config, image) | ✅ | ✅ (tableau) | `trivy-*.sarif` |
| Gitleaks | ✅ | ✅ | `gitleaks.sarif` |
| `npm audit` | — | ✅ | `npm-audit.json` |
| ZAP | — | ✅ | `zap-baseline` (HTML, JSON, Markdown) |
| Scorecard | ✅ | — | — |
| SBOM | — | — | `sbom-*` |

Dans l'onglet *Code scanning*, filtrer par **outil** (`tool:Semgrep`), **branche** et **sévérité**. Une alerte de PR apparaît aussi en annotation sur la ligne concernée.

### 7.2 Le format SARIF (commun à presque tous les outils)

```json
{
  "runs": [{
    "tool": { "driver": { "name": "Semgrep", "rules": [ { "id": "quizy.react.dangerously-set-inner-html", "shortDescription": { "text": "…" } } ] } },
    "results": [{
      "ruleId": "quizy.react.dangerously-set-inner-html",
      "level": "error",
      "message": { "text": "dangerouslySetInnerHTML est interdit (SECURITY.md §5)…" },
      "locations": [{ "physicalLocation": { "artifactLocation": { "uri": "src/components/QuestionCard.jsx" }, "region": { "startLine": 42 } } }],
      "partialFingerprints": { "primaryLocationLineHash": "8f2c…" }
    }]
  }]
}
```

| Champ | Ce qu'il dit |
|-------|--------------|
| `tool.driver.name` | Quel outil a trouvé |
| `ruleId` | Quelle règle ; chercher la fiche correspondante (§8) |
| `level` | `error` (bloquant chez nous), `warning`, `note` |
| `locations` | Fichier et ligne |
| `partialFingerprints` | Empreinte stable : la même alerte n'est pas recréée à chaque analyse |

### 7.3 CodeQL

Une alerte CodeQL montre un **chemin de données** : la **source** (donnée non fiable, ex. `request.body.title`), les étapes, puis le **puits** (endroit dangereux, ex. `client.query(sql)`).

- Lire le chemin de la source au puits. S'il traverse une validation ou une requête paramétrée qu'il n'a pas reconnue, c'est peut-être un faux positif.
- Sinon, corriger au plus près du puits (requête paramétrée, échappement) : voir la fiche indiquée par l'identifiant de règle (ex. `js/sql-injection` → [PB-01](playbooks/PB-01-injection-sql.md)).

### 7.4 Semgrep

```
src/components/QuestionCard.jsx
   ❯❱ quizy.react.dangerously-set-inner-html
        dangerouslySetInnerHTML est interdit (SECURITY.md §5). Afficher le texte via JSX ; le code en ligne passe par <Rich>.
         42┆ <p dangerouslySetInnerHTML={{ __html: question.text }} />
```

- Les règles `quizy.*` sont les nôtres (`.semgrep/quizy-rules.yml`) : le message dit quoi faire.
- Les règles `javascript.*`, `react.*` viennent du registre Semgrep : ouvrir le lien de la règle pour l'explication.

### 7.5 `npm audit`

```
# npm audit report

cross-spawn  7.0.0 - 7.0.4
Severity: high
Regular Expression Denial of Service (ReDoS) - https://github.com/advisories/GHSA-3xgq-45jj-v275
fix available via `npm audit fix`
node_modules/cross-spawn
```

| Ligne | Sens |
|-------|------|
| Nom + plage | Versions vulnérables |
| `Severity` | Sévérité de l'avis |
| Lien `GHSA-…` | Avis GitHub : description, versions corrigées, CVE |
| `fix available via npm audit fix` | Correctif compatible avec les contraintes du `package.json` |
| `fix available via npm audit fix --force` | Le correctif impose une version **majeure** : à faire dans une PR dédiée, tests à l'appui |
| `No fix available` | Pas de correctif : exception ou remplacement du paquet |

Pour savoir **qui** tire le paquet : `npm ls cross-spawn --all`. Procédure complète : [RB-03](runbooks/RB-03-dependance-vulnerable.md).

### 7.6 Trivy

```
package-lock.json (npm)
Total: 1 (HIGH: 1, CRITICAL: 0)
┌─────────────┬────────────────┬──────────┬────────┬───────────────────┬───────────────┬─────────────────────────────┐
│   Library   │ Vulnerability  │ Severity │ Status │ Installed Version │ Fixed Version │            Title            │
├─────────────┼────────────────┼──────────┼────────┼───────────────────┼───────────────┼─────────────────────────────┤
│ cross-spawn │ CVE-2024-21538 │ HIGH     │ fixed  │ 7.0.3             │ 7.0.5, 6.0.6  │ Regular Expression Denial … │
└─────────────┴────────────────┴──────────┴────────┴───────────────────┴───────────────┴─────────────────────────────┘
```

| Colonne | Sens |
|---------|------|
| `Status` | `fixed` : une version corrigée existe · `affected` : pas encore · `will_not_fix` : l'éditeur ne corrigera pas |
| `Fixed Version` | Version minimale à atteindre |

Pour une **image** : les lignes `alpine` (paquets du système) se corrigent en reconstruisant sur une image de base à jour ([RB-02](runbooks/RB-02-image-docker-vulnerable.md)) ; les lignes `node-pkg` se corrigent dans `package-lock.json`.

Pour l'**IaC** (`trivy config`) : chaque résultat porte un identifiant (`AVD-DS-0002` : conteneur lancé en root ; `AVD-AZU-…` : règle Azure), une sévérité et la ligne du fichier.

### 7.7 Gitleaks

```
Finding:     DATABASE_URL=postgres://app:REDACTED@db:5432/quiz
Secret:      REDACTED
RuleID:      quizy-database-url
File:        api/.env.local
Line:        3
Commit:      4f2a91c…
Author:      …
Date:        2026-11-29T10:12:00Z
Fingerprint: 4f2a91c…:api/.env.local:quizy-database-url:3
```

- **Un vrai secret : appliquer [RB-01](runbooks/RB-01-fuite-secret.md) immédiatement**, même si le commit n'a pas été poussé. Supprimer la ligne ne suffit pas : le secret reste dans l'historique.
- Un faux positif (donnée de test, exemple de documentation) : ajouter l'empreinte (`Fingerprint`) à `.gitleaksignore` avec une référence d'exception.

### 7.8 OWASP ZAP (DAST)

Le rapport (artefact `zap-baseline`, fichier `report_html.html`) liste des **alertes** :

| Élément | Sens |
|---------|------|
| **Risk** | High, Medium, Low, Informational |
| **Confidence** | Certitude de ZAP (High, Medium, Low, False Positive) |
| **Plugin Id** | Identifiant de la règle, celui de `.zap/rules.tsv` (ex. `10038` CSP absente, `10021` `X-Content-Type-Options` absent, `10096` horodatage divulgué) |
| **URL / Evidence** | Requête et preuve observée |
| **Solution** | Correction suggérée |

Ce que le scan « baseline » fait : il **parcourt** le site et **observe** les réponses, sans attaque active. Il est sûr à lancer sur la production.

| Cible | Quand | Règles | Pourquoi |
|-------|-------|--------|----------|
| Image web (nginx + SPA) lancée dans la CI | Chaque PR | `.zap/rules.tsv` : en-têtes en **FAIL** | nginx pose les en-têtes : leur absence est une régression |
| GitHub Pages (production phases 0-2) | Chaque lundi | `.zap/rules-github-pages.tsv` : en-têtes en **WARN** | GitHub Pages ne permet pas d'en-têtes personnalisés (CSP en `<meta>`, risque accepté) |

Phase 3 : ajouter le scan d'API (`zaproxy/action-api-scan`) avec `api/openapi.yaml`, sur l'environnement de recette uniquement (il envoie des requêtes d'attaque).

### 7.9 OpenSSF Scorecard

Une note de 0 à 10 par contrôle (onglet *Security*, outil « Scorecard ») :

| Contrôle | Ce qu'il vérifie | Objectif |
|----------|------------------|----------|
| `Branch-Protection` | Protection de `main` | ≥ 8 |
| `Code-Review` | Fusion après relecture | 10 |
| `Pinned-Dependencies` | Actions et images épinglées par empreinte | ≥ 8 après §4.1 |
| `Token-Permissions` | Permissions minimales des workflows | 10 |
| `Dangerous-Workflow` | `pull_request_target`, injections | 10 |
| `SAST` | Analyse statique sur chaque PR | 10 |
| `Dependency-Update-Tool` | Dependabot | 10 |
| `Security-Policy` | `SECURITY.md` présent | 10 |

### 7.10 Bilan lisible d'une PR

Le job `security-summary` de `ci.yml` écrit dans le **résumé de l'exécution** (onglet *Actions*) un tableau du type :

```
| Contrôle | Résultat |
| SAST (Semgrep)    | ✅ 0 erreur · 2 avertissements |
| SCA (npm audit)   | ✅ aucune vulnérabilité haute |
| Secrets           | ✅ aucun |
| DAST (ZAP)        | ⚠️ 3 avertissements |
```

---

## 8. Que faire d'une alerte ?

```mermaid
flowchart TD
  A[Alerte] --> B{Vraie vulnérabilité ?}
  B -- Non --> C[Faux positif : exception documentée §6]
  B -- Oui --> D{Secret ?}
  D -- Oui --> E[RB-01 immédiatement]
  D -- Non --> F[Ticket « security » + sévérité ajustée §5]
  F --> G{Correctif disponible ?}
  G -- Oui --> H[Corriger avec la fiche PB-xx, test qui reproduit, PR relue]
  G -- Non --> I[Atténuation + exception datée §6 + rescan hebdo]
  H --> J[Vérifier : l'alerte disparaît en CI]
```

| Identifiant d'alerte | Fiche |
|----------------------|-------|
| `js/sql-injection`, `quizy.sql.template-in-query` | [PB-01 Injection SQL](playbooks/PB-01-injection-sql.md) |
| `js/xss`, `js/xss-through-dom`, `quizy.react.dangerously-set-inner-html` | [PB-02 XSS](playbooks/PB-02-xss.md) |
| `AVD-AZU-*` (rôles, réseau), Scorecard `Token-Permissions` | [PB-03 IAM](playbooks/PB-03-mauvaise-configuration-iam.md) |
| Gitleaks, `quizy.secrets.*` | [PB-04 Secrets](playbooks/PB-04-secrets-dans-le-code.md) |
| Tests d'accès croisé en échec | [PB-05 IDOR](playbooks/PB-05-idor-acces-croise.md) |
| `js/missing-token-validation`, cookies | [PB-06 CSRF et sessions](playbooks/PB-06-csrf-et-sessions.md) |
| `js/path-injection`, `quizy.cli.unchecked-path` | [PB-07 Traversée de chemin](playbooks/PB-07-traversee-de-chemin.md) |
| `npm audit`, Trivy `node-pkg` | [PB-08 Dépendances](playbooks/PB-08-dependances-vulnerables.md) |
| `quizy.csv.formula-injection` | [PB-09 Injection CSV](playbooks/PB-09-injection-csv.md) |
| ZAP `10038`, `10021`, `10035`, `10098`, `AVD-DS-*` | [PB-10 En-têtes, CSP, CORS](playbooks/PB-10-en-tetes-csp-cors.md) |
