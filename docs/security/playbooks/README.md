# 🩹 Fiches de remédiation (playbooks)

> **Responsables :** Mickael (front : PB-02, PB-06, PB-09, PB-10) · Marcel (PB-01, PB-03, PB-04, PB-05, PB-07, PB-08) · relecture croisée
> **Version :** 1.0 (29/11/2026)

Une fiche = **une vulnérabilité fréquente**, sur une page : comment on la repère, le code vulnérable, le code corrigé, comment le tester. Les exemples sont dans **notre** stack : React, Node.js, Fastify, PostgreSQL, Quizy, Azure.

| ID | Vulnérabilité | OWASP Top 10 2021 | CWE | Phase | Détectée par |
|----|---------------|-------------------|-----|-------|--------------|
| [PB-01](PB-01-injection-sql.md) | Injection SQL | A03 Injection | CWE-89 | 3 | CodeQL `js/sql-injection`, Semgrep `quizy.sql.template-in-query` |
| [PB-02](PB-02-xss.md) | Cross-Site Scripting (XSS) | A03 Injection | CWE-79 | 0-3 | CodeQL `js/xss`, Semgrep `quizy.react.dangerously-set-inner-html` |
| [PB-03](PB-03-mauvaise-configuration-iam.md) | Mauvaise configuration IAM (cloud et CI) | A01 Contrôle d'accès · A05 Configuration | CWE-250, CWE-732 | 1-3 | Trivy config (`AVD-AZU-*`), Scorecard `Token-Permissions` |
| [PB-04](PB-04-secrets-dans-le-code.md) | Secrets dans le code | A07 Authentification · A05 | CWE-798 | 0-3 | Gitleaks, GitHub secret scanning |
| [PB-05](PB-05-idor-acces-croise.md) | IDOR / accès entre organisations | A01 Contrôle d'accès | CWE-639 | 3 | Tests d'accès croisé |
| [PB-06](PB-06-csrf-et-sessions.md) | CSRF et sessions faibles | A01 · A07 | CWE-352, CWE-384 | 3 | ZAP `10202`, revue |
| [PB-07](PB-07-traversee-de-chemin.md) | Traversée de chemin (Quizy) | A01 Contrôle d'accès | CWE-22 | 1-2 | CodeQL `js/path-injection`, Semgrep `quizy.cli.unchecked-path` |
| [PB-08](PB-08-dependances-vulnerables.md) | Dépendances vulnérables | A06 Composants vulnérables | CWE-1395 | 0-3 | `npm audit`, Trivy, Dependabot |
| [PB-09](PB-09-injection-csv.md) | Injection de formule CSV | A03 Injection | CWE-1236 | 0-3 | Semgrep `quizy.csv.formula-injection`, tests |
| [PB-10](PB-10-en-tetes-csp-cors.md) | En-têtes, CSP, CORS | A05 Mauvaise configuration | CWE-693, CWE-942 | 0-3 | ZAP `10038`, `10021`, `10035`, `10098` |

## Comment utiliser une fiche

1. Partir de l'**identifiant d'alerte** (CodeQL, Semgrep, Trivy, ZAP) : la table ci-dessus ou le [guide CI/CD §8](../GUIDE-CICD-SECURITE.md#8-que-faire-dune-alerte-) donne la fiche.
2. Écrire d'abord le **test qui reproduit** la faille (il doit échouer).
3. Appliquer la correction de la fiche ; le test passe, l'alerte disparaît en CI.
4. Dans la PR : lien vers la fiche et vers l'alerte.

## Sources de référence

- OWASP Cheat Sheet Series (une fiche OWASP est citée dans chaque playbook).
- OWASP Top 10 2021 et OWASP ASVS 4.0 (niveau 1 pour les phases 0-2, niveau 2 pour la phase 3).
- MITRE CWE.
