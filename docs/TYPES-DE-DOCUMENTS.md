# 📑 Types de documents du projet

> **Projet :** React Quiz / Quizy · **Version :** 2.0 (30/11/2026) — ajout du cahier des charges, de la CLI, de la trajectoire Spring Boot, du dossier de sécurité et du journal des versions

Ce document reprend, corrige et complète le tableau de correspondance initial entre le **nom courant** d'un document (utilisé dans un projet étudiant ou open source) et son **nom formel** (utilisé en entreprise ou face à un client).

## 1. Tableau corrigé

| Domaine | Nom recommandé (projet courant) | Nom formel (entreprise / client) | Fichier dans le dépôt |
|---------|---------------------------------|----------------------------------|-----------------------|
| **Git** | `CONTRIBUTING.md` ou Charte Git | Plan de Gestion de Configuration (PGC) | [`CONTRIBUTING.md`](../CONTRIBUTING.md) |
| **Fonctionnel** | `DAF.md` ou Spécifications fonctionnelles | Dossier d'Architecture Fonctionnelle (DAF) | [`docs/DAF.md`](DAF.md) |
| **DevOps** | Architecture CI/CD | Dossier d'Architecture Technique (DAT) | [`docs/DAT.md`](DAT.md) |
| **DevSecOps** | `SECURITY.md` ou Charte DevSecOps | Plan d'Assurance Sécurité (PAS) | [`SECURITY.md`](../SECURITY.md) |
| **UX / UI** | Wireframes | Maquettes fonctionnelles (zoning / wireframing) | [`docs/WIREFRAMES.md`](WIREFRAMES.md) |
| **Échanges de données** | Formats d'import / export | Spécification d'interface (contrat d'échange) | [`docs/FORMATS-IMPORT-EXPORT.md`](FORMATS-IMPORT-EXPORT.md) |
| **Utilisation** | Guide d'utilisation + charte UX | Manuel utilisateur et charte ergonomique | [`docs/GUIDE-UTILISATION.md`](GUIDE-UTILISATION.md) |
| **Exploitation** | Réglages DevSecOps | Procédure de mise en place (runbook) | [`docs/settings_devsecops.md`](settings_devsecops.md) |
| **Gestion de projet** | Plan projet / Répartition des tâches | Plan de Management de Projet (PMP) | [`docs/PLAN-PROJET.md`](PLAN-PROJET.md) |
| **Besoin** | Cahier des charges | Cahier des charges fonctionnel et technique (CDC) | [`docs/CAHIER-DES-CHARGES.md`](CAHIER-DES-CHARGES.md) |
| **Ligne de commande** | Référence de la CLI (`qz --help` détaillé) | Manuel de référence de l'outil en ligne de commande | [`docs/CLI.md`](CLI.md) |
| **Évolution technique** | Trajectoire Spring Boot | Plan de migration (dossier de transition technique) | [`docs/MIGRATION-SPRING-BOOT.md`](MIGRATION-SPRING-BOOT.md) |
| **Outillage** | Choix des outils, dépendances et SBOM | Dossier d'outillage et nomenclature logicielle (SBOM) | [`docs/security/MISE-EN-PLACE-OUTILS.md`](security/MISE-EN-PLACE-OUTILS.md) |
| **Pipeline** | Guide de sécurisation CI/CD (SAST, SCA, DAST) | Procédure de contrôle de la chaîne de livraison | [`docs/security/GUIDE-CICD-SECURITE.md`](security/GUIDE-CICD-SECURITE.md) |
| **Analyse de risques** | Modèle de menaces (STRIDE) | Analyse de risques (type EBIOS RM simplifiée) | [`docs/security/THREAT-MODEL.md`](security/THREAT-MODEL.md) |
| **Incidents** | Runbooks | Procédures de réponse à incident | [`docs/security/runbooks/`](security/runbooks/README.md) |
| **Remédiation** | Playbooks | Fiches de remédiation des vulnérabilités | [`docs/security/playbooks/`](security/playbooks/README.md) |
| **Infrastructure** | Architecture as Code | Dossier d'infrastructure (IaC) | [`docs/security/architecture/ARCHITECTURE-AS-CODE.md`](security/architecture/ARCHITECTURE-AS-CODE.md) |
| **Livraison** | `CHANGELOG.md` | Notes de version (journal des modifications) | [`CHANGELOG.md`](../CHANGELOG.md) |

## 2. Corrections apportées au tableau d'origine

| Élément d'origine | Problème | Correction |
|-------------------|----------|------------|
| « Stratégie de gestion de configuration » | Ce n'est pas l'intitulé d'un livrable standard ; c'est le contenu d'un document. | **Plan de Gestion de Configuration (PGC)**, qui décrit la stratégie de branches, le versionnage et les règles de livraison. |
| « Architecture CI/CD » ↔ « DAT » | Le DAT couvre toute l'architecture technique, pas seulement la CI/CD. | La CI/CD est **un chapitre** du DAT. Le DAT du projet couvre aussi les environnements, l'hébergement et la stack. |
| « Charte DevSecOps » ↔ « PAS » | Correct, mais le PAS est contractuel alors qu'une charte décrit des bonnes pratiques. | Le `SECURITY.md` regroupe les deux : la **politique de signalement** (format GitHub standard) et le **plan d'assurance sécurité** (mesures, outils, responsabilités). |
| Mise en forme | Colonnes séparées par des tabulations : le tableau ne s'affiche pas en Markdown. | Tableau Markdown avec séparateurs `|` et ligne d'en-tête `|---|`. |
| Documents manquants | Pas de document fonctionnel ni de maquettes. | Ajout du **DAF**, des **Wireframes** et du **Plan projet**. |
| Documents manquants (v2) | Pas de cahier des charges, ni de procédures d'incident, ni de journal des versions. | Ajout du **CDC**, de la **référence CLI**, de la **trajectoire Spring Boot**, du **dossier de sécurité** ([`docs/security/`](security/README.md)) et du **CHANGELOG**. |

## 3. Ordre de lecture conseillé

1. [`README.md`](../README.md) : vue d'ensemble et démarrage
2. [`docs/CAHIER-DES-CHARGES.md`](CAHIER-DES-CHARGES.md) : le besoin et les décisions validées (le **pourquoi**)
3. [`docs/DAF.md`](DAF.md) : ce que fait l'application (le **quoi**)
4. [`docs/WIREFRAMES.md`](WIREFRAMES.md) : à quoi elle ressemble
   - [`docs/GUIDE-UTILISATION.md`](GUIDE-UTILISATION.md) : comment l'utiliser, et les règles UX
   - [`docs/FORMATS-IMPORT-EXPORT.md`](FORMATS-IMPORT-EXPORT.md) : les fichiers échangés
   - [`docs/CLI.md`](CLI.md) : la même chose en ligne de commande (`qz`)
5. [`docs/DAT.md`](DAT.md) : comment elle est construite et déployée (le **comment**)
   - [`docs/MIGRATION-SPRING-BOOT.md`](MIGRATION-SPRING-BOOT.md) : la suite possible, après le projet
6. [`CONTRIBUTING.md`](../CONTRIBUTING.md) : comment le dépôt est géré sur Git (branches, commits, PR, releases)
   - [`docs/settings_devsecops.md`](settings_devsecops.md) : les réglages du dépôt GitHub
7. [`SECURITY.md`](../SECURITY.md) : comment la sécurité est garantie
   - [`docs/security/README.md`](security/README.md) : outils, pipeline, menaces, runbooks et playbooks
8. [`docs/PLAN-PROJET.md`](PLAN-PROJET.md) : qui fait quoi et quand
9. [`CHANGELOG.md`](../CHANGELOG.md) : ce qui a changé à chaque version
