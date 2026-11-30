# 🚨 RB-03 — Dépendance npm vulnérable ou malveillante

> **Gravité par défaut :** Haute · **Paquet malveillant :** Critique
> **Première action sous :** 24 h (malveillant : 1 h)
> **Responsable d'incident :** Marcel · **Suppléant :** Mickael · **Dernière revue :** 29/11/2026

## Déclencheurs
- `npm audit` ou Trivy en échec dans le job `sca` ; alerte Dependabot.
- Annonce publique d'une faille ou d'un paquet compromis (avis GitHub, blog de sécurité, npm).

## Objectif
Plus aucune version vulnérable n'est **livrée** ; pour un paquet malveillant, aucun secret ni aucun build n'a été compromis, ou les conséquences sont traitées.

## Avant de commencer
- [ ] Ticket `INC-AAAAMMJJ-dep-<paquet>` ouvert.
- [ ] Déterminer le cas : **A — vulnérable** (bug de sécurité) ou **B — malveillant** (code volontairement nuisible, compte de mainteneur compromis). Cas B : aller directement à la section B.

---

## A. Dépendance vulnérable

### 1. Mesurer l'exposition (≤ 2 h)
```bash
npm audit --json > npm-audit.json
```
```bash
npm ls <paquet> --all
```
- **Dépendance d'exécution** (livrée au navigateur ou dans l'API) ou **de développement** (build, tests) ?
- Le code vulnérable est-il **atteint** ? (ex. une ReDoS dans une fonction qu'on n'appelle jamais sur des données externes)
- Quelles **versions déjà livrées** sont touchées ? Rescanner les SBOM des releases :
  ```bash
  for f in sbom/releases/*.cdx.json; do echo "== $f"; trivy sbom --severity HIGH,CRITICAL --quiet "$f"; done
  ```

### 2. Corriger (selon le délai du [guide §5](../GUIDE-CICD-SECURITE.md#5-délais-de-correction))

| Situation | Action |
|-----------|--------|
| Correctif compatible | `npm update <paquet>` puis vérifier `package-lock.json` |
| Le correctif est une version majeure du paquet direct | Branche dédiée, montée de version, tests ; lire le journal des changements |
| Dépendance transitive bloquée par un parent | Mettre à jour le parent ; sinon **override** ciblé dans `package.json` : `"overrides": { "<paquet>": "^7.0.5" }` |
| Pas de correctif | Remplacer le paquet, retirer la fonctionnalité, ou atténuer + **exception datée** |

```bash
npm ci && npm test && npm run build
```

### 3. Livrer
1. PR relue, CI verte (`sca` passe).
2. Si une version livrée était exploitable : publier une **version corrective** (`vX.Y.Z+1`) et la noter dans la release (« Correctif de sécurité : CVE-… »).

---

## B. Paquet malveillant (attaque de la chaîne d'approvisionnement)

### 1. Contenir (≤ 1 h)
1. **Geler** : désactiver temporairement GitHub Actions (Settings → Actions → *Disable actions*) et suspendre les fusions.
2. Le paquet a-t-il été **installé** chez nous ? Chercher la version malveillante dans l'historique du lockfile :
   ```bash
   git log -p -- package-lock.json | grep -n "<paquet>" | head
   ```
3. S'il a été installé **en CI** ou **sur un poste** : considérer **tous les secrets accessibles** comme compromis → [RB-01](RB-01-fuite-secret.md) pour chacun (secrets GitHub Actions, jetons des postes, `.npmrc`).
4. Signaler le paquet à npm (page du paquet → *Report malware*).

### 2. Éradiquer
1. Épingler une version saine connue (ou retirer le paquet) ; régénérer le lockfile depuis une base propre ; supprimer `node_modules` partout.
2. Postes touchés : supprimer le cache npm (`npm cache clean --force`), changer les mots de passe et jetons stockés sur le poste.
3. Vérifier que le **bundle livré** ne contient pas de code injecté : reconstruire depuis le dernier tag sain et comparer les empreintes des fichiers `dist/` à celles de la release en ligne.

### 3. Rétablir
1. Réactiver Actions ; reconstruire et redéployer depuis un commit vérifié.
2. Si un bundle compromis a été servi aux utilisateurs : prévenir (README, page de l'application) et, en phase 3, déclencher [RB-06](RB-06-fuite-de-donnees.md) si des données ont pu être exfiltrées.

---

## Communiquer

| Qui | Quand | Quoi |
|-----|-------|------|
| Autre membre | Immédiatement (cas B) | Gel, secrets à faire tourner |
| Utilisateurs | Si une version livrée était exploitable ou compromise | Version corrigée, action attendue |

## Critères de clôture
- [ ] `npm audit --audit-level=high` et Trivy propres, ou exception datée.
- [ ] Versions livrées vulnérables : correctif publié.
- [ ] Cas B : secrets tournés, build sain redéployé, paquet signalé.

## Leçons
L'override est-il toujours nécessaire (à retirer dès que le parent est corrigé) ? `npm ci --ignore-scripts` aurait-il bloqué le cas B ? La politique d'ajout de dépendances ([mise en place §4](../MISE-EN-PLACE-OUTILS.md#4-politique-des-dépendances)) a-t-elle été suivie ?
