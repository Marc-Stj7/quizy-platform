# 🚨 RB-XX — <Titre de l'incident>

> **Gravité par défaut :** <Critique | Haute | Moyenne> · **Délai de première action :** <ex. 15 min>
> **Responsable d'incident :** Marcel · **Suppléant :** Mickael · **Dernière revue :** <JJ/MM/AAAA>

## Déclencheurs
- <Alerte d'outil, message, constat qui lance ce runbook>

## Objectif
<En une phrase : ce qui doit être vrai à la fin.>

## Avant de commencer
- [ ] Ouvrir un ticket privé (ou un *security advisory* brouillon) « INC-AAAAMMJJ-<sujet> » et y noter **chaque action avec l'heure**.
- [ ] Prévenir l'autre membre de l'équipe.
- [ ] Ne rien supprimer qui pourrait servir de preuve (journaux, commits) avant de l'avoir copié.

## Étapes

### 1. Contenir (<délai>)
1. <Action> — commande :
   ```bash
   <commande>
   ```

### 2. Évaluer (<délai>)
1. <Questions à trancher : périmètre, durée d'exposition, données touchées>

### 3. Éradiquer (<délai>)
1. <Action>

### 4. Rétablir et vérifier
1. <Action>
2. <Vérification qui prouve que c'est réglé>

### 5. Communiquer
| Qui | Quand | Quoi |
|-----|-------|------|
| | | |

## Critères de clôture
- [ ] <Condition vérifiable>

## Leçons (après l'incident, sous 5 jours ouvrés)
- Chronologie, cause racine (« 5 pourquoi »), ce qui a bien marché, ce qui manquait.
- Actions préventives (ticket, responsable, échéance).
- Mises à jour : ce runbook, le [modèle de menaces](../THREAT-MODEL.md), le [registre des exceptions](../GUIDE-CICD-SECURITE.md#6-registre-des-exceptions).
