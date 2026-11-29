# 🤝 Charte Git — Stratégie de gestion de configuration

> **Projet :** React Quiz / Quizy · **Auteurs :** Mickael & Marcel · **Version :** 2.0 (29/11/2026)
> Version courte, reprise dans ce dépôt. La version complète du dépôt `react-quiz-projet` est à y fusionner.

## 1. Branches

| Branche | Rôle | Protection |
|---------|------|------------|
| `main` | Versions livrées, une par tag `vX.Y.Z` | PR obligatoire depuis `develop`, 1 approbation, contrôles CI requis |
| `develop` | Intégration continue du travail | PR obligatoire, 1 approbation, contrôles CI requis |
| `feat/<sujet>`, `fix/<sujet>`, `docs/<sujet>`, `sec/<sujet>` | Travail en cours, partant de `develop` | — |

Exemples : `feat/cli-exam-create`, `fix/csv-bom`, `sec/kv-private-endpoint`.

## 2. Relecture croisée

- Chaque membre est **auteur** de ses branches et **relecteur obligatoire** de celles de l'autre.
- Aucune fusion sans relecture, y compris pour la documentation.
- Une **banque de questions** se relit sur le fond (réponse juste, explication exacte) **et** sur la traduction.
- Une PR qui touche `.github/`, `infra/` ou `docs/security/` suit la [liste de relecture d'infrastructure](docs/security/architecture/ARCHITECTURE-AS-CODE.md#9-liste-de-relecture-dune-pr-dinfrastructure).

## 3. Avant d'ouvrir une PR

```bash
git config core.hooksPath .githooks
```

```bash
npm run lint && npm test && npm run validate:banks && npm run build
```

- La PR décrit **quoi** et **pourquoi**, et cite les règles (RG-xx), user stories (US-xx) ou ADR concernées.
- Toute nouvelle dépendance est justifiée ([politique](docs/security/MISE-EN-PLACE-OUTILS.md#4-politique-des-dépendances)).
- Une alerte de sécurité ignorée est inscrite au [registre des exceptions](docs/security/GUIDE-CICD-SECURITE.md#6-registre-des-exceptions).

## 4. Messages de commit

Format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `type(portée): résumé à l'impératif`.

| Type | Usage |
|------|-------|
| `feat` | Fonctionnalité |
| `fix` | Correction |
| `docs` | Documentation |
| `test` | Tests |
| `refactor` | Restructuration sans changement de comportement |
| `chore` | Outillage, dépendances (`chore(deps)`, `chore(ci)`) |
| `sec` | Correctif ou durcissement de sécurité |

Exemple : `feat(cli): qz exam blueprint set (RG-61)`.

## 5. Versions

- Version sémantique : `MAJEUR.MINEUR.CORRECTIF`.
- Release : PR `develop` → `main`, puis tag annoté `vX.Y.Z` sur `main` ; la CI déploie et attache les SBOM ([SECURITY.md §9](SECURITY.md#9-critères-de-sécurité-pour-une-release)).

## 6. Sécurité

Ne jamais committer de secret. En cas de doute : [RB-01](docs/security/runbooks/RB-01-fuite-secret.md). Pour signaler une faille : [SECURITY.md](SECURITY.md).
