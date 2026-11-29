# 🩹 PB-08 — Dépendances vulnérables

> **CWE-1395** · OWASP A06 · **Phases 0-3** · **Gravité typique :** selon la CVE

## Le problème
Une bibliothèque utilisée (directement ou par une autre) contient une faille connue. 90 % du code exécuté vient des dépendances : c'est la première source de vulnérabilités d'un projet JavaScript.

## Comment on le repère
`npm audit`, Trivy (`sca`), alertes Dependabot. Procédure d'incident : [RB-03](../runbooks/RB-03-dependance-vulnerable.md). Lecture des rapports : [guide CI/CD §7.5 et §7.6](../GUIDE-CICD-SECURITE.md#75-npm-audit).

## ❌ Pratiques vulnérables

```bash
npm install            # en CI : peut modifier le lockfile et tirer une version jamais testée
npm audit fix --force  # monte des versions majeures sans relecture
```

```json
"dependencies": { "left-pad-utils": "*" }
```

- Ignorer une PR Dependabot pendant des semaines.
- Ajouter un paquet pour 5 lignes de code.
- Garder un `override` « temporaire » pendant des mois.

## ✅ Pratiques correctes

| Règle | Comment |
|-------|---------|
| Installation reproductible | `npm ci` partout (CI, Dockerfile), lockfile committé |
| Versions maîtrisées | Plages `^` dans `package.json`, versions exactes dans le lockfile |
| Correction ciblée | `npm update <paquet>` ; mise à jour du parent ; `overrides` en dernier recours, avec un commentaire et un ticket pour le retirer |
| Mises à jour régulières | PR Dependabot groupée chaque lundi, fusionnée si la CI est verte |
| Ajout raisonné | [Politique d'ajout](../MISE-EN-PLACE-OUTILS.md#41-avant-dajouter-une-dépendance-npm) |
| Visibilité | SBOM à chaque release ; rescan hebdomadaire |

**Override documenté** :

```json
{
  "overrides": {
    "cross-spawn": "^7.0.5"
  },
  "//overrides": "cross-spawn : CVE-2024-21538 via <parent> ; à retirer quand <parent> ≥ x.y (ticket #123)"
}
```

**Relire une PR Dependabot** :
1. Version **mineure / corrective** et CI verte → fusionner.
2. Version **majeure** → lire les notes de version (changements cassants), tester à la main les écrans concernés.
3. PR de **sécurité** → traiter dans le délai du [guide §5](../GUIDE-CICD-SECURITE.md#5-délais-de-correction).

## Comment le tester
```bash
npm audit --audit-level=high
```
```bash
trivy fs --config trivy.yaml --exit-code 1 .
```

## Référence
OWASP : *Vulnerable Dependency Management Cheat Sheet* ; *NPM Security Cheat Sheet*.
