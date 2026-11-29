# ☕ Trajectoire vers Spring Boot (Java)

> **Projet :** React Quiz · **Responsable :** Marcel · **Relecteur :** Mickael
> **Version :** 1.0 (29/11/2026) · **Décision :** D5 / ADR-22
> **Statut :** Préparation pendant la phase 3 ; migration **après la fin du projet**, si l'équipe le souhaite

La plateforme est développée en **Node.js + Fastify + PostgreSQL**. L'équipe prévoit de la réécrire **plus tard** en **Java + Spring Boot**. Ce document dit ce qu'il faut faire **dès maintenant** pour que ce passage soit simple, puis comment le mener.

---

## 1. Ce qui ne changera pas

| Élément | Pourquoi il reste |
|---------|-------------------|
| Front React | Il appelle l'API à travers `dataProvider` ; seule l'adresse de l'API compte (même origine, ADR-24) |
| Formats JSON / CSV v2 | Spécifiés indépendamment du langage ([Formats](FORMATS-IMPORT-EXPORT.md)) |
| Base PostgreSQL | Schéma décrit en SQL pur ; Spring Boot la réutilise telle quelle |
| CLI Quizy | Reste en Node.js : elle travaille sur des fichiers ; en mode connecté, elle appellera l'API comme le front |
| Infrastructure | Même Docker Compose et même OpenTofu ; seule l'image de l'API change |
| Documentation de sécurité | Les menaces, runbooks et fiches restent valables ; les outils Java s'ajoutent (§5) |

## 2. À faire dès la phase 3 (préparation)

| # | Pratique | Fichier | Effet sur la migration |
|---|----------|---------|------------------------|
| P1 | **Contrat d'API d'abord** : écrire `api/openapi.yaml` (OpenAPI 3.1) avant le code ; Fastify valide entrées et sorties avec les mêmes schémas | `api/openapi.yaml` | Spring Boot implémente le même contrat ; les tests de conformité le vérifient |
| P2 | **Migrations au format Flyway** : `V001__init.sql`, `V002__exams.sql`… en SQL pur, appliquées par un petit script Node | `api/migrations/` | Spring Boot les reprend avec Flyway sans réécriture |
| P3 | **Pas d'ORM côté Node** : requêtes SQL paramétrées avec `pg` | `api/src/repositories/` | Les requêtes se transposent en `JdbcClient` presque à l'identique |
| P4 | **Jeux de tests de règles en JSON** : entrée → résultat attendu (score, maîtrise, tirage à graine, prorata, indice de préparation) | `tests/fixtures/rules/*.json` | Les mêmes cas sont rejoués par Vitest aujourd'hui et JUnit demain : même comportement garanti |
| P5 | **Générateur aléatoire spécifié** : mulberry32 (graine 32 bits), mélange de Fisher-Yates, documentés et testés | `src/domain/random.js` | Un même `seed` donne le même examen blanc en Node et en Java (RG-66) |
| P6 | **Hachages `argon2id` au format PHC** (`$argon2id$v=19$m=…`) | table `users` | Spring Security (`Argon2PasswordEncoder`) les vérifie : pas de réinitialisation des mots de passe |
| P7 | **Erreurs normalisées** RFC 9457 (`application/problem+json`) | contrat | Spring Boot (depuis la version 3) produit nativement ce format (`ProblemDetail`) |
| P8 | **Configuration par variables d'environnement** uniquement (`DATABASE_URL`, `SESSION_SECRET`…) | `.env.example` | Spring Boot lit les mêmes variables |
| P9 | **Tests de bout en bout sur l'API** (scénarios HTTP indépendants du langage) | `tests/api/` | Ils valident la version Java sans modification |

## 3. Correspondance des outils

| Rôle | Node.js (aujourd'hui) | Spring Boot (demain) |
|------|-----------------------|----------------------|
| Langage, version | Node.js 24 LTS | Java LTS du moment (21 ou 25) |
| Framework HTTP | Fastify | Spring Boot, version stable du moment (Spring Web MVC) |
| Validation des entrées | Schémas JSON (Ajv, intégré à Fastify) | Bean Validation (`jakarta.validation`) + contrat OpenAPI |
| Documentation d'API | `api/openapi.yaml` | Le même fichier (springdoc-openapi en option) |
| Accès base | `pg` + SQL paramétré | `JdbcClient` / Spring Data JDBC |
| Migrations | Script Node + fichiers Flyway | Flyway |
| Authentification, sessions | `argon2`, cookie de session | Spring Security, Spring Session JDBC |
| Limitation de débit | `@fastify/rate-limit` | Bucket4j ou filtre Spring |
| En-têtes de sécurité | `@fastify/helmet` ou nginx | nginx (inchangé) + Spring Security headers |
| Tests | Vitest | JUnit 5 + Testcontainers (PostgreSQL) |
| Qualité | ESLint, Prettier | Checkstyle ou Spotless, SpotBugs |
| Build | npm | Maven (ou Gradle) |
| Image Docker | `node:24-alpine` (multi-étapes) | `eclipse-temurin:<LTS>-jre` (multi-étapes) |

## 4. Plan de migration (après le projet)

Migration **progressive** (« strangler fig ») : les deux API cohabitent derrière nginx, et les routes passent une à une de Node à Java.

```
 Navigateur ─▶ nginx ─┬─ /api/v1/taxonomy, /api/v1/attempts…  ─▶ API Java (routes migrées)
                      └─ autres routes /api/v1/…               ─▶ API Node (routes restantes)
                                       │
                                       └──▶ même PostgreSQL
```

| Étape | Contenu | Critère de sortie |
|-------|---------|-------------------|
| 1 | Projet Spring Boot vide, branché sur la base, migrations Flyway reconnues (`baseline`) | `flyway info` affiche toutes les versions comme appliquées |
| 2 | Règles métier en Java (score, maîtrise, tirage, prorata, préparation) | Tous les cas de `tests/fixtures/rules/` passent en JUnit |
| 3 | Routes en lecture seule (taxonomie, banques, résultats) | Tests de bout en bout verts sur les deux API |
| 4 | Authentification (sessions Spring Session JDBC) | Les utilisateurs se reconnectent une fois ; les mots de passe restent valides (P6) |
| 5 | Routes d'écriture (tentatives, réponses, administration) | Tests d'autorisation et d'accès croisé verts |
| 6 | Arrêt de l'API Node | Plus aucun trafic vers Node pendant 2 semaines |

## 5. Ajouts de sécurité pour Java

| Contrôle | Outil Java | Équivalent actuel |
|----------|------------|-------------------|
| SCA | Dependabot (écosystème `maven`), Trivy (lit `pom.xml`), OWASP Dependency-Check en option | `npm audit`, Trivy |
| SAST | CodeQL (langage `java-kotlin`), Semgrep (`p/java`, `p/spring`) | CodeQL, Semgrep (`p/javascript`) |
| SBOM | `cyclonedx-maven-plugin` | `npm sbom` |
| Secrets | Gitleaks (inchangé) | Gitleaks |
| DAST | OWASP ZAP API scan avec `api/openapi.yaml` (inchangé) | idem |
| Image | Trivy image (inchangé) | idem |

Les workflows, le modèle de menaces et les fiches de remédiation reçoivent alors une section Java (ex. fiche injection SQL : `JdbcClient` avec paramètres nommés).

## 6. Ce qu'il ne faut pas faire d'ici là

- Mettre de la logique métier dans les routes Fastify (elle doit rester dans des fonctions pures testées par les jeux P4).
- Utiliser un format de session, de hachage ou d'erreur propre à une bibliothèque Node.
- Laisser l'API produire des réponses qui ne sont pas décrites dans `openapi.yaml`.
- Écrire du SQL spécifique à un ORM, ou des migrations générées automatiquement et non relues.
