# 🚨 Runbooks de réponse aux incidents

> **Responsable d'incident :** Marcel · **Suppléant :** Mickael · **Version :** 1.0 (29/11/2026)
> **Modèle vierge :** [RUNBOOK-TEMPLATE.md](../templates/RUNBOOK-TEMPLATE.md)

Un runbook est une **procédure pas à pas** à suivre sous pression. On le lit **pendant** l'incident, dans l'ordre, sans improviser. On l'améliore **après**.

## Index

| ID | Incident | Gravité par défaut | Première action sous | Phase |
|----|----------|--------------------|----------------------|-------|
| [RB-01](RB-01-fuite-secret.md) | Fuite d'une clé API ou d'un secret | Critique | **15 min** | 0-3 |
| [RB-02](RB-02-image-docker-vulnerable.md) | Image Docker vulnérable | Haute | 24 h | 3 (et images de test dès la phase 1) |
| [RB-03](RB-03-dependance-vulnerable.md) | Dépendance npm vulnérable ou malveillante | Haute (malveillante : critique) | 24 h (malveillante : 1 h) | 0-3 |
| [RB-04](RB-04-compte-ou-pipeline-compromis.md) | Compte GitHub ou pipeline CI compromis | Critique | **15 min** | 0-3 |
| [RB-05](RB-05-vulnerabilite-signalee.md) | Vulnérabilité signalée par un tiers | Selon le signalement | 72 h (accusé de réception) | 0-3 |
| [RB-06](RB-06-fuite-de-donnees.md) | Fuite de données personnelles | Critique | **1 h** | 3 |

## Niveaux de gravité

| Niveau | Définition | Exemples |
|--------|------------|----------|
| **Critique** | Exploitation en cours ou immédiate possible ; secrets, données personnelles ou intégrité du code livré en jeu | Secret valide public, compte mainteneur compromis, fuite de résultats |
| **Haute** | Exploitable, mais sans signe d'exploitation | CVE haute dans une dépendance d'exécution, image avec CVE critique corrigeable |
| **Moyenne** | Exploitation difficile ou impact limité | CVE moyenne, en-tête de sécurité manquant |
| **Basse** | Pas d'impact de sécurité direct | Information sans valeur divulguée |

## Règles communes à tous les runbooks

1. **Noter tout, avec l'heure** dans un ticket privé `INC-AAAAMMJJ-<sujet>` (GitHub : *Security → Advisories → New draft*, privé par défaut). Pas de ticket public tant que l'incident n'est pas résolu.
2. **Contenir d'abord, comprendre ensuite** : révoquer une clé prend 2 minutes, l'enquête peut attendre.
3. **Ne pas détruire les preuves** : copier les journaux avant de nettoyer.
4. **Deux personnes** : celui qui agit, celui qui vérifie et note. Si l'un est absent, l'autre agit seul et fait relire après.
5. **Clôturer** seulement quand les critères de clôture du runbook sont cochés.
6. **Leçons sous 5 jours ouvrés** : chronologie, cause racine, actions préventives, mise à jour du runbook et du [modèle de menaces](../THREAT-MODEL.md).

## Contacts

| Rôle | Personne | Moyen privé |
|------|----------|-------------|
| Responsable d'incident | Marcel | <à compléter : téléphone, messagerie chiffrée> |
| Suppléant | Mickael | <à compléter> |
| Enseignant référent (projet académique) | <nom> | <à compléter> |
| Phase 3 : contact de chaque organisation cliente | <par organisation> | <registre des organisations> |

| Service | Où signaler / révoquer |
|---------|------------------------|
| GitHub (compte, jetons, support) | github.com → Settings ; support.github.com |
| npm (paquet malveillant) | npmjs.com → page du paquet → « Report malware » |
| Azure (phase 3) | Portail Azure → Key Vault, Entra ID, Activity Log |
| Autorité de protection des données | Celle du pays de l'organisation concernée (RB-06) |
