# ⚙️ Mise en place DevOps & DevSecOps — Réglages GitHub pas à pas

> **Projet :** React Quiz / Quizy · **Réalisé par :** Mickael & Marcel, ensemble
> **Dépôt :** `Marc-Stj7/quizy-platform` (public)
> **Version :** 2.0 (30/11/2026) — reprise de `react-quiz-projet` : comptes, actions autorisées, contrôles CI v2, adresses
> **Documents liés :** [CONTRIBUTING.md](../CONTRIBUTING.md) · [SECURITY.md](../SECURITY.md) · [DAT](DAT.md) · [Plan projet](PLAN-PROJET.md) · [Mise en place des outils](security/MISE-EN-PLACE-OUTILS.md) · [Guide CI/CD](security/GUIDE-CICD-SECURITE.md)

Ce guide décrit, clic par clic, comment configurer le dépôt GitHub pour appliquer la Charte Git et la Charte DevSecOps. La mise en place se fait **en binôme** : l'un manipule, l'autre lit le guide et vérifie chaque case.

---

## 0. Qui peut faire quoi ?

Seul un **administrateur** voit l'onglet **Settings** du dépôt. Marcel (`Marc-Stj7`) est administrateur. Mickael (`06Mike-hub`) doit être invité avec le rôle **Write** : **Settings → Collaborators → Add people → `06Mike-hub` → Write**. Sans ce rôle, la ligne de Mickael dans `CODEOWNERS` est ignorée.

| Étape | Manipulation | Vérification |
|-------|--------------|--------------|
| 1. 2FA | Chacun sur son propre compte | L'autre membre |
| 2. Réglages généraux | Marcel (écran partagé) | Mickael |
| 3. Protection des branches | Marcel (écran partagé) | Mickael (test de push, §9) |
| 4. Sécurité du code | Marcel (écran partagé) | Mickael |
| 5. GitHub Actions | Marcel (écran partagé) | Mickael |
| 6. GitHub Pages | Marcel (écran partagé) | Mickael |
| 7. Initialisation du projet | Les deux (programmation en binôme) | PR relue par l'autre |
| 8. Vérifications obligatoires de la CI | Marcel (écran partagé) | Mickael |

> 💡 Pour que Mickael puisse aussi manipuler les réglages, Marcel peut lui donner le rôle **Admin** : **Settings → Collaborators → rôle de `06Mike-hub` → Admin**. Sinon, faites ces étapes en partage d'écran.

---

## 1. Activer la double authentification (2FA) — chacun sur son compte

À faire par **Mickael et Marcel**, chacun sur son compte.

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
| ↳ Require approvals | ✅ **1** | Relecture croisée obligatoire |
| ↳ Dismiss stale pull request approvals when new commits are pushed | ✅ | Un nouveau commit doit être relu à nouveau |
| ↳ Require review from Code Owners | ✅ | Le relecteur est désigné par `.github/CODEOWNERS` |
| ↳ Require approval of the most recent reviewable push | ✅ | On ne peut pas approuver son propre dernier push |
| **Require status checks to pass before merging** | ⏳ **plus tard** (§8) | Une vérification n'apparaît dans la liste qu'après une première exécution de la CI |
| **Require conversation resolution before merging** | ✅ | Tous les commentaires de relecture sont traités |
| **Require linear history** | ❌ | Incompatible avec les merge commits de release sur `main` |
| **Do not allow bypassing the above settings** | ✅ | S'applique aussi à l'administrateur |
| **Allow force pushes** | ❌ | Interdit sur `main` et `develop` (CONTRIBUTING §9) |
| **Allow deletions** | ❌ | Empêche la suppression des branches |

Cliquez sur **Create**, puis recommencez pour l'autre branche.

> ⚠️ Avant d'activer *Require review from Code Owners*, `CODEOWNERS` doit contenir les vrais identifiants (`@06Mike-hub`, `@Marc-Stj7`) et Mickael doit avoir **accepté l'invitation**. Sinon, aucune PR ne pourra être approuvée.
>
> ⚠️ Avec *Do not allow bypassing*, une PR ne peut être fusionnée qu'après l'approbation de l'autre membre. C'est voulu.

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
aquasecurity/trivy-action@*, zaproxy/action-baseline@*, ossf/scorecard-action@*, opentofu/setup-opentofu@*
```

Ainsi, seules les actions officielles GitHub (`actions/*`, `github/codeql-action/*`) et ces quatre actions d'outils de sécurité peuvent s'exécuter. Gitleaks et Semgrep tournent en binaire ou en conteneur, sans action tierce. Toute autre action ajoutée à un workflow sera bloquée.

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

Pour un **nouveau dépôt** construit sur le même modèle, la PR d'initialisation (branche `chore/init-projet`, depuis `develop`, en binôme) doit contenir :

- [ ] `package.json` avec les scripts appelés par la CI : `dev`, `build`, `preview`, `lint`, `format`, `test`, `coverage`, `validate:banks`, `sbom`
- [ ] Versions du [DAT §3](DAT.md#3-stack-technique) : Node 24 LTS, React 18, Vite 7, React Router 7, ESLint 9, Prettier 3, Vitest 4, React Testing Library 16
- [ ] `package-lock.json` **committé** : `npm ci` et le cache npm de la CI en ont besoin
- [ ] `vite.config.js` avec `base: '/<nom-du-depot>/'` et la configuration Vitest : environnement `jsdom`, couverture avec un seuil de 70 % (90 % sur `src/domain/` et `src/formats/`)
- [ ] `.github/CODEOWNERS` avec les vrais identifiants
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
  - Dans *Search for status checks*, ajoutez : `lint`, `test`, `banks`, `sast`, `sca`, `secrets`, `iac`, `build`, `analyze` (CodeQL), et les six variantes de `test-cli` (`test-cli (ubuntu-latest, 22)`, `test-cli (ubuntu-latest, 24)`, puis `windows-latest` et `macos-latest`)

Pour `main`, ajoutez aussi `image` et `dast`. Faites-le **après** une première exécution verte de la CI : une vérification qui n'a jamais tourné bloquerait toute fusion.

Cliquez sur **Save changes**.

---

## 9. Vérification finale — ensemble

| # | Test | Résultat attendu | ✔ |
|---|------|------------------|---|
| 1 | Mickael tente `git push origin develop` avec un commit local | Refusé : `protected branch hook declined` | ☐ |
| 2 | Marcel tente la même chose sur `main` | Refusé, même pour l'administrateur | ☐ |
| 3 | Ouvrir une PR de test vers `develop` sans approbation | Bouton *Merge* bloqué : « Review required » | ☐ |
| 4 | Pousser un nouveau commit après l'approbation | L'approbation est annulée | ☐ |
| 5 | Committer un faux jeton (ex. `ghp_` + 36 caractères) sur une branche de test | Push bloqué par *Push protection* | ☐ |
| 6 | Onglet **Security** | Dependabot, Code scanning et Secret scanning actifs | ☐ |
| 7 | Onglet **Actions** après un push sur une branche | Workflow `CI` exécuté | ☐ |
| 8 | Après le premier tag `v2.0.0` | Site accessible sur `https://marc-stj7.github.io/quizy-platform/` | ☐ |
| 9 | Chaque membre | 2FA active sur son compte | ☐ |

> Pour le test 1, annulez ensuite le commit local avec `git reset --hard origin/develop`.
> Pour le test 5, supprimez la branche de test ensuite. Si le push passe malgré tout, considérez le jeton comme fuité (SECURITY.md §5).

---

## 10. Récapitulatif

| Réglage | Emplacement | Charte | État |
|---------|-------------|--------|------|
| 2FA (×2) | Compte → Password and authentication | SECURITY §6 | ☐ |
| Branche par défaut `develop` | Settings → General | CONTRIBUTING §2 | ☐ |
| Squash / merge commit, suppression auto des branches | Settings → General → Pull Requests | CONTRIBUTING §5–6 | ☐ |
| Protection `main` + `develop` | Settings → Branches | CONTRIBUTING §3 | ☐ |
| Dependabot, Secret scanning, Push protection, signalement privé | Settings → Advanced Security | SECURITY §6 | ☐ |
| Actions autorisées + jeton en lecture seule | Settings → Actions → General | SECURITY R6 | ☐ |
| Pages = GitHub Actions + tags `v*.*.*` autorisés | Settings → Pages / Environments | DAT §7 | ☐ |
| Socle et reprise de la v1 fusionnés, CI verte | PR vers `develop` | DAT §8 | ☐ |
| Vérifications CI obligatoires | Settings → Branches | CONTRIBUTING §3 | ☐ |
