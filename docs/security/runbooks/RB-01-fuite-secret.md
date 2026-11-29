# 🚨 RB-01 — Fuite d'une clé API ou d'un secret

> **Gravité par défaut :** Critique · **Première action sous :** 15 minutes
> **Responsable d'incident :** Marcel · **Suppléant :** Mickael · **Dernière revue :** 29/11/2026

## Déclencheurs
- Alerte **Gitleaks** (pré-commit ou job `secrets`), alerte **GitHub secret scanning** ou blocage **push protection**.
- Un secret visible dans un journal de CI, une capture d'écran, un message, un ticket.
- E-mail d'un fournisseur (« votre jeton a été trouvé publiquement et révoqué »).
- Usage anormal constaté sur un compte de service.

## Objectif
Le secret exposé **ne permet plus aucun accès**, un nouveau secret est en place hors du code, et on sait s'il a été utilisé par quelqu'un d'autre.

> ⚠️ **Règle d'or :** un secret publié est **compromis**, même quelques secondes, même sur une branche supprimée. Les robots copient GitHub en continu. **Révoquer d'abord ; nettoyer l'historique ensuite.** Supprimer la ligne ou réécrire l'historique sans révoquer ne protège de rien.

## Avant de commencer
- [ ] Ticket privé `INC-AAAAMMJJ-secret` ouvert ; heure de détection notée.
- [ ] Autre membre prévenu.
- [ ] Identifier **le type de secret** (tableau ci-dessous) **sans le recopier** dans le ticket : noter son nom, pas sa valeur.

## Étapes

### 1. Contenir : révoquer (≤ 15 min)

| Secret | Révocation | Remplacement |
|--------|-----------|--------------|
| Jeton GitHub (PAT) | Settings → Developer settings → Personal access tokens → *Delete* | Nouveau jeton **à granularité fine**, durée ≤ 90 jours, droits minimaux |
| Secret GitHub Actions | Régénérer chez le fournisseur, puis `gh secret set NOM --env production` | — |
| Mot de passe PostgreSQL (phase 3) | `ALTER ROLE quiz_app WITH PASSWORD '<nouveau>';` (en `quizy_admin`) | Nouvelle valeur dans Key Vault (Azure) ou dans `/etc/quizy/secrets/db_password` (Compose) |
| Secret de session (phase 3) | Nouvelle valeur aléatoire (`openssl rand -base64 48`) | Toutes les sessions sont invalidées : prévenir que chacun devra se reconnecter |
| Clé SMTP | Console du fournisseur d'e-mails → révoquer la clé | Nouvelle clé dans le coffre |
| Secret d'application Azure | Entra ID → App registrations → Certificates & secrets → supprimer | **Ne pas recréer** : passer à l'identité fédérée OIDC ([PB-03](../playbooks/PB-03-mauvaise-configuration-iam.md)) |
| Clé d'API tierce | Console du fournisseur → révoquer | Nouvelle clé, droits minimaux |

Mettre à jour la nouvelle valeur **là où l'application la lit** (coffre de secrets, environnement GitHub, `/etc/quizy/secrets/` du serveur), puis redémarrer le service :

```bash
docker compose -f infra/compose/docker-compose.yml --env-file infra/compose/.env up -d --force-recreate api
```

```bash
az containerapp revision restart --name ca-quizy-api --resource-group rg-quizy-prod --revision <nom-de-revision>
```

### 2. Évaluer : le secret a-t-il servi ? (≤ 2 h)

1. **Depuis quand** est-il exposé ? Premier commit qui le contient :
   ```bash
   git log -S "<début-unique-du-secret>" --all --oneline --reverse | head -1
   ```
   (taper la commande dans un terminal local, sans l'enregistrer dans le ticket)
2. **Où** est-il visible ? Dépôt public, fork, artefact CI, journal, issue, PR, capture.
3. **A-t-il été utilisé ?**
   - GitHub : Settings → Security log ; pour une organisation, *Audit log* filtré sur le jeton.
   - Azure : journal d'activité sur la période d'exposition :
     ```bash
     az monitor activity-log list --offset 7d --query "[?caller!='<identite-attendue>']" -o table
     ```
   - PostgreSQL : connexions inhabituelles dans les journaux (adresses IP, heures).
   - Fournisseur tiers : historique d'usage de la clé.
4. Si un **usage malveillant** est constaté : gravité confirmée Critique, passer aussi à [RB-04](RB-04-compte-ou-pipeline-compromis.md) (et [RB-06](RB-06-fuite-de-donnees.md) si des données ont pu être lues).

### 3. Éradiquer : retirer le secret du code et de l'historique

1. Retirer le secret du fichier ; le remplacer par une lecture de variable d'environnement ([PB-04](../playbooks/PB-04-secrets-dans-le-code.md)). Vérifier que le fichier réel (`.env`) est dans `.gitignore`.
2. Si le secret est **dans un commit poussé**, nettoyer l'historique (hygiène, une fois la révocation faite) :
   ```bash
   git clone --mirror https://github.com/Marc-Stj7/quizy-platform.git
   ```
   ```bash
   printf '%s\n' '<valeur-du-secret>==>***SUPPRIME***' > /tmp/remplacements.txt
   ```
   ```bash
   cd quizy-platform.git && git filter-repo --replace-text /tmp/remplacements.txt
   ```
   ```bash
   git push --force --mirror
   ```
   ```bash
   shred -u /tmp/remplacements.txt
   ```
   - La protection de branche doit être levée **temporairement** pour le `push --force`, puis rétablie.
   - Chaque membre **reclone** le dépôt (un ancien clone réintroduirait le secret).
   - Les vues en cache, les références de PR et les **forks** gardent l'ancien historique : ouvrir une demande au support GitHub pour purger les caches ; c'est une raison de plus pour laquelle seule la révocation compte.
3. Si Gitleaks n'avait pas détecté ce format : ajouter une règle dans `.gitleaks.toml` et un test (fichier factice) qui la déclenche.

### 4. Rétablir et vérifier
1. L'application fonctionne avec le nouveau secret (connexion, envoi d'e-mail, déploiement).
2. L'**ancien** secret est refusé (tester avec précaution, depuis un poste maîtrisé).
3. Gitleaks propre sur tout l'historique :
   ```bash
   gitleaks git --redact --verbose
   ```
4. L'alerte GitHub secret scanning est fermée avec la raison « Revoked ».

### 5. Communiquer

| Qui | Quand | Quoi |
|-----|-------|------|
| Autre membre | Immédiatement | Type de secret, heure, révocation faite |
| Enseignant référent | Si secret de production ou usage malveillant | Résumé et mesures |
| Organisations clientes (phase 3) | Si usage malveillant avec accès possible à leurs données | Voir RB-06 |

## Critères de clôture
- [ ] Ancien secret révoqué et refusé.
- [ ] Nouveau secret stocké hors du code (coffre, environnement GitHub, `.env` hors Git).
- [ ] Aucun usage malveillant constaté, ou RB-04 / RB-06 ouverts.
- [ ] Historique nettoyé si le secret avait été poussé ; membres reclonés.
- [ ] Gitleaks propre ; règle ajoutée si nécessaire.

## Leçons
Comment le secret est-il arrivé dans le code (fichier d'exemple, copier-coller, script de test) ? Le crochet pré-commit était-il actif chez l'auteur (`git config core.hooksPath`) ? Faut-il raccourcir la durée de vie de ce type de secret ?
