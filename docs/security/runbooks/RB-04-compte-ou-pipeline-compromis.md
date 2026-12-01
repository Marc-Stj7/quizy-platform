# 🚨 RB-04 — Compte GitHub ou pipeline CI compromis

> **Gravité par défaut :** Critique · **Première action sous :** 15 minutes
> **Responsable d'incident :** Marcel (son propre compte : agir depuis un appareil sûr, support GitHub si l'accès est perdu) · **Dernière revue :** 29/11/2026

## Déclencheurs
- Commit, tag, release, branche ou workflow que personne n'a créé.
- Nouvelle clé SSH, clé de déploiement, application OAuth ou GitHub App inconnue.
- Exécution de workflow inattendue (heure, branche, durée), déploiement non prévu.
- Alerte GitHub (« connexion depuis un nouvel appareil », 2FA désactivée).
- Résultat d'un [RB-01](RB-01-fuite-secret.md) ou [RB-03](RB-03-dependance-vulnerable.md) montrant un usage malveillant.

## Objectif
L'attaquant n'a plus aucun accès ; le code et les versions livrées sont revenus à un état vérifié ; tous les secrets accessibles ont changé.

## Étapes

### 1. Contenir (≤ 15 min)
1. **Sécuriser le compte** touché, depuis un appareil sain :
   - changer le mot de passe ;
   - Settings → Sessions : *Revoke* sur toutes les sessions ;
   - vérifier que la 2FA est active et que les méthodes de récupération sont les bonnes.
2. **Révoquer les accès** du compte : Settings → SSH and GPG keys, Developer settings (PAT), Applications (OAuth, GitHub Apps) — supprimer tout ce qui est inconnu ou inutile.
3. **Geler le pipeline** : dépôt → Settings → Actions → *Disable actions*.
4. **Geler le déploiement** : Settings → Environments → `github-pages` (et `production` en phase 3) → ajouter une approbation manuelle obligatoire, ou désactiver.

### 2. Évaluer (≤ 4 h)
1. Journal de sécurité du compte (Settings → Security log) : connexions, jetons créés, réglages modifiés.
2. Activité du dépôt sur la période :
   ```bash
   git fetch --all --tags && git log --all --since="7 days ago" --pretty="%h %an %ae %ad %s" --date=iso
   ```
   ```bash
   gh run list --limit 50
   ```
   ```bash
   gh release list
   ```
3. Fichiers sensibles modifiés : `.github/workflows/`, `package.json` (scripts), `package-lock.json`, `infra/`, `public/banks/`.
4. Lister **tous les secrets** que l'attaquant a pu lire : secrets Actions du dépôt et des environnements, jetons du compte, secrets cloud.

### 3. Éradiquer
1. Faire tourner **chaque** secret listé ([RB-01](RB-01-fuite-secret.md)).
2. Annuler les commits malveillants par des commits de retour (`git revert`), passés par une PR et relus à froid ; supprimer les tags et releases malveillants :
   ```bash
   gh release delete <tag> --yes && git push origin --delete <tag>
   ```
3. Supprimer branches, clés de déploiement, webhooks et environnements inconnus (Settings → Webhooks, Deploy keys, Environments).
4. Réappliquer les protections de branche si elles ont été modifiées ([mise en place §6](../MISE-EN-PLACE-OUTILS.md#6-réglages-github-une-fois)).

### 4. Rétablir et vérifier
1. Réactiver Actions ; lancer la CI complète sur `main`.
2. Redéployer **le dernier tag vérifié** (ou un nouveau tag issu d'un commit relu).
3. Si une version compromise a été servie (site GitHub Pages modifié) : comparer `dist/` reconstruit au contenu servi, puis prévenir les utilisateurs.
4. OpenSSF Scorecard : relancer le workflow hebdomadaire et vérifier `Branch-Protection`, `Token-Permissions`, `Dangerous-Workflow`.

### 5. Communiquer

| Qui | Quand | Quoi |
|-----|-------|------|
| Autre membre | Immédiatement | Compte touché, gel en cours |
| Enseignant référent | Sous 24 h | Résumé, impact, mesures |
| Utilisateurs | Si une version compromise a été servie | Période, risque, action conseillée |
| Organisations clientes (phase 3) | Sans délai si leurs données ont pu être touchées | [RB-06](RB-06-fuite-de-donnees.md) |

## Critères de clôture
- [ ] Compte sécurisé (mot de passe, sessions, 2FA, clés, jetons, applications).
- [ ] Tous les secrets accessibles tournés.
- [ ] Code, tags, releases et réglages revenus à un état vérifié ; CI verte.
- [ ] Version saine déployée.

## Leçons
Comment l'accès a-t-il été obtenu (hameçonnage, jeton trop large, appareil infecté) ? Les jetons avaient-ils une durée et des droits minimaux ? Faut-il des clés de sécurité matérielles pour les deux mainteneurs ?
