# 🌿 Charte Git — Plan de Gestion de Configuration

> **Nom courant :** `CONTRIBUTING.md` / Charte Git
> **Nom formel :** Plan de Gestion de Configuration (PGC)
> **Auteur :** Marcel (`@Marc-Stj7`) — projet académique et personnel
> **Version :** 2.1 (30/11/2026) — projet mené seul : auto-relecture à froid au lieu de la relecture croisée, aucune approbation requise, pas de `CODEOWNERS`
> 2.0 (30/11/2026) — reprise dans `quizy-platform` : contrôles CI v2 (§3), crochet `pre-commit` (§5), relecture des banques de questions (§5, étape 6), jalons v2 (§6), sécurité au quotidien (§10)

Ce document définit les règles communes d'utilisation de Git et de GitHub. L'objectif : avancer **sans perte de code, avec un historique lisible et une CI toujours verte**, même en travaillant seul.

---

## 1. Principes fondamentaux

1. **`main` est toujours stable et déployable.** Personne ne pousse directement dessus.
2. **Une tâche = un ticket = une branche = une Pull Request.**
3. **Toute PR est relue à froid** par son auteur avant fusion : relire le diff complet sur GitHub, après une pause (étape 6).
4. **La CI doit être verte** (qualité, tests, sécurité, build : voir §3) avant toute fusion.
5. **On synchronise souvent** : `git pull` au début de chaque session de travail.
6. **Aucun secret dans le dépôt** (voir [SECURITY.md](SECURITY.md)).

---

## 2. Stratégie de branches (GitHub Flow simplifié + `develop`)

```
main      ●───────────────●───────────────────●──────▶  (production, tags v1.0.0…)
           \             / \                 /
develop     ●───●───●───●───●───●───●───●───●────────▶  (intégration)
                 \     /         \     /
feature/…         ●───●           ●───●                  (travail quotidien)
```

| Branche | Rôle | Créée depuis | Fusionnée dans | Protégée |
|---------|------|--------------|----------------|----------|
| `main` | Version livrée / production | — | — | ✅ Oui |
| `develop` | Intégration continue des fonctionnalités | `main` | `main` (release) | ✅ Oui |
| `feature/<id>-<description>` | Nouvelle fonctionnalité | `develop` | `develop` | ❌ |
| `fix/<id>-<description>` | Correction de bug | `develop` | `develop` | ❌ |
| `hotfix/<id>-<description>` | Correction urgente en production | `main` | `main` **et** `develop` | ❌ |
| `docs/<description>` | Documentation uniquement | `develop` | `develop` | ❌ |
| `chore/<description>` | Configuration, dépendances, CI | `develop` | `develop` | ❌ |

### Convention de nommage

- Minuscules, mots séparés par des tirets, sans accent.
- Préfixe obligatoire + numéro de ticket GitHub.

```
feature/12-ecran-accueil
feature/15-minuteur-question
fix/21-score-negatif
docs/wireframes-resultats
chore/ajout-dependabot
```

---

## 3. Protection des branches (à configurer sur GitHub)

**Settings → Branches → Add branch protection rule** pour `main` et `develop` :

- [x] Require a pull request before merging
- [ ] Require approvals : **désactivé** (GitHub ne permet pas d'approuver sa propre PR ; la relecture est faite à froid, étape 6)
- [ ] Require review from Code Owners : **désactivé** (pas de `CODEOWNERS` dans un projet personnel)
- [x] Require status checks to pass before merging : `lint`, `test`, `test-cli`, `banks`, `sast`, `sca`, `secrets`, `iac`, `build`, et `analyze` (CodeQL) — détail et ordre de mise en place : [settings_devsecops.md §8](docs/settings_devsecops.md#8-rendre-la-ci-obligatoire)
- [x] Require branches to be up to date before merging
- [x] Require conversation resolution before merging
- [x] Do not allow force pushes
- [x] Do not allow deletions

---

## 4. Convention des messages de commit (Conventional Commits)

### Format

```
<type>(<portée>): <description courte à l'impératif>

[corps optionnel : le pourquoi du changement]

[pied optionnel : Closes #12]
```

### Types autorisés

| Type | Usage | Exemple |
|------|-------|---------|
| `feat` | Nouvelle fonctionnalité | `feat(quiz): ajoute le minuteur de 30 secondes` |
| `fix` | Correction de bug | `fix(score): empêche un score négatif` |
| `docs` | Documentation | `docs(daf): ajoute les règles de gestion` |
| `style` | Formatage sans impact logique | `style: applique prettier` |
| `refactor` | Restructuration sans changement fonctionnel | `refactor(context): extrait le reducer` |
| `test` | Ajout ou modification de tests | `test(timer): couvre l'expiration du temps` |
| `chore` | Maintenance, dépendances | `chore(deps): met à jour vite en 5.4` |
| `ci` | Pipeline CI/CD | `ci: ajoute l'étape npm audit` |
| `perf` | Amélioration de performance | `perf(questions): met en cache le fichier JSON` |

### Règles

- Description de **72 caractères maximum**, à l'impératif, sans point final.
- Un commit = un changement logique. On évite les « fix stuff » ou « wip ».
- Référencer le ticket dans le pied : `Closes #12` ferme le ticket automatiquement à la fusion.

---

## 5. Flux de travail quotidien

### Étape 1 — Récupérer la dernière version

```powershell
git switch develop
```

```powershell
git pull origin develop
```

### Étape 2 — Créer sa branche depuis un ticket

```powershell
git switch -c feature/12-ecran-accueil
```

> **Une seule fois par clone**, activez le crochet qui bloque un commit contenant un secret ([mise en place §3.2](docs/security/MISE-EN-PLACE-OUTILS.md#32-après-le-clonage)) :
>
> ```powershell
> git config core.hooksPath .githooks
> ```

### Étape 3 — Travailler et committer régulièrement

```powershell
git add src/pages/Home.jsx
```

```powershell
git commit -m "feat(accueil): affiche la liste des catégories"
```

### Étape 4 — Rester à jour avec `develop` (au moins une fois par jour)

```powershell
git fetch origin
```

```powershell
git rebase origin/develop
```

> En cas de conflit : corriger les fichiers, puis `git add <fichier>` et `git rebase --continue`. En cas de doute : `git rebase --abort`, puis reprendre calmement (§9, commandes de secours).

### Étape 5 — Vérifier, pousser et ouvrir une Pull Request

Avant de pousser, lancez en local ce que la CI vérifiera :

```powershell
npm run format
```

```powershell
npm run lint
```

```powershell
npm test
```

```powershell
npm run validate:banks
```

Si des questions ont été ajoutées ou retirées, lancer d'abord `npm run count:banks`, qui met à jour les nombres de la taxonomie.

```powershell
git push -u origin feature/12-ecran-accueil
```

Puis ouvrir la PR sur GitHub vers `develop` en remplissant le [modèle de PR](.github/pull_request_template.md).

### Étape 6 — Auto-relecture à froid

Seul sur le projet, l'auteur est aussi le relecteur. Pour garder l'effet d'un regard extérieur :

- relire la PR **après une pause** (idéalement le lendemain), dans l'onglet *Files changed* de GitHub et non dans l'éditeur ;
- cocher la liste ci-dessous dans la description de la PR ;
- ne fusionner qu'avec une CI verte.

À vérifier :
- [ ] Le code répond au ticket et au [DAF](docs/DAF.md)
- [ ] La CI est verte
- [ ] Les tests couvrent le nouveau comportement
- [ ] Pas de `console.log`, de code commenté ou de secret
- [ ] Les noms de variables et de composants sont clairs
- [ ] L'interface respecte les [wireframes](docs/WIREFRAMES.md)
- [ ] Une banque de questions modifiée est relue sur le fond (bonne réponse, explication exacte) **et** sur la traduction
- [ ] Une PR qui touche `.github/`, `infra/` ou `docs/security/` suit la [liste de relecture d'infrastructure](docs/security/architecture/ARCHITECTURE-AS-CODE.md#9-liste-de-relecture-dune-pr-dinfrastructure)
- [ ] Une alerte de sécurité non corrigée est inscrite au [registre des exceptions](docs/security/GUIDE-CICD-SECURITE.md#6-registre-des-exceptions)

### Étape 7 — Fusion et nettoyage

- Fusion en **Squash and merge** vers `develop` (un commit propre par fonctionnalité).
- Suppression de la branche distante (bouton GitHub) puis en local :

```powershell
git switch develop
```

```powershell
git pull origin develop
```

```powershell
git branch -d feature/12-ecran-accueil
```

---

## 6. Livraison (release) et versionnage

Le projet suit le **versionnage sémantique** `MAJEUR.MINEUR.CORRECTIF` :

| Changement | Exemple |
|------------|---------|
| Correctif | `1.0.0` → `1.0.1` |
| Nouvelle fonctionnalité compatible | `1.0.1` → `1.1.0` |
| Changement incompatible | `1.1.0` → `2.0.0` |

### Procédure de release (réalisée par Marcel)

1. Ouvrir une PR `develop` → `main` intitulée `release: v1.0.0`.
2. Mettre à jour `CHANGELOG.md` et la version dans `package.json`.
3. Auto-relecture à froid de la PR de release (étape 6) et contrôle des [critères de sécurité d'une release](SECURITY.md#9-critères-de-sécurité-pour-une-release).
4. Fusion en **Merge commit** (pas de squash, pour conserver l'historique).
5. Créer le tag :

```powershell
git switch main
```

```powershell
git pull origin main
```

```powershell
git tag -a v1.0.0 -m "Version 1.0.0 - MVP du quiz"
```

```powershell
git push origin v1.0.0
```

6. Le tag déclenche le déploiement en production et attache les SBOM à la release (voir [DAT §8](docs/DAT.md#8-pipeline-cicd)).

### Jalons de version

**v1 (dépôt d'origine `react-quiz-projet`)**

| Version | Contenu |
|---------|---------|
| `v0.1.0` | Squelette du projet, CI en place |
| `v0.5.0` | Parcours de quiz complet (accueil → questions → résultat) |
| `v1.0.0` | MVP livré : minuteur, correction, meilleurs scores, tests ≥ 70 % |

**v2 (`quizy-platform`, feuille de route du [cahier des charges §7](docs/CAHIER-DES-CHARGES.md#7-feuille-de-route))**

| Version | Contenu |
|---------|---------|
| `v2.0.0` | Phase 1 : noyau partagé, format v2 et banques, CLI Quizy, examens blancs, chaîne de sécurité CI/CD |
| `v2.x` | Phase 2 : web v2 (ciblage par taxonomie, réponse de tête, « Je n'en savais rien », bascule EN / FR, exports filtrés, Préférences et styles d’interface) |
| `v3.x` | Phase 3 : plateforme multi-utilisateurs (API, comptes, classes, liens d'accès) |
| `v4.x` | Facultatif, après le projet : API en Spring Boot ([trajectoire](docs/MIGRATION-SPRING-BOOT.md)) |

---

## 7. Éviter les conflits

- **Une branche active à la fois** autant que possible ; sinon, rebaser souvent sur `develop` les branches qui touchent les mêmes fichiers (`App.jsx`, `QuizContext.jsx`, `package.json`, `public/banks/taxonomy.json`).
- **Petites PR** : moins de 400 lignes modifiées, fusionnées en moins de 48 h.
- **Dependabot** ouvre lui aussi des PR : les traiter vite, avant qu'elles ne divergent.
- **`package-lock.json`** : en cas de conflit, ne jamais le corriger à la main. Prendre la version de `develop` puis relancer `npm install`.

---

## 8. Fichiers à ne jamais committer

Le [`.gitignore`](.gitignore) exclut notamment :

```
node_modules/
dist/
coverage/
sbom/
results/
*.sarif
.env
.env.*
!.env.example
infra/compose/.env
.terraform/
*.tfstate
*.tfplan
*.log
.DS_Store
.vscode/*
!.vscode/extensions.json
```

`.terraform.lock.hcl`, lui, **est committé** : il fige les empreintes des fournisseurs OpenTofu.

---

## 9. Commandes de secours

| Situation | Commande |
|-----------|----------|
| Annuler les modifications d'un fichier non commité | `git restore <fichier>` |
| Retirer un fichier de l'index | `git restore --staged <fichier>` |
| Modifier le dernier commit (non poussé) | `git commit --amend` |
| Annuler un commit déjà poussé | `git revert <hash>` |
| Mettre de côté son travail | `git stash` puis `git stash pop` |
| Voir l'historique lisible | `git log --oneline --graph --all` |

> ⚠️ `git push --force` est interdit sur `main` et `develop`. Sur sa propre branche, utiliser `git push --force-with-lease` uniquement.

---

## 10. Sécurité au quotidien

| Situation | Que faire |
|-----------|-----------|
| Premier clone | `git config core.hooksPath .githooks` : Gitleaks bloque un commit qui contient un secret |
| Avant une PR qui touche les dépendances | `npm run security:local` (`npm audit`, Gitleaks, Trivy) |
| Ajout d'une dépendance | Justification dans la PR ([politique](docs/security/MISE-EN-PLACE-OUTILS.md#4-politique-des-dépendances)) |
| La CI signale une faille | La corriger avec la [fiche de remédiation](docs/security/playbooks/README.md), ou l'inscrire au [registre des exceptions](docs/security/GUIDE-CICD-SECURITE.md#6-registre-des-exceptions) |
| Un secret a été committé, même sur une branche locale | Le révoquer d'abord : [RB-01](docs/security/runbooks/RB-01-fuite-secret.md) |
| Une personne extérieure signale une faille | [SECURITY.md](SECURITY.md) et [RB-05](docs/security/runbooks/RB-05-vulnerabilite-signalee.md) |
