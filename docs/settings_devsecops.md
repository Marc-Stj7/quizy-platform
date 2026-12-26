# ⚙️ Mise en place DevOps & DevSecOps — Réglages GitHub pas à pas

> **Projet :** React Quiz / Quizy · **Réalisé par :** Marcel (`Marc-Stj7`), projet académique et personnel
> **Dépôt :** `Marc-Stj7/quizy-platform` (public)
> **Version :** 2.3 (13/12/2026) — états vérifiés sur le dépôt par l'API (§3, §9, §10)
> 2.2 (01/12/2026) — §5.1 : `aquasecurity/setup-trivy` autorisée (appelée par `trivy-action` v0.35)
> 2.1 (30/11/2026) — projet mené seul : aucune approbation requise, pas de `CODEOWNERS`
> 2.0 (30/11/2026) — reprise de `react-quiz-projet` : comptes, actions autorisées, contrôles CI v2, adresses
> **Documents liés :** [CONTRIBUTING.md](../CONTRIBUTING.md) · [SECURITY.md](../SECURITY.md) · [DAT](DAT.md) · [Plan projet](PLAN-PROJET.md) · [Mise en place des outils](security/MISE-EN-PLACE-OUTILS.md) · [Guide CI/CD](security/GUIDE-CICD-SECURITE.md)

Ce guide décrit, clic par clic, comment configurer le dépôt GitHub pour appliquer la Charte Git et la Charte DevSecOps. Suivez le guide dans l'ordre et cochez chaque case : la vérification finale (§9) confirme que tout est en place.

---

## 0. Qui peut faire quoi ?

Seul un **administrateur** voit l'onglet **Settings** du dépôt. Le projet est personnel : Marcel (`Marc-Stj7`) en est le seul administrateur et le seul contributeur. Aucun collaborateur n'est invité.

Conséquences sur les réglages :

- GitHub ne permet pas d'approuver sa propre Pull Request : **aucune approbation n'est exigée** (§3). La relecture est faite à froid par l'auteur ([CONTRIBUTING §5, étape 6](../CONTRIBUTING.md#étape-6--auto-relecture-à-froid)).
- Il n'y a **pas de `CODEOWNERS`** : avec un seul propriétaire, ce fichier n'apporte rien et l'option *Require review from Code Owners* bloquerait toute fusion.
- Les garde-fous restent ceux qui ne dépendent pas d'un relecteur : PR obligatoire, CI verte, pas de force push, 2FA, Push protection.

---

## 1. Activer la double authentification (2FA)

À faire sur le compte `Marc-Stj7`.

1. Cliquez sur votre avatar (en haut à droite), puis **Settings**.
2. **Password and authentication → Two-factor authentication → Enable two-factor authentication**.
3. Choisissez **Authenticator app** (Google Authenticator, Microsoft Authenticator, Aegis…) et scannez le QR code.
4. **Téléchargez les codes de récupération** et rangez-les hors du dépôt (gestionnaire de mots de passe, papier).
5. Ajoutez une deuxième méthode si possible : **passkey** ou clé de sécurité.

✅ **Vérification :** déconnectez-vous puis reconnectez-vous. GitHub doit demander le code.

---

## 2. Réglages généraux du dépôt

**Settings → General**

### 2.1 Branche par défaut → `develop`

**Default branch → ⇄ → `develop` → Update**.

Pourquoi : toutes les PR doivent viser `develop` (CONTRIBUTING §2). Avec `develop` par défaut :
- GitHub propose `develop` comme cible quand on ouvre une PR ;
- les PR de **mises à jour de sécurité** de Dependabot visent `develop`. Ces PR suivent la branche par défaut et ignorent `target-branch` de `dependabot.yml`.

`main` reste la branche de production. On n'y fusionne que les PR de release.

### 2.2 Pull Requests

Dans la section **Pull Requests** :

- [x] **Allow merge commits** (pour les releases `develop` → `main`, CONTRIBUTING §6)
- [x] **Allow squash merging** (pour les PR vers `develop`, CONTRIBUTING §5 étape 7), avec *Default commit message* = **Pull request title**
- [ ] **Allow rebase merging** : décoché
- [x] **Always suggest updating pull request branches**
- [x] **Automatically delete head branches** (supprime la branche après la fusion)

### 2.3 Fonctionnalités

Dans **Features** : gardez **Issues** activé (une tâche = un ticket). Désactivez **Wikis**, puisque la documentation est dans `docs/`.

---

## 3. Protection des branches `main` et `develop`

**Settings → Branches → Add classic branch protection rule**

Créez **deux règles identiques** : la première avec *Branch name pattern* = `main`, la seconde avec `develop`.

| Option | Valeur | Pourquoi |
|--------|--------|----------|
| **Require a pull request before merging** | ✅ | Personne ne pousse directement (CONTRIBUTING §1) |
| ↳ Require approvals | ❌ | Projet personnel : GitHub refuse l'approbation de sa propre PR, la fusion serait impossible |
| ↳ Require review from Code Owners | ❌ | Pas de `CODEOWNERS` |
| **Require status checks to pass before merging** | ✅ (§8) | Sur un nouveau dépôt, à activer après une première exécution de la CI : avant, les vérifications n'apparaissent pas dans la liste |
| **Require conversation resolution before merging** | ✅ | Les commentaires laissés pendant l'auto-relecture, ou par un outil, sont traités |
| **Require linear history** | ❌ | Incompatible avec les merge commits de release sur `main` |
| **Do not allow bypassing the above settings** | ✅ | S'applique aussi à l'administrateur |
| **Allow force pushes** | ❌ | Interdit sur `main` et `develop` (CONTRIBUTING §9) |
| **Allow deletions** | ❌ | Empêche la suppression des branches |

Cliquez sur **Create**, puis recommencez pour l'autre branche.

> ⚠️ N'activez pas *Require approvals* ni *Require review from Code Owners* : seul sur le dépôt, vous ne pourriez plus rien fusionner.
>
> ⚠️ Avec *Do not allow bypassing*, l'administrateur passe lui aussi par une PR et attend une CI verte (une fois §8 en place). C'est voulu.

---

## 4. Sécurité du code

**Settings → Advanced Security**, anciennement **Code security and analysis**. Sur un dépôt public, toutes ces options sont gratuites.

| Option | Action | Risque couvert (SECURITY.md §2) |
|--------|--------|---------------------------------|
| **Private vulnerability reporting** | Enable | Signalement privé des failles (§1) |
| **Dependency graph** | Vérifier qu'il est activé | Nécessaire pour Dependabot |
| **Dependabot alerts** | Enable | R1 : dépendance vulnérable |
| **Dependabot security updates** | Enable | R1 : PR de correctif automatiques |
| **Grouped security updates** | Enable | Moins de PR Dependabot à relire |
| **Dependabot version updates** | Déjà configuré par `.github/dependabot.yml` | R1 |
| **Code scanning → CodeQL analysis** | Garder **Advanced** (workflow `.github/workflows/codeql.yml`). **Ne pas** activer *Default setup* en plus. Semgrep, Trivy, Gitleaks et Scorecard y envoient aussi leurs rapports (SARIF). | Analyse statique ([guide CI/CD §7](security/GUIDE-CICD-SECURITE.md#7-lire-les-rapports)) |
| **Secret Protection → Secret scanning** | Enable | R2 : secret committé |
| **Push protection** | Enable | R2 : bloque le push qui contient un secret |

✅ **Vérification :** l'onglet **Security** du dépôt affiche *Dependabot alerts*, *Code scanning* et *Secret scanning*, sans message « disabled ».

---

## 5. GitHub Actions

**Settings → Actions → General**

### 5.1 Actions autorisées (risque R6)

**Actions permissions → Allow Marc-Stj7, and select non-Marc-Stj7, actions and reusable workflows**

- [x] Allow actions created by GitHub
- Dans **Allow specified actions and reusable workflows**, saisissez :

```
aquasecurity/trivy-action@*, aquasecurity/setup-trivy@*, zaproxy/action-baseline@*, ossf/scorecard-action@*, opentofu/setup-opentofu@*
```

Ainsi, seules les actions officielles GitHub (`actions/*`, `github/codeql-action/*`) et ces actions d'outils de sécurité peuvent s'exécuter. `aquasecurity/setup-trivy` n'apparaît dans aucun workflow : `trivy-action` (v0.35 et suivantes) l'appelle en interne pour installer Trivy. Sans elle, les jobs `sca`, `iac` et `image` échouent dès le démarrage (« The action aquasecurity/setup-trivy… is not allowed »). Quand une action autorisée est mise à jour, vérifiez les actions qu'elle appelle (`uses:` dans son `action.yml`). Gitleaks et Semgrep tournent en binaire ou en conteneur, sans action tierce. Toute autre action ajoutée à un workflow sera bloquée.

### 5.2 Permissions du jeton

**Workflow permissions**

- (•) **Read repository contents and packages permissions**
- [ ] **Allow GitHub Actions to create and approve pull requests** : décoché

Les workflows déclarent déjà `permissions: contents: read`. Les jobs d'analyse demandent en plus `security-events: write` (envoi des rapports SARIF). Le job `deploy` demande `pages: write`, `id-token: write` et `contents: write` (SBOM attachés à la release) ; le job `scorecard` demande `id-token: write`.

### 5.3 PR venant de forks

**Fork pull request workflows from outside collaborators → Require approval for all external contributors**

Le dépôt est public : n'importe qui peut ouvrir une PR depuis un fork. Ce réglage empêche la CI de s'exécuter sur ce code sans votre accord.

Cliquez sur **Save** dans chaque section.

---

## 6. GitHub Pages (déploiement)

### 6.1 Source

**Settings → Pages → Build and deployment → Source → GitHub Actions**

Le job `deploy` de `ci.yml` publie le dossier `dist/`. Sans ce réglage, il échoue.

### 6.2 Autoriser le déploiement depuis les tags

Le déploiement se déclenche sur un tag `v*.*.*`. Par défaut, l'environnement `github-pages` n'accepte que la branche par défaut, et un déploiement depuis un tag serait refusé (*« Tag "v1.0.0" is not allowed to deploy to github-pages due to environment protection rules »*).

1. **Settings → Environments → `github-pages`**. L'environnement apparaît après le choix de la source au §6.1.
2. **Deployment branches and tags → Selected branches and tags**.
3. **Add deployment branch or tag rule → Ref type : Tag → Name pattern : `v*.*.*` → Add rule**.
4. Supprimez la règle sur la branche si vous ne voulez déployer **que** depuis les tags.

### 6.3 À prévoir dans le code (PR d'initialisation)

L'application est servie sous `https://marc-stj7.github.io/quizy-platform/`. Dans `vite.config.js`, il faut donc `base: '/quizy-platform/'`, et le chargement des banques (`public/banks/`) doit utiliser `import.meta.env.BASE_URL`.

---

## 7. Initialisation du projet

Dans `quizy-platform`, l'initialisation est faite : socle v2 sur `main` (commit initial), puis reprise de `react-quiz-projet` par des Pull Requests vers `develop` (documentation, application v1, épinglage des actions).

Pour un **nouveau dépôt** construit sur le même modèle, la PR d'initialisation (branche `chore/init-projet`, depuis `develop`) doit contenir :

- [ ] `package.json` avec les scripts appelés par la CI : `dev`, `build`, `preview`, `lint`, `format`, `test`, `coverage`, `validate:banks`, `sbom`
- [ ] Versions du [DAT §3](DAT.md#3-stack-technique) : Node 24 LTS, React 18, Vite 7, React Router 7, ESLint 9, Prettier 3, Vitest 4, React Testing Library 16
- [ ] `package-lock.json` **committé** : `npm ci` et le cache npm de la CI en ont besoin
- [ ] `vite.config.js` avec `base: '/<nom-du-depot>/'` et la configuration Vitest : environnement `jsdom`, couverture avec un seuil de 70 % (90 % sur `src/domain/` et `src/formats/`)
- [ ] `npm run lint`, `npm run coverage`, `npm run validate:banks` et `npm run build` passent en local

Message de commit, par exemple :

```
chore: initialise le projet vite + react avec eslint, prettier et vitest

Closes #1
```

✅ **Vérification :** sur la PR, les jobs `lint`, `test`, `test-cli`, `banks`, `sast`, `sca`, `secrets`, `iac` et `build` sont **verts**.

---

## 8. Rendre la CI obligatoire

Les vérifications n'apparaissent dans la liste qu'après **au moins une exécution réussie** de la CI.

**Settings → Branches → Edit** la règle `develop`, puis la règle `main` :

- [x] **Require status checks to pass before merging**
  - [x] **Require branches to be up to date before merging**
  - Dans *Search for status checks*, ajoutez : `lint`, `test`, `banks`, `sast`, `sca`, `secrets`, `iac`, `build`, `analyze` (CodeQL), et les quatre variantes Linux et Windows de `test-cli` (`test-cli (ubuntu-latest, 22)`, `test-cli (ubuntu-latest, 24)`, puis `windows-latest`)

Pour `main`, ajoutez aussi `image`, `dast` et les deux variantes macOS (`test-cli (macos-latest, 22)` et `test-cli (macos-latest, 24)`). Pas pour `develop` : GitHub manque parfois de machines macOS ([P05](pb4learn.md#p05--jobs-macos-annulés-sans-avoir-démarré)). Faites-le **après** une première exécution verte de la CI : une vérification qui n'a jamais tourné bloquerait toute fusion.

Cliquez sur **Save changes**.

---

## 9. Vérification finale

| # | Test | Résultat attendu | ✔ |
|---|------|------------------|---|
| 1 | Tenter `git push origin develop` avec un commit local | Refusé : `protected branch hook declined` | ☐ |
| 2 | Même chose sur `main` | Refusé, même pour l'administrateur | ☐ |
| 3 | Ouvrir une PR de test vers `develop` avec un test qui échoue | Bouton *Merge* bloqué tant que la CI est rouge (après §8) | ☐ |
| 4 | Corriger le test et pousser | CI verte, fusion possible sans approbation | ☐ |
| 5 | Committer un faux jeton (ex. `ghp_` + 36 caractères) sur une branche de test | Push bloqué par *Push protection* | ☐ |
| 6 | Onglet **Security** | Dependabot, Code scanning et Secret scanning actifs | ✅ |
| 7 | Onglet **Actions** après un push sur une branche | Workflow `CI` exécuté | ✅ |
| 8 | Après le premier tag `v2.0.0` | Site accessible sur `https://marc-stj7.github.io/quizy-platform/` | ✅ |
| 9 | Compte `Marc-Stj7` | 2FA active | ☐ |

> Pour le test 1, annulez ensuite le commit local avec `git reset --hard origin/develop`.
> Pour le test 5, supprimez la branche de test ensuite. Si le push passe malgré tout, considérez le jeton comme fuité (SECURITY.md §5).

---

## 10. Récapitulatif

| Réglage | Emplacement | Charte | État |
|---------|-------------|--------|------|
| 2FA | Compte → Password and authentication | SECURITY §6 | ☐ |
| Branche par défaut `develop` | Settings → General | CONTRIBUTING §2 | ✅ |
| Squash / merge commit, suppression auto des branches | Settings → General → Pull Requests | CONTRIBUTING §5–6 | ✅ |
| Protection `main` + `develop` | Settings → Branches | CONTRIBUTING §3 | ✅ |
| Dependabot, Secret scanning, Push protection, signalement privé | Settings → Advanced Security | SECURITY §6 | ✅ |
| Actions autorisées + jeton en lecture seule | Settings → Actions → General | SECURITY R6 | ✅ |
| Pages = GitHub Actions + tags `v*.*.*` autorisés | Settings → Pages / Environments | DAT §7 | ✅ |
| Socle et reprise de la v1 fusionnés, CI verte | PR vers `develop` | DAT §8 | ✅ |
| Vérifications CI obligatoires | Settings → Branches | CONTRIBUTING §3 | ✅ |
