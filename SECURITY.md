# 🔐 Charte DevSecOps — Plan d'Assurance Sécurité (PAS)

> **Nom courant :** `SECURITY.md` / Charte DevSecOps
> **Nom formel :** Plan d'Assurance Sécurité (PAS)
> **Responsable sécurité :** Marcel
> **Version :** 2.2 (30/11/2026) — CSP alignée sur l'application v1 reprise (§7.2) · 2.1 (29/11/2026) — dossier de sécurité complet ([docs/security/](docs/security/README.md)), chaîne SAST / SCA / DAST / SBOM, Node.js 24 LTS
> 2.0 (29/11/2026) — CLI, banques versionnées, format v2, risques de la plateforme (phase 3), données personnelles

Ce document décrit comment la sécurité est intégrée **à chaque étape** du cycle de vie du projet (« shift left ») et comment signaler une vulnérabilité.

### Documentation de sécurité

| Document | Contenu |
|----------|---------|
| [Mise en place des outils, dépendances, SBOM](docs/security/MISE-EN-PLACE-OUTILS.md) | Choix des outils, installation, politique des dépendances et des licences, SBOM CycloneDX |
| [Guide de sécurisation CI/CD](docs/security/GUIDE-CICD-SECURITE.md) | Place de SAST, SCA, DAST dans le pipeline, durcissement, lecture des rapports, délais, exceptions |
| [Modèle de menaces](docs/security/THREAT-MODEL.md) | Flux de données, STRIDE, risques cotés, vérifications |
| [Runbooks d'incident](docs/security/runbooks/README.md) | Fuite de secret, image vulnérable, dépendance, compte compromis, signalement, fuite de données |
| [Fiches de remédiation](docs/security/playbooks/README.md) | Injection SQL, XSS, IAM, secrets, IDOR, CSRF, traversée de chemin, dépendances, CSV, en-têtes |
| [Architecture as Code](docs/security/architecture/ARCHITECTURE-AS-CODE.md) | Schémas d'infrastructure et contrôles (pare-feu, secrets, chiffrement) |

---

## 1. Signaler une vulnérabilité

**Ne créez pas de ticket public** pour une faille de sécurité.

1. Utilisez l'onglet **Security → Report a vulnerability** du dépôt GitHub (signalement privé).
2. Décrivez la faille, les étapes pour la reproduire et son impact.
3. Le mainteneur (Marcel) accuse réception sous **72 heures** et propose un correctif sous **7 jours** pour une faille critique (procédure : [RB-05](docs/security/runbooks/RB-05-vulnerabilite-signalee.md)).

**Dans le périmètre :** l'application web, Quizy (`qz`), les formats d'import / export, les workflows CI/CD, les fichiers `infra/`, et en phase 3 l'API.
**Hors périmètre :** les attaques par déni de service volumétrique, l'ingénierie sociale contre le mainteneur, les failles de GitHub ou d'Azure eux-mêmes, les banques de questions (signaler une erreur de contenu par un ticket normal).

**Engagement :** nous ne poursuivrons pas une personne qui cherche une faille de bonne foi, sans accéder aux données d'autrui, sans dégrader le service, et qui nous laisse le temps de corriger avant de publier. Nous la créditerons dans l'avis de sécurité si elle le souhaite.

| Version | Maintenue |
|---------|-----------|
| 2.x | ✅ |
| 1.x | ✅ correctifs de sécurité jusqu'à la sortie de la 2.1 |
| < 1.0 | ❌ |

---

## 2. Périmètre

| Phase | Ce qui tourne | Surface d'attaque |
|-------|---------------|-------------------|
| 0-2 | SPA statique sur GitHub Pages ; CLI Node.js sur le poste de l'auteur | Fichiers importés, banques du dépôt, `localStorage`, dépendances npm, pipeline CI |
| 3 | + API, base PostgreSQL, e-mails | + comptes, sessions, autorisations, données personnelles, disponibilité |

**Limite assumée (phases 0-2) :** l'application autonome contient les bonnes réponses dans les fichiers téléchargés par le navigateur. Elle sert à **s'entraîner**, pas à faire passer une évaluation notée. Les évaluations notées relèvent de la phase 3, où la correction se fait côté serveur (R25).

---

## 3. Analyse des risques

### 3.1 Phases 0 à 2

| ID | Risque | Prob. | Impact | Mesure |
|----|--------|-------|--------|--------|
| R1 | Dépendance npm vulnérable ou malveillante | Moyenne | Élevé | `npm audit`, Dependabot, `npm ci` avec lockfile, CLI sans dépendance (ADR-13) |
| R2 | Secret committé par erreur | Moyenne | Élevé | Gitleaks en CI, `.gitignore`, `.env.example` |
| R3 | Injection XSS via le contenu des questions | Faible | Moyen | Texte affiché via JSX uniquement ; seul le code en ligne est interprété, par découpage de chaîne et non par HTML ; pas de `dangerouslySetInnerHTML` |
| R4 | Manipulation du `localStorage` (faux scores, historique altéré) | Élevée | Faible | Validation champ par champ à la lecture ; données locales sans valeur probante |
| R5 | Modification non relue sur `main` | Moyenne | Élevé | Protection de branches, PR obligatoire, CI bloquante, auto-relecture à froid (pas de second relecteur) |
| R6 | Workflow GitHub Actions compromis | Faible | Élevé | `permissions: contents: read`, actions officielles épinglées |
| R7 | Perte du code source | Faible | Élevé | Dépôt distant GitHub + clone local + sauvegarde personnelle régulière |
| R8 *(modifié)* | Fichier importé malveillant ou trop gros | Moyenne | Moyen | ≤ 2 Mo et ≤ 1 000 questions, vérifiés **avant** lecture (CLI : sur le même descripteur, lecture bornée) ; validation stricte (type, longueur, format) ; reconstruction d'un nouvel objet avec les seuls champs connus |
| R9 | Résultat modifié pour afficher un faux « Réussi » | Moyenne | Faible | Score, verdict et matrice de maîtrise **recalculés** au réimport |
| R10 | Injection de formule dans un CSV exporté | Faible | Moyen | Cellules commençant par `=`, `+`, `-`, `@` (et tabulation, retour chariot) préfixées par `'` |
| R11 | Fuite de données par un fichier importé | Faible | Moyen | Lecture locale (`FileReader`) ; aucun envoi réseau |
| R12 | Banque de questions altérée (réponse fausse volontaire, contenu inapproprié) | Faible | Moyen | Banques modifiées uniquement par PR relue ; job CI `validate:banks` |
| R13 | CLI : écriture hors de l'espace de travail (chemin `../`, lien symbolique) | Faible | Élevé | Chemins résolus puis vérifiés sous la racine de l'espace de travail ; noms de fichiers dérivés des codes validés, jamais saisis tels quels |
| R14 | CLI : séquences d'échappement ANSI dans une question (affichage trompeur, manipulation du terminal) | Faible | Moyen | Suppression des caractères de contrôle (`\x00-\x1F` sauf `\n`, `\x7F`, `\x9B`) avant affichage |
| R15 | CLI : espace de travail corrompu ou données perdues (écriture interrompue, double écriture, suppression par erreur) | Faible | Moyen | Écriture atomique (fichier temporaire + `rename`), verrou `.quizy.lock`, code à retaper avant de supprimer un contenu, sauvegarde automatique avant toute perte (`qz backup restore`), fichiers versionnés dans Git |
| R16 | Export Markdown piégé (lien ou image distante insérés via le texte d'une question) | Faible | Faible | Échappement des caractères Markdown, aucun lien généré à partir du contenu |
| R17 | Bonnes réponses visibles dans les fichiers servis | Certaine | Faible (entraînement) | Limite assumée et documentée (§2) ; phase 3 pour les évaluations notées |

### 3.2 Phase 3

| ID | Risque | Prob. | Impact | Mesure |
|----|--------|-------|--------|--------|
| R20 | Vol de compte (mots de passe réutilisés, force brute) | Élevée | Élevé | `argon2id`, 12 caractères minimum, liste de mots de passe compromis, limitation de débit et verrouillage progressif, SSO en option, double authentification pour les admins |
| R21 | Accès aux données d'une autre organisation ou d'un autre apprenant (IDOR) | Moyenne | Élevé | Contrôle centralisé rôle **et** `organization_id` sur chaque requête ; identifiants non séquentiels (UUID) ; tests d'accès croisé en CI |
| R22 | Fuite d'un lien d'accès | Moyenne | Moyen | Authentification obligatoire, approbation facultative, fenêtre, nombre de tentatives, révocation ; jeton stocké haché |
| R23 | Élévation de privilèges (un admin se donne le rôle Super Admin) | Faible | Élevé | Changement de rôle réservé au rôle supérieur, journalisé, avec notification |
| R24 | Vol de session, CSRF | Moyenne | Élevé | Cookie `HttpOnly; Secure; SameSite=Lax`, rotation à la connexion, expiration d'inactivité, jeton anti-CSRF sur les requêtes qui modifient |
| R25 | Bonnes réponses récupérées pendant un examen fermé | Moyenne | Élevé | Correction côté serveur ; l'API n'envoie jamais `correct_answer_index` avant la fin, ni en visibilité *score seul* (RG-55) |
| R26 | Non-conformité sur les données personnelles | Moyenne | Élevé | §8 : minimisation, durées de conservation, droits des personnes, registre des traitements |
| R27 | Injection SQL | Faible | Élevé | Requêtes paramétrées uniquement ; validation des entrées par schéma |
| R28 | Déni de service (inscriptions en masse, exports lourds) | Moyenne | Moyen | Limitation de débit par IP et par compte, quotas par organisation, exports en tâche de fond |
| R29 | Journal d'audit altéré | Faible | Moyen | Table en ajout seul, droits séparés, export régulier |
| R30 | Perte de données (panne, erreur de manipulation) | Faible | Élevé | Sauvegardes quotidiennes chiffrées, restauration testée chaque trimestre |
| R31 | Notification frauduleuse (faux e-mail « votre accès est validé ») | Faible | Moyen | Domaine d'envoi authentifié (SPF, DKIM, DMARC), aucun lien de connexion avec jeton dans les e-mails |

---

## 4. Sécurité à chaque étape

```
  PLAN ──▶ CODE ──▶ BUILD ──▶ TEST ──▶ RELEASE ──▶ DEPLOY ──▶ MONITOR
   │        │        │         │         │           │           │
 Analyse  ESLint   npm ci   npm audit  Relecture   HTTPS      Dependabot
 risques  Relec-   lockfile Gitleaks   croisée     CSP        Alertes
 (§3)     ture              CodeQL     Tag signé   (phase 3 : Journal
                            validate:              en-têtes,  d'audit,
                            banks                  secrets)   sauvegardes
```

| Phase | Pratique | Outil | Responsable |
|-------|----------|-------|-------------|
| Planification | Analyse des risques, critères de sécurité dans les tickets | GitHub Issues | Marcel |
| Codage | Règles §5, auto-relecture à froid, pureté de `domain/` et `formats/` | ESLint, PR | Marcel |
| Build | Installation reproductible | `npm ci` | CI |
| Tests | SAST, SCA, secrets, IaC, DAST, validation des banques, tests d'autorisation (phase 3) | CodeQL, Semgrep, `npm audit`, Trivy, Gitleaks, OWASP ZAP, `validate:banks`, Vitest | CI ([guide](docs/security/GUIDE-CICD-SECURITE.md)) |
| Release | PR `develop` → `main` relue à froid, tag annoté | GitHub | Marcel |
| Déploiement | HTTPS, en-têtes, secrets hors du code | GitHub Pages ; phase 3 : conteneurs | Marcel |
| Surveillance | Alertes de vulnérabilités, rescan hebdomadaire, hygiène du dépôt ; phase 3 : journaux, alertes | Dependabot, Trivy, ZAP, OpenSSF Scorecard ; phase 3 : Azure Monitor | Marcel |
| Réponse | Procédures d'incident | [Runbooks](docs/security/runbooks/README.md) | Marcel |

---

## 5. Règles de codage sécurisé

### À faire ✅

- Afficher tout texte de question via JSX (`{text}`). Le code en ligne est rendu par découpage (`split` sur les accents graves) en éléments `<code>`.
- Valider toute donnée lue depuis `localStorage`, un fichier ou le réseau (type, bornes, format) avant usage.
- Utiliser des variables `VITE_*` **uniquement pour des valeurs publiques**.
- Committer `package-lock.json`.
- Ouvrir les liens externes avec `rel="noopener noreferrer"`.

### À ne pas faire ❌

- `dangerouslySetInnerHTML`, `eval()`, `new Function()`.
- Placer un secret dans le front-end : **tout le bundle est public**.
- Committer un fichier `.env`.
- Installer un paquet inconnu sans vérifier popularité, maintenance et nom exact (*typosquatting*).
- Désactiver une règle ESLint de sécurité sans justification dans la PR.

### Lecture sécurisée du stockage local

```js
const isValidEntry = (s) =>
  s && typeof s === 'object' &&
  typeof s.pseudo === 'string' && s.pseudo.length >= 3 && s.pseudo.length <= 20 &&
  Number.isInteger(s.score) && s.score >= 0 && s.score <= 100000 &&
  typeof s.course === 'string' && s.course.length <= 50 &&
  !Number.isNaN(Date.parse(s.date));

export function loadHighScores() {
  try {
    const raw = JSON.parse(localStorage.getItem('react-quiz:highscores') ?? '[]');
    return Array.isArray(raw) ? raw.filter(isValidEntry) : [];
  } catch {
    return [];
  }
}
```

L'historique (`react-quiz:history`) passe par `formats/resultsJson.js` : chaque session est validée comme un fichier de résultats importé, puis recalculée.

### Import de fichiers (web et CLI)

- Vérifier l'extension **et** la taille (≤ 2 Mo) **avant** de lire.
- Construire un **nouvel objet** avec les seuls champs connus, après validation ; ne jamais réutiliser l'objet importé.
- Ne jamais interpréter le contenu comme du HTML, une URL ou du code.
- Refuser tout l'import si une seule question est invalide (RG-23).

### CLI

- Résoudre chaque chemin (`path.resolve`) puis vérifier qu'il reste sous la racine de l'espace de travail ; refuser les liens symboliques sortants (`fs.realpath`).
- Dériver les noms de fichiers des codes validés (`ceh-312-50.questions.json`), jamais d'une saisie brute.
- Nettoyer les caractères de contrôle avant tout affichage terminal (R14).
- Ne jamais exécuter de commande système à partir du contenu d'un fichier.

### API (phase 3)

- Valider chaque entrée par un schéma JSON (Fastify) : types, longueurs, valeurs autorisées ; refuser les champs inconnus.
- Requêtes SQL paramétrées uniquement.
- Vérifier l'autorisation **côté serveur** à chaque requête, jamais d'après ce que le client affiche.
- Réponses d'erreur génériques pour l'authentification (« identifiants incorrects »), sans révéler l'existence d'un compte.
- Ne journaliser ni mot de passe, ni jeton, ni cookie.

---

## 6. Gestion des secrets

| Règle | Détail |
|-------|--------|
| Modèle | `.env.example` committé, sans valeur réelle |
| Fichier réel | `.env` dans `.gitignore`, jamais committé |
| CI | **Settings → Secrets and variables → Actions** |
| Phase 3 | Secrets d'exécution (URL de base, secret de session, SMTP, OIDC) injectés par l'hébergeur, jamais dans l'image Docker |
| Fuite constatée | 1) Révoquer · 2) Régénérer · 3) Prévenir l'enseignant référent si le projet est évalué · 4) Nettoyer l'historique si nécessaire · 5) Vérifier les journaux d'accès |

---

## 7. Sécurité du dépôt et en-têtes

### 7.1 Dépôt GitHub

Cases cochées après lecture des réglages par l'API GitHub, le 13/12/2026.

- [ ] 2FA sur le compte GitHub `Marc-Stj7`
- [x] Protection de `main` et `develop` (voir [CONTRIBUTING.md](CONTRIBUTING.md))
- [x] Dependabot alerts et security updates
- [x] Secret scanning et push protection
- [x] Private vulnerability reporting
- [x] `permissions: contents: read` par défaut dans les workflows
- [ ] Commits signés (recommandé)

### 7.2 En-têtes HTTP

GitHub Pages ne permet pas d'en-têtes personnalisés : la CSP est ajoutée en `<meta>` au build par `vite.config.js` (solution partielle : `frame-ancestors` est ignoré dans une balise `<meta>`). Le conteneur nginx (`infra/docker/nginx/`) envoie la même politique en en-tête HTTP, avec `frame-ancestors 'none'`.

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
```

- `font-src 'self'` : la police Manrope est servie avec l'application, sans service externe (R11) ; elle n'est jamais intégrée en `data:`.
- `form-action 'self'` : le formulaire des meilleurs scores est traité en JavaScript ; aucun envoi vers un autre site n'est possible.
- Le thème est appliqué par `public/theme-init.js`, un fichier et non un script en ligne, pour respecter `script-src 'self'`.

Hébergement avec en-têtes (Vercel, phase 3) :

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" },
        { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
      ]
    }
  ]
}
```

`frame-ancestors 'none'` remplace `X-Frame-Options: DENY`.

---

## 8. Données personnelles (phase 3)

Le traitement doit respecter le **RGPD** et/ou la **loi de protection des données applicable** dans le pays de l'organisation. Chaque organisation cliente est responsable de traitement ; l'éditeur de la plateforme (Marcel) est sous-traitant.

| Principe | Application |
|----------|-------------|
| Minimisation | Nom affiché, e-mail, rattachements (classe, groupe), réponses et horodatages. Pas de date de naissance, d'adresse ni de photo. |
| Finalité | Évaluation et suivi pédagogique uniquement ; pas de publicité, pas de revente. |
| Conservation | Tentatives : durée fixée par l'organisation (12 mois par défaut). Comptes inactifs : suppression après 24 mois, avec préavis. Journal d'audit : 12 mois. |
| Droits | Accès et export de ses données (JSON v2), rectification, suppression du compte. |
| Mineurs | Pour un établissement scolaire, comptes créés par l'admin ; pas d'inscription libre. |
| Sécurité | Chiffrement en transit (TLS) et des sauvegardes ; accès à la base limité à l'API. |
| Transparence | Page « Données personnelles » dans l'application ; registre des traitements tenu par l'éditeur de la plateforme. |

En phases 0-2, aucune donnée personnelle n'est collectée : le pseudo des meilleurs scores et l'historique restent dans le navigateur.

---

## 9. Critères de sécurité pour une release

Une version n'est livrée que si :

- [ ] `npm audit --audit-level=high` ne remonte aucune vulnérabilité
- [ ] Trivy (dépendances, licences, image, IaC) : aucune vulnérabilité haute ou critique corrigeable, aucune licence interdite
- [ ] Gitleaks ne détecte aucun secret
- [ ] CodeQL et Semgrep ne remontent aucune alerte de gravité haute
- [ ] OWASP ZAP baseline : aucune règle `FAIL`
- [ ] SBOM CycloneDX générés et attachés à la release
- [ ] Exceptions en cours non expirées ([registre](docs/security/GUIDE-CICD-SECURITE.md#6-registre-des-exceptions))
- [ ] `npm run validate:banks` réussit
- [ ] Toutes les PR incluses ont été relues à froid (CONTRIBUTING §5, étape 6)
- [ ] Aucune dépendance ajoutée sans justification dans une PR
- [ ] *(Phase 3)* Les tests d'accès croisé entre organisations passent
- [ ] *(Phase 3)* Aucune route ne renvoie de bonne réponse avant la fin d'une tentative fermée
