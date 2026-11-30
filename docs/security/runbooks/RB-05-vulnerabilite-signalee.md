# 🚨 RB-05 — Vulnérabilité signalée par un tiers

> **Gravité par défaut :** selon le signalement · **Accusé de réception sous :** 72 h · **Correctif critique sous :** 7 jours ([SECURITY.md §1](../../../SECURITY.md#1-signaler-une-vulnérabilité))
> **Responsable d'incident :** Marcel · **Dernière revue :** 29/11/2026

## Déclencheurs
- Signalement privé reçu par *Security → Report a vulnerability* (un brouillon d'avis est créé automatiquement).
- Signalement arrivé par un autre canal (e-mail, message) : le rapatrier dans un avis privé.
- Signalement **public** (issue, réseau social) : remercier, demander de passer en privé, masquer les détails si possible, et suivre ce runbook en accéléré.

## Objectif
La faille est confirmée ou écartée, corrigée dans le délai, publiée avec un avis de sécurité, et la personne qui l'a signalée est tenue informée et remerciée.

## Étapes

### 1. Accuser réception (≤ 72 h)
Répondre dans l'avis privé :

> Merci pour votre signalement. Nous l'avons bien reçu et l'analysons. Nous reviendrons vers vous d'ici le <date + 7 jours> avec notre évaluation. Merci de ne pas divulguer les détails avant la publication d'un correctif.

### 2. Trier (≤ 7 jours)
1. **Reproduire** dans un environnement local, jamais sur la production avec des données réelles.
2. **Évaluer** avec la calculatrice CVSS intégrée à l'avis GitHub ; ajuster au contexte (phase, données touchées).
3. Rattacher à une menace du [modèle de menaces](../THREAT-MODEL.md) ; en ajouter une si elle manquait.
4. Décider : **confirmée** (suite du runbook) ou **non retenue** (répondre en expliquant pourquoi, fermer l'avis).

### 3. Corriger en privé
1. Dans l'avis : *Start a temporary private fork* ; y développer le correctif avec un **test qui reproduit** la faille.
2. Relire à froid dans le fork privé ; si possible, demander au signaleur de vérifier le correctif.
3. Proposer au déclarant de vérifier le correctif (facultatif).

### 4. Publier
1. Fusionner le correctif depuis l'avis, publier une version (`vX.Y.Z`).
2. Dans l'avis : versions affectées (`< X.Y.Z`), version corrigée, description, crédit au déclarant (avec son accord).
3. *Request CVE* si la faille touche une version livrée, puis *Publish advisory*.
4. Phase 3 : prévenir les organisations clientes si elles doivent agir.

### 5. Communiquer

| Qui | Quand | Quoi |
|-----|-------|------|
| Déclarant | 72 h, puis à chaque étape | Accusé, évaluation, date du correctif, publication |
| Utilisateurs | À la publication | Avis de sécurité + notes de version |

## Critères de clôture
- [ ] Déclarant informé de la décision.
- [ ] Correctif publié avec un test de non-régression.
- [ ] Avis publié (et CVE demandé si pertinent).
- [ ] Modèle de menaces mis à jour.

## Leçons
Pourquoi nos outils (SAST, DAST, revues) n'ont-ils pas trouvé la faille ? Peut-on écrire une règle Semgrep qui l'aurait détectée ?
