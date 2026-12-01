# 🚨 RB-06 — Fuite de données personnelles (phase 3)

> **Gravité par défaut :** Critique · **Première action sous :** 1 h
> **Responsable d'incident :** Marcel · **Dernière revue :** 29/11/2026
> **Rappel :** chaque organisation cliente est **responsable de traitement** ; l'éditeur de la plateforme (Marcel) est **sous-traitant** ([SECURITY.md §8](../../../SECURITY.md#8-données-personnelles-phase-3)).

## Déclencheurs
- Accès non autorisé constaté aux données d'apprenants (journaux, alerte, signalement).
- Résultats ou comptes visibles par une mauvaise organisation (défaut d'autorisation, IDOR).
- Sauvegarde, export ou base exposés publiquement.
- Conséquence d'un [RB-01](RB-01-fuite-secret.md), [RB-03](RB-03-dependance-vulnerable.md) ou [RB-04](RB-04-compte-ou-pipeline-compromis.md).

## Objectif
La fuite est arrêtée, son périmètre est connu, les organisations concernées sont informées **sans retard** pour remplir leurs propres obligations, et la cause est corrigée.

## Étapes

### 1. Contenir (≤ 1 h)
1. Fermer la porte selon la cause :
   - défaut d'autorisation : désactiver la route ou la fonctionnalité (déploiement d'un correctif ou retour à la version précédente) ;
   - identifiants volés : invalider toutes les sessions (changer le secret de session), réinitialiser les comptes concernés ;
   - stockage exposé : retirer l'accès public, faire tourner les clés.
2. **Préserver les preuves** avant tout nettoyage : copier les journaux d'accès (nginx, API, PostgreSQL, Azure Activity Log) sur la période, avec leurs horodatages.

### 2. Évaluer (≤ 24 h)

| Question | Réponse à noter |
|----------|-----------------|
| Quelles données ? (nom, e-mail, résultats, réponses, journaux) | |
| Combien de personnes ? Des **mineurs** ? | |
| Quelles **organisations** ? | |
| Période d'exposition (début, fin) | |
| Données **lues**, **modifiées** ou **supprimées** ? | |
| Données chiffrées ou rendues inintelligibles ? | |
| Risque pour les personnes (faible, élevé) | |

Requêtes utiles (adapter au schéma) :
```sql
SELECT organization_id, count(*) FROM attempts WHERE id = ANY($1) GROUP BY organization_id;
```
```sql
SELECT actor_id, action, target, created_at FROM audit_log WHERE created_at BETWEEN $1 AND $2 ORDER BY created_at;
```

### 3. Notifier

| Qui | Délai | Contenu |
|-----|-------|---------|
| **Chaque organisation concernée** (responsable de traitement) | **Sans retard injustifié**, dès que la fuite est confirmée, même si l'enquête continue | Nature de la fuite, catégories et nombre approximatif de personnes et de données, conséquences probables, mesures prises et proposées, contact |
| Autorité de protection des données | **Par l'organisation** (responsable de traitement), selon la loi applicable. Sous le RGPD : dans les **72 h** suivant la prise de connaissance | L'éditeur fournit à l'organisation toutes les informations nécessaires |
| Personnes concernées | Par l'organisation, si le risque pour elles est élevé | Message clair, mesures à prendre (ex. changer de mot de passe) |
| Enseignant référent | Sous 24 h | Résumé |

L'éditeur **ne contacte pas directement** les apprenants d'une organisation sans l'accord de celle-ci, sauf urgence pour leur sécurité (ex. réutilisation de mot de passe).

### 4. Éradiquer et rétablir
1. Corriger la cause (ex. contrôle d'autorisation manquant : [PB-05](../playbooks/PB-05-idor-acces-croise.md)) avec un **test d'accès croisé** qui aurait détecté la faille.
2. Restaurer les données modifiées ou supprimées depuis la dernière sauvegarde saine.
3. Réactiver la fonctionnalité après relecture.

### 5. Documenter
Tenir un registre de la violation (même si aucune notification n'est obligatoire) : faits, effets, mesures, dates.

## Critères de clôture
- [ ] Fuite arrêtée ; cause corrigée et testée.
- [ ] Organisations concernées notifiées, avec les informations demandées.
- [ ] Registre de la violation complété.
- [ ] Modèle de menaces mis à jour (T33, T34 ou nouvelle menace).

## Leçons
Quel contrôle aurait dû arrêter la fuite (test d'accès croisé, revue, règle SAST) ? La durée de conservation des données était-elle respectée ? Les journaux ont-ils suffi pour mesurer le périmètre ?
