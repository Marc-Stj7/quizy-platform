# 🎯 Modèle de menaces — React Quiz

> **Projet :** React Quiz · **Responsable :** Mickael · **Relecteur :** Marcel
> **Version :** 1.0 (29/11/2026) · **Méthode :** diagrammes de flux de données (DFD) + **STRIDE** par élément ; **LINDDUN** simplifié pour la vie privée (phase 3)
> **Modèle vierge :** [templates/THREAT-MODEL-TEMPLATE.md](templates/THREAT-MODEL-TEMPLATE.md) · **Risques détaillés :** [SECURITY.md §3](../../SECURITY.md#3-analyse-des-risques)

Ce document est écrit **avant le développement** de chaque phase et **mis à jour** à chaque changement d'architecture (§8).

---

## 1. Méthode en 4 questions

1. **Que construit-on ?** Diagrammes de flux de données avec leurs frontières de confiance (§3).
2. **Qu'est-ce qui peut mal tourner ?** Pour chaque élément du diagramme, on passe en revue les 6 catégories STRIDE (§4, §5).
3. **Que fait-on contre ?** Une mesure par menace, rattachée à un risque de [SECURITY.md](../../SECURITY.md) (R1 à R31).
4. **A-t-on bien travaillé ?** Chaque mesure a un moyen de vérification : test, règle d'outil, revue (§7).

| Lettre STRIDE | Menace | Propriété violée | Exemple ici |
|---------------|--------|------------------|-------------|
| **S** — Spoofing | Usurpation d'identité | Authentification | Se connecter avec le compte d'un autre apprenant |
| **T** — Tampering | Altération | Intégrité | Modifier un fichier de résultats pour afficher « Réussi » |
| **R** — Repudiation | Répudiation | Traçabilité | Un admin nie avoir approuvé un accès |
| **I** — Information disclosure | Fuite d'information | Confidentialité | Lire les bonnes réponses d'un examen fermé |
| **D** — Denial of service | Déni de service | Disponibilité | Importer un fichier énorme qui bloque l'onglet |
| **E** — Elevation of privilege | Élévation de privilèges | Autorisation | Un apprenant appelle une route d'admin |

**Cotation :** probabilité (1 faible, 2 moyenne, 3 élevée) × impact (1 faible, 2 moyen, 3 élevé) = score de 1 à 9. **≥ 6 : mesure obligatoire avant la mise en production** ; 3-4 : mesure prévue dans la phase ; ≤ 2 : accepté et suivi.

---

## 2. Actifs à protéger

| Actif | Phase | Confidentialité | Intégrité | Disponibilité |
|-------|-------|:---:|:---:|:---:|
| Code source et pipeline CI/CD | 0-3 | Moyenne (dépôt public, mais secrets CI) | **Élevée** | Moyenne |
| Banques de questions et examens | 0-3 | Faible (publiques) · **Élevée** pour un examen fermé (phase 3) | **Élevée** | Moyenne |
| Résultats exportés, historique local | 0-2 | Moyenne (personnelle) | Moyenne | Faible |
| Comptes, mots de passe, sessions | 3 | **Élevée** | **Élevée** | Moyenne |
| Résultats et tentatives des apprenants | 3 | **Élevée** (données personnelles, parfois de mineurs) | **Élevée** | Moyenne |
| Liens d'accès | 3 | Moyenne | Moyenne | Faible |
| Journal d'audit | 3 | Moyenne | **Élevée** | Moyenne |
| Secrets d'infrastructure (base, session, SMTP) | 3 | **Élevée** | **Élevée** | **Élevée** |

---

## 3. Flux de données

### 3.1 Phases 0 à 2 — sans serveur

```mermaid
flowchart LR
  subgraph TB1["Frontière 1 — poste de l'apprenant (non fiable)"]
    U((Apprenant))
    subgraph BR["Navigateur"]
      SPA[SPA React]
      LS[(localStorage :<br/>historique, scores, thème)]
    end
    F[/Fichier importé<br/>JSON · CSV/]
    X[/Fichier exporté<br/>JSON · CSV · MD/]
  end
  subgraph TB2["Frontière 2 — GitHub (hébergeur)"]
    GP[GitHub Pages<br/>dist/ + public/banks/]
    REPO[(Dépôt Git<br/>code + banques)]
    CI[GitHub Actions]
  end
  subgraph TB3["Frontière 3 — poste de l'auteur"]
    A((Auteur))
    CLI[Quizy · qz]
    WS[(Espace de travail<br/>public/banks/)]
  end
  U -- clavier, souris --> SPA
  SPA <-- lecture / écriture --> LS
  F -- FileReader --> SPA
  SPA -- Blob --> X
  GP -- HTTPS : HTML, JS, banques --> SPA
  A --> CLI <--> WS
  WS -- git push / PR --> REPO
  REPO --> CI -- déploiement --> GP
```

### 3.2 Phase 3 — plateforme

```mermaid
flowchart LR
  subgraph INTERNET["Internet (non fiable)"]
    U((Apprenant))
    AD((Admin))
    ATT((Attaquant))
  end
  subgraph EDGE["Frontière publique — TLS"]
    WEB[Web : nginx<br/>SPA + proxy /api<br/>en-têtes, limites]
  end
  subgraph APP["Réseau applicatif privé"]
    API[API Fastify<br/>auth · RBAC · correction serveur<br/>tirage des examens blancs]
  end
  subgraph DATA["Réseau données privé"]
    DB[(PostgreSQL<br/>comptes, tentatives, audit)]
  end
  subgraph EXT["Services externes"]
    SMTP[SMTP]
    IDP[Fournisseur SSO<br/>OIDC]
    KV[(Coffre de secrets)]
  end
  U & AD -- HTTPS --> WEB
  ATT -. HTTPS .-> WEB
  WEB -- HTTP interne /api --> API
  API -- SQL paramétré, TLS --> DB
  API -- e-mails --> SMTP
  API <-- OIDC --> IDP
  API -- identité managée --> KV
```

### 3.3 Points d'entrée

| ID | Point d'entrée | Phase | Qui peut l'atteindre |
|----|----------------|-------|----------------------|
| EP1 | Fichier importé (questions, résultats) | 0-3 | Toute personne qui transmet un fichier à l'apprenant |
| EP2 | `localStorage` | 0-2 | Extensions du navigateur, scripts de la même origine, l'apprenant lui-même |
| EP3 | Banques servies par GitHub Pages | 0-2 | Toute personne qui obtient une fusion sur `main` |
| EP4 | Fichiers lus par Quizy (`qz import`, `taxonomy import`) | 1-2 | Toute personne qui transmet un fichier à l'auteur |
| EP5 | Pull Request (code, workflows, banques) | 0-3 | Tout compte GitHub (dépôt public) |
| EP6 | Routes de l'API `/api/v1/*` | 3 | Internet, via nginx |
| EP7 | Lien d'accès `/links/:token` | 3 | Toute personne qui possède le lien |
| EP8 | Retour SSO (OIDC) | 3 | Fournisseur d'identité, navigateur |

---

## 4. Menaces — phases 0 à 2

| ID | Élément | STRIDE | Menace | P | I | Score | Mesure | Risque |
|----|---------|--------|--------|:-:|:-:|:-:|--------|--------|
| T01 | Fichier importé (EP1) | **T** | Fichier de questions piégé : texte contenant du HTML ou du JavaScript | 2 | 2 | 4 | Affichage via JSX ; seul le code en ligne est interprété, par découpage de chaîne | R3, R8 |
| T02 | Fichier importé | **D** | Fichier de 500 Mo ou de 100 000 questions qui fige l'onglet | 2 | 1 | 2 | Taille (2 Mo) et nombre (1 000) vérifiés **avant** lecture | R8 |
| T03 | Fichier de résultats | **T** | Résultat modifié pour afficher « Réussi » | 3 | 1 | 3 | Score, verdict, maîtrise et blueprint **recalculés** à l'import | R9 |
| T04 | Fichier de résultats | **S** | Résultat attribué à une autre personne | 2 | 1 | 2 | Accepté en phases 0-2 : aucune identité ; la phase 3 apporte l'authentification | — |
| T05 | `localStorage` (EP2) | **T** | Historique ou scores altérés, JSON invalide qui fait planter l'application | 3 | 1 | 3 | Validation champ par champ, liste vide si illisible | R4 |
| T06 | Banques (EP3) | **T** | Mauvaise réponse ou contenu inapproprié introduits dans une banque | 1 | 2 | 2 | PR relue (contenu + traduction), `validate:banks` en CI | R12 |
| T07 | Banques | **I** | Bonnes réponses lisibles dans les fichiers servis, examen blanc « trichable » | 3 | 1 | 3 | **Accepté** : l'application autonome sert à s'entraîner (SECURITY.md §2) | R17 |
| T08 | Export CSV | **T** | Cellule `=HYPERLINK(...)` exécutée dans un tableur | 1 | 2 | 2 | Préfixe `'` sur `= + - @` et tabulation | R10 |
| T09 | Export Markdown | **T** | Lien ou image distante insérés via une question | 1 | 1 | 1 | Échappement Markdown | R16 |
| T10 | Quizy (EP4) | **T** / **E** | Fichier ou code qui fait écrire hors de l'espace de travail (`../`, lien symbolique) | 1 | 3 | 3 | Chemins résolus et vérifiés sous la racine ; noms dérivés des codes | R13 |
| T11 | Quizy | **T** | Séquences ANSI dans une question : terminal trompé | 1 | 2 | 2 | Caractères de contrôle supprimés à l'affichage | R14 |
| T12 | Quizy | **D** | Deux écritures simultanées corrompent `taxonomy.json` | 1 | 2 | 2 | Écriture atomique + verrou `.quizy.lock` | R15 |
| T13 | Quizy (`--seed`) | **I** | Prédire les questions d'un examen blanc à partir de la graine | 2 | 1 | 2 | Accepté en phases 1-2 (entraînement) ; en phase 3, graine tirée et gardée par le serveur | — |
| T14 | PR (EP5) | **T** / **E** | PR qui modifie un workflow pour voler des secrets ou déployer du code malveillant | 2 | 3 | **6** | Pas de `pull_request_target` ; permissions minimales ; secrets dans des environnements protégés ; CODEOWNERS sur `.github/` ; relecture obligatoire | R5, R6 |
| T15 | Dépendances npm | **T** / **E** | Paquet compromis ou *typosquatting* exécuté en CI ou livré au navigateur | 2 | 3 | **6** | `npm ci` + lockfile, `npm audit`, Trivy, Dependabot, politique d'ajout, `--ignore-scripts` à tester | R1 |
| T16 | Dépôt | **I** | Secret committé (jeton, clé) | 2 | 3 | **6** | Gitleaks en pré-commit et en CI, push protection GitHub, runbook RB-01 | R2 |
| T17 | GitHub Pages | **S** | Faux site imitant l'application (hameçonnage) | 1 | 1 | 1 | Accepté ; adresse officielle dans le README | — |
| T18 | Comptes GitHub des mainteneurs | **S** / **E** | Prise de contrôle d'un compte mainteneur | 1 | 3 | 3 | 2FA obligatoire, runbook RB-04 | R5 |

---

## 5. Menaces — phase 3

| ID | Élément | STRIDE | Menace | P | I | Score | Mesure | Risque |
|----|---------|--------|--------|:-:|:-:|:-:|--------|--------|
| T30 | Connexion | **S** | Bourrage d'identifiants, force brute | 3 | 3 | **9** | `argon2id`, limitation de débit par IP et compte, verrouillage progressif, 2FA pour les admins, SSO | R20 |
| T31 | Session | **S** | Vol de cookie, fixation de session | 2 | 3 | **6** | `HttpOnly; Secure; SameSite=Lax`, rotation à la connexion, expiration | R24 |
| T32 | Routes qui modifient | **T** | CSRF : action d'admin déclenchée depuis un autre site | 2 | 3 | **6** | Même origine (ADR-24), `SameSite=Lax`, jeton anti-CSRF | R24 |
| T33 | Routes `/attempts/:id`, `/reports` | **I** / **E** | IDOR : lire la tentative d'un autre apprenant ou d'une autre organisation | 3 | 3 | **9** | Contrôle centralisé rôle + `organization_id` + propriétaire ; UUID ; tests d'accès croisé | R21 |
| T34 | Examen fermé | **I** | Bonnes réponses récupérées dans les réponses de l'API | 2 | 3 | **6** | Correction serveur ; `correct_answer_index` jamais envoyé avant la fin ni en « score seul » ; test automatisé | R25 |
| T35 | Examen blanc programmé | **T** | Modifier le chrono ou la graine côté client | 2 | 2 | 4 | Chrono et tirage côté serveur ; heure serveur de référence | R25 |
| T36 | Lien d'accès (EP7) | **I** / **S** | Lien partagé publiquement | 3 | 2 | **6** | Authentification obligatoire, approbation, fenêtre, tentatives, révocation, jeton haché | R22 |
| T37 | Rôles | **E** | Un admin s'attribue le rôle Super Admin, ou un apprenant appelle une route d'admin | 2 | 3 | **6** | Vérification serveur à chaque requête ; changement de rôle réservé au niveau supérieur, journalisé | R23 |
| T38 | Base de données | **T** / **I** | Injection SQL | 1 | 3 | 3 | Requêtes paramétrées uniquement, Semgrep + CodeQL, base sur réseau privé | R27 |
| T39 | API | **D** | Inscriptions en masse, exports lourds, requêtes coûteuses | 2 | 2 | 4 | Limitation de débit, quotas par organisation, pagination, exports en tâche de fond | R28 |
| T40 | Journal d'audit | **R** | Un admin nie une action, ou efface sa trace | 2 | 2 | 4 | Table en ajout seul, droits séparés, export régulier | R29 |
| T41 | Secrets d'infrastructure | **I** | Mot de passe de base ou secret de session exposé | 2 | 3 | **6** | Coffre de secrets + identité managée (Azure Key Vault) ou fichier `.env` hors Git (Compose) ; jamais dans l'image | R2 |
| T42 | Image Docker | **T** / **E** | Image de base vulnérable, conteneur root | 2 | 2 | 4 | Images minimales non root, Trivy image, reconstruction hebdomadaire, runbook RB-02 | R1 |
| T43 | E-mails | **S** | Faux e-mail « votre accès est validé » | 1 | 2 | 2 | SPF, DKIM, DMARC ; aucun lien de connexion avec jeton dans les e-mails | R31 |
| T44 | Sauvegardes | **D** / **I** | Perte de données, sauvegarde volée | 1 | 3 | 3 | Sauvegardes chiffrées, restauration testée chaque trimestre | R30 |
| T45 | Cloud (Azure) | **E** | Rôle trop large pour le pipeline ou l'API | 2 | 3 | **6** | Identités managées, rôles minimaux, OIDC sans secret long (PB-03) | R23 |

### 5.1 Vie privée (LINDDUN simplifié)

| Catégorie | Menace | Mesure |
|-----------|--------|--------|
| **L**inkability / **I**dentifiability | Rattacher les résultats d'entraînement à une personne hors de son organisation | Données cloisonnées par organisation ; aucun partage entre organisations |
| **N**on-repudiation (pour l'apprenant) | Garder éternellement un échec | Durée de conservation par organisation (12 mois par défaut) |
| **D**etectability | Savoir qu'un apprenant est inscrit à un examen de rattrapage | Noms de groupes visibles des seuls admins |
| **D**isclosure | Fuite des résultats de mineurs | Comptes créés par l'admin, chiffrement, accès minimal |
| U**n**awareness | L'apprenant ignore ce qui est collecté | Page « Données personnelles » (SECURITY.md §8) |
| **N**on-compliance | Durées et droits non respectés | Registre des traitements, export et suppression du compte |

---

## 6. Synthèse des risques prioritaires

| Score | Menaces | Statut attendu |
|-------|---------|----------------|
| **9** | T30 (force brute), T33 (IDOR) | Mesures + **tests automatisés** avant la première mise en production phase 3 |
| **6** | T14, T15, T16 (pipeline, dépendances, secrets) | **En place en phase 1** (fichiers de CI fournis) |
| **6** | T31, T32, T34, T36, T37, T41, T45 | Mesures + tests avant la mise en production phase 3 |
| 3-4 | T01, T03, T05, T10, T18, T35, T38 à T40, T42, T44 | Mesures dans la phase concernée |
| ≤ 2 | T02, T04, T06, T08, T09, T11 à T13, T17, T43 | Acceptés ou couverts par les mesures existantes |

---

## 7. Vérification des mesures

| Mesure | Vérification |
|--------|--------------|
| Affichage via JSX, pas de HTML | Règle Semgrep `quizy.react.dangerously-set-inner-html` ; CodeQL `js/xss` |
| Recalcul des résultats importés | Test Vitest : fichier avec `passed: true` falsifié → verdict recalculé |
| Limites d'import | Test Vitest avec un fichier de 2,1 Mo et un de 1 001 questions |
| Chemins Quizy | Test : `--out ../../etc` refusé ; règle Semgrep `quizy.cli.unchecked-path` |
| Requêtes paramétrées | Règle Semgrep `quizy.sql.template-in-query` ; CodeQL `js/sql-injection` |
| IDOR | Tests d'API : l'utilisateur A de l'organisation 1 lit chaque ressource de l'organisation 2 → 404 |
| Pas de bonne réponse en examen fermé | Test d'API : aucune réponse ne contient `correct_answer_index` avant `submit` |
| Pipeline | OpenSSF Scorecard ≥ 8 sur `Token-Permissions`, `Dangerous-Workflow`, `Pinned-Dependencies` |
| En-têtes | ZAP baseline ; règles `FAIL` en phase 3 |
| IaC | `trivy config` sans résultat haut ou critique |

---

## 8. Quand mettre à jour ce document

- Avant de commencer une **phase** (1, 2, 3, 4).
- Quand une PR ajoute un **point d'entrée** (nouvelle route, nouveau format d'import, nouvelle commande Quizy qui écrit des fichiers), un **service externe** ou une **frontière de confiance**.
- Après un **incident** (section « Leçons » du runbook concerné).
- Au moins **une fois par trimestre** : relecture à deux, 30 minutes.

| Version | Date | Changement | Auteurs |
|---------|------|------------|---------|
| 1.0 | 29/11/2026 | Première version (phases 0 à 3) | Mickael, Marcel |
