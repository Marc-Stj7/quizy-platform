# 🔐 Dossier de sécurité — React Quiz

> **Responsable sécurité :** Marcel · **Suppléant :** Mickael · **Version :** 1.0 (29/11/2026)
> **Point d'entrée public :** [SECURITY.md](../../SECURITY.md) (signalement, versions maintenues, risques)

## Par où commencer ?

| Je veux… | Document |
|----------|----------|
| Installer les outils de sécurité sur mon poste, comprendre pourquoi ces outils | [MISE-EN-PLACE-OUTILS.md](MISE-EN-PLACE-OUTILS.md) |
| Ajouter une dépendance npm | [MISE-EN-PLACE-OUTILS.md §4](MISE-EN-PLACE-OUTILS.md#4-politique-des-dépendances) |
| Comprendre / lire un SBOM | [MISE-EN-PLACE-OUTILS.md §5](MISE-EN-PLACE-OUTILS.md#5-sbom-software-bill-of-materials) |
| Comprendre pourquoi la CI a échoué, lire un rapport SAST / SCA / DAST | [GUIDE-CICD-SECURITE.md §7](GUIDE-CICD-SECURITE.md#7-lire-les-rapports) |
| Corriger une alerte | [Fiches de remédiation](playbooks/README.md) |
| Réagir à un incident (secret publié, image vulnérable…) | [Runbooks](runbooks/README.md) |
| Concevoir une nouvelle fonctionnalité | [Modèle de menaces](THREAT-MODEL.md) + [modèle vierge](templates/THREAT-MODEL-TEMPLATE.md) |
| Modifier l'infrastructure | [Architecture as Code](architecture/ARCHITECTURE-AS-CODE.md) |
| Ajouter un SECURITY.md à un autre dépôt | [Modèle générique](../../templates/SECURITY.md) |

## Contenu

```
docs/security/
├── README.md                       ← ce fichier
├── MISE-EN-PLACE-OUTILS.md         ← outils, installation, dépendances, licences, SBOM
├── GUIDE-CICD-SECURITE.md          ← SAST / SCA / DAST dans le pipeline, durcissement, rapports, exceptions
├── THREAT-MODEL.md                 ← flux de données, STRIDE, risques cotés
├── runbooks/                       ← RB-01 à RB-06 : réponse aux incidents
├── playbooks/                      ← PB-01 à PB-10 : remédiation des vulnérabilités fréquentes
├── architecture/
│   └── ARCHITECTURE-AS-CODE.md     ← schémas Mermaid + contrôles, liés à infra/
└── templates/                      ← modèles vierges : modèle de menaces, runbook
```

## Fichiers de configuration associés

| Fichier | Rôle |
|---------|------|
| [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | Pipeline : qualité, SAST, SCA, secrets, IaC, build, SBOM, image, DAST, déploiement |
| [`.github/workflows/codeql.yml`](../../.github/workflows/codeql.yml) | CodeQL |
| [`.github/workflows/security-scheduled.yml`](../../.github/workflows/security-scheduled.yml) | Analyses hebdomadaires, ZAP production, Scorecard |
| [`.github/dependabot.yml`](../../.github/dependabot.yml) | Mises à jour npm, actions, images |
| [`.semgrep/quizy-rules.yml`](../../.semgrep/quizy-rules.yml) | Règles SAST maison |
| [`trivy.yaml`](../../trivy.yaml), [`.trivyignore`](../../.trivyignore) | SCA, licences, exceptions |
| [`.gitleaks.toml`](../../.gitleaks.toml), [`.gitleaksignore`](../../.gitleaksignore), [`.githooks/pre-commit`](../../.githooks/pre-commit) | Détection de secrets |
| [`.zap/rules.tsv`](../../.zap/rules.tsv), [`.zap/rules-github-pages.tsv`](../../.zap/rules-github-pages.tsv) | Règles DAST |
| [`infra/`](../../infra/) | Dockerfiles, Docker Compose, OpenTofu (Azure) |

## Calendrier

| Fréquence | Activité | Qui |
|-----------|----------|-----|
| Chaque PR | Pipeline complet, relecture croisée | CI, les deux |
| Chaque lundi | Analyses programmées ; traiter les PR Dependabot | CI, Marcel |
| Chaque mois | Revue des alertes ouvertes (onglet Security) | Les deux, 30 min |
| Chaque trimestre | Revue du modèle de menaces, des exceptions, des droits Azure ; mise à jour de Semgrep et Gitleaks ; test de restauration (phase 3) | Les deux, 1 h |
| Chaque release | Critères de [SECURITY.md §9](../../SECURITY.md#9-critères-de-sécurité-pour-une-release) | Marcel + Mickael |
