# 🩹 PB-04 — Secrets dans le code

> **CWE-798** · OWASP A05, A07 · **Phases 0-3** · **Gravité typique :** Critique

## Le problème
Un mot de passe, un jeton ou une clé est écrit dans un fichier versionné, ou **livré au navigateur**. Le dépôt est public (D10) : tout ce qui est committé est publié, pour toujours.

## Comment on le repère
- Gitleaks (pré-commit et job `secrets`), GitHub secret scanning et push protection.
- Revue : chaîne longue et aléatoire dans le code, fichier `.env` dans un commit, variable `VITE_*` qui contient un secret.

## ❌ Code vulnérable

```js
// src/services/mailer.js — dans le front : livré à chaque visiteur
const SMTP_PASSWORD = 'Sup3rS3cret!';

// .env committé
DATABASE_URL=postgres://quiz_app:Sup3rS3cret!@db:5432/quiz

// vite : toute variable VITE_* est copiée en clair dans le bundle
const key = import.meta.env.VITE_ADMIN_TOKEN;
```

## ✅ Code corrigé

**Front (phases 0-3) : aucun secret, jamais.** Tout ce qui est dans `dist/` est public. Les variables `VITE_*` ne contiennent que des valeurs publiques (ex. `VITE_APP_VERSION`).

**API (phase 3) : secrets lus dans l'environnement, vérifiés au démarrage** :

```js
// api/src/config.js
import { readFileSync } from 'node:fs';

/** Lit NOM, ou le fichier indiqué par NOM_FILE (secrets Docker, Key Vault monté). */
function secret(name) {
  if (process.env[name]) return process.env[name];
  const file = process.env[`${name}_FILE`];
  if (file) return readFileSync(file, 'utf8').trim();
  console.error(`Secret manquant : ${name} (ou ${name}_FILE)`);   // le nom, jamais la valeur
  process.exit(1);
}

const sessionSecret = secret('SESSION_SECRET');
if (sessionSecret.length < 32) {
  console.error('SESSION_SECRET doit faire au moins 32 caractères.');
  process.exit(1);
}

export const config = Object.freeze({
  database: {
    host: process.env.DATABASE_HOST,
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USER,
    password: secret('DATABASE_PASSWORD'),
    ssl: process.env.DATABASE_SSL === 'require' ? { rejectUnauthorized: true } : false,
  },
  sessionSecret,
  publicOrigin: process.env.PUBLIC_ORIGIN,
});
```

**Où vivent les vraies valeurs :**

| Environnement | Stockage |
|---------------|----------|
| Poste développeur | `api/.env` (dans `.gitignore`), copié depuis `api/.env.example` (valeurs factices) |
| CI | Secrets d'**environnement** GitHub (`production`), lus seulement par le job de déploiement |
| Docker Compose | Secrets Docker dans `/etc/quizy/secrets/` (dossier `700`, hors du dépôt), lus par l'API via les variables `*_FILE` ([Architecture as Code §8](../architecture/ARCHITECTURE-AS-CODE.md#8-mise-en-œuvre)) |
| Azure | **Key Vault**, lu par l'identité managée de l'API ([PB-03](PB-03-mauvaise-configuration-iam.md)) |

**`.gitignore`** :

```gitignore
.env
.env.*
!.env.example
*.pem
*.key
```

**Journaux** : ne jamais journaliser une variable d'environnement, un en-tête `Authorization` ou un cookie. Fastify : `redact: ['req.headers.authorization', 'req.headers.cookie']` dans la configuration du journal.

## Si un secret a déjà été committé
Ne pas se contenter de supprimer la ligne : **[RB-01](../runbooks/RB-01-fuite-secret.md)** (révoquer d'abord).

## Comment le tester
```bash
gitleaks git --redact --verbose
```
```bash
grep -rEn "(password|secret|token|apikey)\s*[:=]\s*['\"][^'\"]{8,}" dist/ || echo "rien dans le bundle"
```

## Référence
OWASP Cheat Sheet : *Secrets Management*.
