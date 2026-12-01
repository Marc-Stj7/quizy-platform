<!--
  Modèle générique de SECURITY.md pour les autres dépôts du même auteur.
  1. Copier ce fichier à la RACINE du dépôt (GitHub l'affiche alors dans l'onglet Security).
  2. Remplacer chaque <…> ; supprimer ce commentaire.
  3. Activer : Settings → Code security → Private vulnerability reporting.
-->

# Politique de sécurité — <nom du projet>

## Signaler une vulnérabilité

**Ne créez pas de ticket public** pour une faille de sécurité.

1. Utilisez **Security → Report a vulnerability** sur ce dépôt (signalement privé).
   À défaut : <adresse e-mail dédiée, ex. securite@domaine.example>.
2. Indiquez : la version touchée, les étapes pour reproduire, l'impact, et si possible une preuve de concept.
3. Nous accusons réception sous **72 heures**, donnons notre évaluation sous **7 jours**, et visons un correctif sous **7 jours** pour une faille critique, **30 jours** pour une faille haute.

Nous vous tiendrons informé(e) à chaque étape et vous créditerons dans l'avis de sécurité si vous le souhaitez.

## Versions maintenues

| Version | Correctifs de sécurité |
|---------|------------------------|
| <x.y> (dernière) | ✅ |
| <x.y-1> | ✅ jusqu'au <JJ/MM/AAAA> |
| < <x.y-1> | ❌ — mettre à jour |

## Périmètre

**Dans le périmètre :** <le code de ce dépôt, ses images publiées, son pipeline>.
**Hors périmètre :** déni de service volumétrique, ingénierie sociale, failles des services tiers (GitHub, hébergeur), <autres>.

## Recherche de bonne foi

Nous ne poursuivrons pas une personne qui :
- cherche une faille sans accéder aux données d'autrui ni les modifier ;
- ne dégrade pas le service ;
- nous laisse un délai raisonnable pour corriger avant toute publication.

## Après le signalement

Les correctifs sont publiés avec un **avis de sécurité GitHub** (et un identifiant CVE si une version publiée est touchée). Procédure interne : <lien vers le runbook « vulnérabilité signalée »>.
