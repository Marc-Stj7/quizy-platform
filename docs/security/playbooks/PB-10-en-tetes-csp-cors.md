# 🩹 PB-10 — En-têtes de sécurité, CSP et CORS

> **CWE-693, CWE-942, CWE-1021** · OWASP A05 · **Phases 0-3** · **Gravité typique :** Moyenne

## Le problème
Les en-têtes HTTP disent au navigateur **comment se protéger** : n'exécuter que nos scripts (CSP), toujours utiliser HTTPS (HSTS), ne pas deviner les types de fichiers, ne pas être affiché dans un cadre d'un autre site. Une règle CORS trop large laisse un site tiers lire les réponses de l'API avec le cookie de l'utilisateur.

## Comment on le repère

| Alerte ZAP | Sens | Règle `.zap/rules.tsv` |
|------------|------|------------------------|
| `10038` | CSP absente | WARN (phases 0-2), FAIL (phase 3) |
| `10055` | CSP présente mais faible (`unsafe-inline`, `*`) | WARN puis FAIL |
| `10021` | `X-Content-Type-Options` absent | WARN puis FAIL |
| `10020` | Protection contre l'affichage en cadre absente | WARN puis FAIL |
| `10035` | HSTS absent | WARN puis FAIL |
| `10063` | `Permissions-Policy` absente | WARN |
| `10098` | CORS trop permissif | **FAIL** |

## ❌ Configuration vulnérable

```js
// API : CORS ouvert avec cookies — n'importe quel site lit les réponses
app.register(cors, { origin: true, credentials: true });
```

```nginx
# nginx sans aucun en-tête de sécurité
location / { try_files $uri /index.html; }
```

## ✅ Configuration corrigée

**Phases 0-2 (GitHub Pages)** : pas d'en-têtes personnalisés possibles ; CSP en `<meta>` dans `index.html` ([SECURITY.md §7.2](../../../SECURITY.md#72-en-têtes-http)). `frame-ancestors`, HSTS et `X-Content-Type-Options` ne peuvent pas passer par `<meta>` : risque accepté, règles ZAP en `WARN`.

**Phase 3 (nginx, une seule origine — ADR-24)**, extrait de `infra/docker/nginx/default.conf.template` :

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
server_tokens off;
```

- `style-src 'unsafe-inline'` reste nécessaire pour les styles en ligne de certaines bibliothèques ; **jamais** `script-src 'unsafe-inline'`.
- Le script d'initialisation du thème est un **fichier** (`public/theme-init.js`), pas un script en ligne : compatible avec `script-src 'self'` (ADR-11).

**CORS : rien à configurer.** Front et API partagent la même origine ; l'API **n'enregistre pas** de plugin CORS. Si un jour une autre origine doit appeler l'API :

```js
app.register(cors, { origin: ['https://app.etablissement.example'], credentials: true, methods: ['GET', 'POST'] });
```
Jamais `origin: true` ni `'*'` avec `credentials: true`.

## Comment le tester
```bash
curl -sI https://<domaine>/ | grep -iE "content-security|strict-transport|x-content-type|referrer|permissions"
```
- Job `dast` (ZAP baseline) : aucune règle `FAIL`.
- Console du navigateur : aucune violation CSP sur un parcours complet (accueil, quiz, résultats, export).

## Référence
OWASP : *HTTP Headers Cheat Sheet* ; *Content Security Policy Cheat Sheet* ; MDN : *CORS*.
