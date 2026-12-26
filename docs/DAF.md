# 📘 Dossier d'Architecture Fonctionnelle (DAF)

> **Projet :** React Quiz · **Auteur :** Marcel · **Version :** 2.3 (03/12/2026)
> **Statut :** Validé pour le développement des phases 1 et 2 (décisions D1 à D21 : D1 à D13 validées le 29/11/2026, D14 à D21 du 30/11 au 03/12/2026, voir [cahier des charges §11](CAHIER-DES-CHARGES.md#11-décisions-validées))
> **Documents liés :** [Cahier des charges](CAHIER-DES-CHARGES.md) · [DAT](DAT.md) · [Formats](FORMATS-IMPORT-EXPORT.md) · [CLI](CLI.md) · [Guide](GUIDE-UTILISATION.md) · [Wireframes](WIREFRAMES.md) · [Plan projet](PLAN-PROJET.md)

### Historique des versions

| Version | Date | Changements |
|---------|------|-------------|
| 1.0 | 26/11/2026 | Première version : parcours de quiz, score, meilleurs scores |
| 1.1 | 27/11/2026 | Configuration, chronométrage activable, 2 présentations, 2 corrections, tranches et pauses, seuil, import / export, horodatage |
| 2.0 | 29/11/2026 | Fusion avec le CDC « Plateforme & CLI » et le prototype CEH : taxonomie et mots-clés, CLI, bilinguisme, rappel actif avec saisie, « Je n'en savais rien », marque « À revoir », chrono global, matrice de maîtrise, exports filtrés, historique, plateforme multi-utilisateurs (phase 3) |
| 2.1 | 29/11/2026 | RG-67 : seuil d'éligibilité fixé à 40 % des questions de l'examen. CLI renommée **Quizy** (`qz`) ; **examens** officiels avec blueprint pondéré et **examens blancs** (strict / entraînement), tirage reproductible, indice de préparation, page « Examens » (RG-60 à RG-69, UC-31 à UC-34, US-50 à US-56) ; table de fusion prototype ↔ CDC (§15) |
| 2.2 | 30/11/2026 | Documents de la v1 repris dans `quizy-platform` : liens rétablis et état des mises à jour du §14. Aucune règle modifiée. |
| 2.3 | 03/12/2026 | CDC 3.1 (D20, D21). Présentations **Interactif** et **Lecture puis réponse** (réponse de tête en option ; « Rappel actif » = nom de profil). RG-34 *(langue des Préférences, anglais par défaut)* et RG-42 *(mots-clés « après la réponse » en examen blanc)* modifiées. Nouvelles règles : RG-70 (mots-clés en examen blanc), RG-71 à RG-74 (Préférences, styles d'interface, termes anglais, note personnelle), RG-75 à RG-81 (quiz programmés et droits, phase 3). UC-35, UC-36, UC-49 à UC-51 ; US-49, US-57 à US-67 ; matrice des rôles complétée. |

**Lecture des règles :** les identifiants v1 (RG-01 à RG-30, US-01 à US-20) sont **conservés** pour ne pas casser les références dans le code et les tests. Une règle changée porte la mention *(modifiée en 2.0)*. Les nouvelles règles commencent à RG-31 et US-21.

---

## 1. Contexte et objectifs

### 1.1 Contexte
Projet académique qui met en pratique React (composants, hooks, état, routage), Node.js (CLI) et les pratiques professionnelles : Git, CI/CD, DevSecOps. Le produit vise trois usages : personnel, scolaire / académique, professionnel ([CDC §1.3](CAHIER-DES-CHARGES.md#13-publics-et-usages)).

### 1.2 Objectifs fonctionnels
- **Organiser** les questions par domaine, cours, œuvre, section et mots-clés.
- **Tester** ses connaissances sur une sélection ciblée ou sur un fichier importé.
- **Apprendre**, pas seulement noter : rappel actif, indicateur d'incertitude, explications, vocabulaire bilingue.
- **Simuler un examen** : chrono global, correction à la fin, marque « À revoir », seuil de réussite.
- Rendre les **longs quiz** supportables (tranches et pauses).
- **Tracer** chaque session et chaque réponse, et **exporter** des paquets de révision ciblés.
- *(Phase 3)* **Faire passer** des quiz à des groupes, avec rôles et liens d'accès contrôlés.

### 1.3 Hors périmètre

| Hors périmètre | Jusqu'à |
|----------------|---------|
| Comptes, authentification, classement partagé | Phase 3 |
| Éditeur de questions dans l'interface web (les questions se créent par fichier ou par la CLI) | Après la phase 3 |
| Questions à image, son, réponses multiples ou réponse libre notée | Après la phase 3 |
| Langues autres que l'anglais et le français | Après la phase 3 |
| Surveillance d'examen (proctoring), anti-triche avancé | Non prévu |
| Mode multijoueur en temps réel | Non prévu |

---

## 2. Acteurs

| Acteur | Phase | Description |
|--------|-------|-------------|
| **Apprenant** (ex-« Joueur ») | 0-3 | Répond aux quiz. Sans compte en phases 0-2, authentifié en phase 3 (rôle *Utilisateur*). |
| **Auteur** (ex-« Formateur ») | 1-2 | Crée la structure et les questions avec la CLI ou un fichier, fait passer le quiz, récupère les résultats exportés. |
| **Mainteneur** (Marcel) | 0-3 | Gère les banques livrées par Pull Request. |
| **Admin** (formateur / établissement) | 3 | Gère la taxonomie, les classes et groupes, programme les quiz, génère les liens, valide les accès, consulte et exporte les résultats. Regroupe les **enseignants**, les **membres administratifs** et les **admins d'école** (D21). |
| **Super Admin** | 3 | Gère les organisations, les admins, les quotas et les référentiels globaux. Peut tout faire, dans le respect de RG-79 (accord du propriétaire). |

En phase 3, le rôle **Utilisateur** regroupe les **élèves** et les **étudiants** (D21). Aucun autre rôle n'est créé.

---

## 3. Glossaire

| Terme | Définition |
|-------|------------|
| **Domaine** | Discipline globale (`SEC` Cybersécurité, `DEV` Développement logiciel). |
| **Cours** | Sous-ensemble d'un domaine (`CEH` Certified Ethical Hacker, `PY101` Python avancé). Remplace la « catégorie » v1. |
| **Œuvre** | Référentiel précis d'un cours : livre, norme, programme officiel (`CEH-312-50`, `DOC-312`). |
| **Section** | Chapitre ou module d'une œuvre (`M03` Scan de réseaux). Facultative. |
| **Mot-clé** | Terme normalisé (`syn-scan`, `generator`) rattaché à un domaine, un cours ou une œuvre, avec définition EN / FR. |
| **Banque** | Ensemble des questions d'une œuvre (un fichier par œuvre). |
| **Quiz importé** | Fichier de questions chargé par l'apprenant, hors banques. |
| **Session** (ex-« Partie ») | Un passage de quiz, du lancement aux résultats. |
| **Tranche** | Groupe consécutif de questions (20 par défaut). |
| **Pause** | Arrêt facultatif entre deux tranches, de 10 minutes au plus. |
| **Présentation** | **Interactif** : énoncé et propositions ensemble. **Lecture puis réponse** : énoncé seul, puis propositions ; la **réponse de tête** y est une option (RG-40). « Rappel actif » n'est pas une présentation mais le nom d'un **profil** (RG-42). |
| **Correction** | **Immédiate** : après chaque question. **À la fin** : sur la page de résultats. |
| **Chronométrage** | **Aucun**, **Par question** ou **Global** (une durée pour toute la session). |
| **Seuil de réussite** | Pourcentage de bonnes réponses à atteindre (50 % par défaut). |
| **« Je n'en savais rien »** | Case cochée par l'apprenant pour signaler qu'il ne connaissait pas la réponse, même s'il en a choisi une. |
| **« À revoir »** | Marque posée sur une question pour y revenir avant la clôture de la tranche (correction à la fin). |
| **Matrice de maîtrise** | Classement de chaque réponse en 4 cas : maîtrisé, réussi par chance, confusion, lacune (RG-37). |
| **Profil** | Préréglage nommé de tous les réglages (« Révision guidée », « Rappel actif »…), pour réviser une œuvre. |
| **Examen** | Description d'une épreuve réelle : organisme, code officiel, nombre de questions, durée, seuil, règles de passage, **blueprint**. Rattaché à un cours. |
| **Blueprint** | Répartition pondérée des questions d'un examen en **groupes** (ex. B2 Reconnaissance, 17 %), chaque groupe piochant dans des sections et mots-clés. |
| **Examen blanc** | Simulation paramétrée d'un examen, en mode **strict** (conditions réelles) ou **entraînement** (tranches, pauses, langue libre). |
| **Indice de préparation** | Indication *Pas encore prêt / Presque prêt / Prêt* calculée sur les derniers examens blancs (RG-67). |
| **Paquet de révision** | Fichier de questions issu d'un export filtré, rejouable tel quel. |
| **Horodatage** | Date et heure ISO 8601 UTC d'un événement. |
| **Préférences** | Réglages personnels gardés dans le navigateur : thème, style d'interface, langue, termes anglais, mots-clés, présentation, correction, profil (RG-71). |
| **Style d'interface** | Apparence de l'application : *Quizy v1* (par défaut), *Sobre v2* ou *Épuré*, sur les mêmes composants (RG-72). |
| **Terme technique** | Terme du glossaire, affiché en français suivi de son équivalent anglais quand l'option est active (RG-73). |
| **Note personnelle** | Texte libre de l'apprenant sur une question, 200 mots au plus, pour se l'expliquer (RG-74). Différente de la réponse de tête et de l'explication de l'auteur. |
| **Quiz programmé** *(phase 3)* | Quiz assigné avec une date, une fenêtre et des destinataires (RG-75). |
| **Cadence** *(phase 3)* | Nombre de quiz attendus par semaine pour un apprenant (RG-77). |

---

## 4. Taxonomie

```
Domaine  SEC  Cybersécurité                       mots-clés : malware, cryptography…
└─ Cours  CEH  Certified Ethical Hacker           mots-clés : pentest, kill-chain…
   └─ Œuvre  CEH-312-50  EC-Council 312-50        mots-clés : nmap, syn-scan, sqlmap…
      ├─ Section  M03  Scan de réseaux
      └─ Section  M15  Injection SQL
         └─ Question  CEH-M15-002  (mots-clés : sql-injection, prepared-statement)

Cours CEH
└─ Examen  CEH-V13  (EC-Council 312-50 · 125 questions · 240 min · seuil 70 %)
   ├─ Blueprint  B2 Reconnaissance 17 % → CEH-312-50 : M02, M03, M04
   │             B5 Applications web 14 % → CEH-312-50 : M13, M14, M15  …
   ├─ Examen blanc  CEH-BLANC-COMPLET  (strict)
   └─ Examen blanc  CEH-BLANC-60       (entraînement, 60 questions, tranches de 20)
```

Les **contenus** (œuvres, sections) disent *où* sont les questions ; les **examens** disent *comment* on est interrogé. Un examen peut piocher dans plusieurs œuvres.

- Un **code** est unique dans son niveau : `^[A-Z0-9][A-Z0-9_-]{1,23}$` (ex. `CEH-312-50`).
- Un **mot-clé** est en minuscules, sans accent, mots séparés par des tirets : `^[a-z0-9]+(-[a-z0-9]+)*$`, 2 à 40 caractères.
- Les mots-clés **utilisables** par une question sont ceux de son œuvre, de son cours et de son domaine (héritage descendant).

---

## 5. Cas d'utilisation

```
                 ┌──────────────────────────────────────────────────────────────┐
                 │                         React Quiz                           │
  ┌──────────┐   │ UC-01 Choisir une source        UC-21 Basculer EN / FR       │
  │Apprenant │───│ UC-02 Configurer la session     UC-22 Cocher « Je n'en       │
  └──────────┘   │ UC-03 Répondre                        savais rien »          │
                 │ UC-04 Faire une pause           UC-23 Marquer « À revoir »   │
                 │ UC-05 Consulter son résultat    UC-24 Consulter un mot-clé   │
                 │ UC-06 Revoir la correction      UC-25 Exporter un paquet     │
                 │ UC-07/08 Meilleurs scores             de révision            │
                 │ UC-09 Rejouer · UC-11 Abandonner UC-26 Consulter l'historique│
                 │ UC-10 Exporter ses résultats                                 │
  ┌──────────┐   │ UC-12 Importer des questions    UC-27 Créer la structure     │
  │ Auteur   │───│ UC-13 Exporter des questions          (CLI)                  │
  └──────────┘   │ UC-14 Importer des résultats    UC-28 Gérer les mots-clés    │
                 │                                 UC-29 Valider une banque     │
                 │                                 UC-30 Lancer un quiz en CLI  │
                 │ UC-31 Décrire un examen         UC-33 Passer un examen blanc │
                 │ UC-32 Créer un examen blanc     UC-34 Suivre sa préparation  │
  ┌──────────┐   │ UC-15 Gérer les banques livrées                              │
  │Mainteneur│───│                                                              │
  └──────────┘   │ ── Phase 3 ───────────────────────────────────────────────── │
  ┌──────────┐   │ UC-40 S'authentifier            UC-45 Programmer un quiz     │
  │ Admin    │───│ UC-41 Gérer classes et groupes  UC-46 Générer un lien        │
  └──────────┘   │ UC-42 Valider un accès          UC-47 Demander le détail     │
  ┌──────────┐   │ UC-43 Suivre les résultats            de ses erreurs         │
  │SuperAdmin│───│ UC-44 Gérer organisations       UC-48 Traiter une demande    │
  └──────────┘   └──────────────────────────────────────────────────────────────┘
```

Les UC-04 à UC-11 et UC-15 sont **inchangés** par rapport à la version 1.1 et ne sont pas répétés ici, sauf les compléments ci-dessous.

### UC-01 — Choisir une source *(modifié en 2.0)*
| Élément | Description |
|---------|-------------|
| Scénario nominal | 1. L'apprenant arrive sur l'étape 1 « Ciblage ». 2. Il choisit un **domaine**, puis un **cours**, puis une **œuvre** ; le nombre de questions disponibles s'affiche à chaque niveau. 3. Il coche des **sections** (toutes par défaut). 4. Il filtre facultativement par **mots-clés** (ET / OU). |
| Alternatifs | 2a. « Tout le domaine » ou « Tout le cours » sélectionne toutes les œuvres en dessous. 2b. « Importer un fichier » : UC-12. 2c. « Rejouer un paquet de révision » : UC-12 avec un fichier issu de UC-25. 4a. Aucun résultat : le bouton « Suivant » est désactivé avec un message. |

### UC-02 — Configurer la session *(modifié en 2.0)*
| Élément | Description |
|---------|-------------|
| Scénario nominal | 1. L'apprenant choisit un **profil** (RG-42) ou garde les réglages courants (ses Préférences, RG-71). 2. Il ajuste : langue, nombre de questions, difficulté, présentation, correction, chronométrage, tranches, seuil, affichage des mots-clés. 3. Le système affiche le **résumé** (RG-16). 4. « Commencer ». Cette stratégie de lancement (profil, réglages, résumé, départ) est expliquée dans le guide intégré (EF-25). |
| Postcondition | La session démarre. L'heure de début est horodatée. |

### UC-03 — Répondre *(modifié en 2.0, noms précisés en 2.3)*
| Élément | Description |
|---------|-------------|
| Interactif | 1. Le système affiche le contexte éventuel, l'énoncé, les 4 propositions, la case « Je n'en savais rien », la case « Afficher les termes anglais » (RG-73), les badges de mots-clés (selon RG-46), la progression et le minuteur actif. 2. L'apprenant **sélectionne** une proposition (clic ou `1`-`4`), coche éventuellement « Je n'en savais rien » (`U`). 3. Il **valide** (`Entrée` ou bouton « Valider »). 4. Correction **immédiate** : bonne réponse, explication, quadrant de la matrice. Correction **à la fin** : « Réponse enregistrée », la réponse reste modifiable (RG-08). |
| Lecture puis réponse | 1. **Étape Énoncé** : contexte et énoncé seuls. Le minuteur par question ne tourne pas ; le chrono global, lui, continue. 2. Si l'option **réponse de tête** est active, l'apprenant peut saisir sa réponse dans un champ libre (facultatif, RG-40). 3. « Afficher les propositions » (`R`). 4. Suite identique au mode Interactif. |
| Alternatifs | 3a. Temps par question écoulé : la sélection en cours est validée ; sans sélection, réponse vide `timed_out` (RG-04). 3b. Chrono global écoulé : la session se termine, les questions sans réponse comptent comme fausses (RG-41). |

### UC-05 — Consulter son résultat *(complété en 2.0)*
Ajouts : la **matrice de maîtrise** (RG-37), le **score par section et par mot-clé**, la liste des sections et mots-clés sous le seuil, le nombre de bascules de langue.

### UC-06 — Revoir la correction *(complété en 2.0)*
Filtres : « Toutes », « Erreurs », « Je n'en savais rien », « À revoir », et par quadrant. Chaque question affiche la réponse de tête saisie (Lecture puis réponse) à côté de la bonne réponse, et la **note personnelle** de l'apprenant, qu'il peut écrire ou modifier (RG-74).

### UC-21 — Basculer entre l'anglais et le français
| Élément | Description |
|---------|-------------|
| Scénario nominal | À tout moment, l'apprenant choisit **EN**, **FR** ou **EN + FR** (bouton ou touche `L`). Le texte de la question en cours, de ses propositions et de son explication change de langue. |
| Alternatifs | a. La question n'existe que dans une langue : elle s'affiche dans cette langue avec la mention « Traduction indisponible ». b. Le quiz interdit la bascule (`allow_language_switch: false`, phase 3) : le bouton est absent. |
| Postcondition | Chaque bascule est comptée dans la session (`language_switches`). |

### UC-22 — Cocher « Je n'en savais rien »
L'apprenant coche ou décoche la case (clic ou `U`). En correction immédiate, la case se **fige à la validation**. En correction à la fin, elle reste modifiable jusqu'à la clôture de la tranche (RG-36).

### UC-23 — Marquer « À revoir »
En correction à la fin, l'apprenant marque une question (`F`). La grille de navigation la signale. À la fin d'une tranche, le bilan liste les questions marquées et sans réponse avant la clôture (RG-38).

### UC-24 — Consulter un mot-clé
L'apprenant clique, touche ou atteint au clavier un badge ou un terme technique : une bulle affiche le terme, sa définition dans la langue courante et sa traduction. La bulle respecte WCAG 1.4.13 : elle se ferme avec `Échap`, reste affichée quand le pointeur passe dessus et ne disparaît pas tant que l'apprenant ne l'a pas fermée (RG-73). Le glossaire complet d'une œuvre est consultable depuis la page « Bibliothèque ».

### UC-25 — Exporter un paquet de révision
| Élément | Description |
|---------|-------------|
| Scénario nominal | 1. Depuis les résultats ou l'historique, l'apprenant choisit un **filtre** (RG-43) et un **format** (JSON, CSV, Markdown, PDF). 2. Le système génère le fichier (RG-27). |
| Postcondition | Un export JSON ou CSV de questions se réimporte comme quiz (UC-12). Les notes personnelles des questions exportées y sont incluses (RG-74). Le PDF est un format d'export uniquement. |

### UC-26 — Consulter l'historique
La page « Historique » liste les 50 dernières sessions locales (RG-45) : date, œuvre, profil, score, verdict, durée. Depuis une ligne : revoir le résultat, exporter, rejouer les erreurs.

### UC-27 à UC-30 — CLI Quizy
Détaillés dans [CLI.md](CLI.md) : création de la structure (`qz domain`, `course`, `work`, `section`), mots-clés (`qz keywords`), validation, import, export et session en terminal (`qz run`).

### UC-31 — Décrire un examen
| Élément | Description |
|---------|-------------|
| Acteur | Auteur (CLI, phases 1-2) · Admin (phase 3) |
| Scénario nominal | 1. L'auteur crée l'examen (`qz exam create`) : organisme, code officiel, version, nombre de questions, durée, seuil, langues, règles de passage, œuvres sources. 2. Il définit les groupes du blueprint et leurs poids (`qz exam blueprint set`). 3. Le système vérifie que les poids font 100 % et affiche la **couverture** par groupe (questions nécessaires / disponibles). |
| Alternatifs | 3a. Somme ≠ 100 % : l'examen est enregistré mais marqué **inutilisable** (code 5). 3b. Couverture insuffisante : avertissement, l'examen reste utilisable (RG-63). |

### UC-32 — Créer un examen blanc
L'auteur dérive un examen blanc d'un examen (`qz simu-exam create`) : complet ou partiel, mode **strict** ou **entraînement**, tirage pondéré ou uniforme, préférence pour les questions jamais vues. Les valeurs non précisées viennent de l'examen (RG-62).

### UC-33 — Passer un examen blanc
| Élément | Description |
|---------|-------------|
| Acteur | Apprenant |
| Scénario nominal | 1. Sur la page **Examens** (web) ou avec `qz simu-exam run`, l'apprenant choisit un examen : la **fiche de l'examen** s'affiche (questions, durée, seuil, allure, langues, règles, couverture de la banque) (RG-68). 2. Il choisit un examen blanc. 3. Le système tire les questions selon le blueprint (RG-63) et applique les règles du mode (RG-64). 4. L'apprenant répond ; il peut marquer, naviguer et terminer selon les règles de l'examen. 5. À la fin (ou au chrono écoulé), le résultat affiche le score global, le **score par groupe du blueprint**, la matrice de maîtrise et la correction. |
| Alternatifs | 3a. Banque insuffisante : le nombre de questions est réduit et l'apprenant est prévenu **avant** de commencer. 4a. Mode strict : bascule de langue, badges de mots-clés et correction immédiate indisponibles pendant l'examen ; mots-clés et glossaire apparaissent sur la page de résultats (RG-70). |

### UC-34 — Suivre sa préparation
L'apprenant consulte, pour un examen, l'évolution de ses examens blancs, ses groupes sous le seuil et son **indice de préparation** (RG-67). Depuis cette vue : « Refaire mes erreurs » et « Paquet de révision du groupe le plus faible ».

### UC-35 — Régler ses préférences *(phase 2)*
| Élément | Description |
|---------|-------------|
| Scénario nominal | 1. Depuis l'en-tête, l'apprenant ouvre **Préférences** (`#/preferences`). 2. Il choisit : thème, style d'interface (*Quizy v1*, *Sobre v2*, *Épuré*), langue par défaut, « Afficher les termes anglais », affichage des mots-clés, présentation et correction par défaut, profil. 3. Chaque choix s'applique **immédiatement** et est mémorisé dans le navigateur (RG-71, RG-72). |
| Alternatif | 3a. Stockage indisponible ou valeur illisible : les valeurs par défaut s'appliquent, sans erreur bloquante. |

### UC-36 — Annoter une question *(phase 2)*
L'apprenant ouvre « Ma note » sur une question corrigée (correction immédiate, page de résultats ou correction d'un examen blanc) et écrit une explication pour lui-même, 200 mots au plus. Le compteur de mots s'affiche ; au-delà de 200 mots, l'enregistrement est refusé avec un message. La note réapparaît chaque fois que la question est corrigée, et part avec les exports (RG-74).

### UC-40 à UC-48 — Plateforme (phase 3)

| UC | Acteur | Résumé |
|----|--------|--------|
| UC-40 S'authentifier | Tous | Connexion par e-mail et mot de passe ; SSO de l'établissement en option. Création de compte depuis un lien d'accès. |
| UC-41 Gérer classes et groupes | Admin | Créer une classe (*Promotion 2026*) ou un groupe (*Groupe B — Rattrapage*), inscrire ou importer des apprenants (CSV). |
| UC-42 Valider un accès | Admin | Approuver ou refuser une demande d'accès à un quiz, à l'unité ou en lot. |
| UC-43 Suivre les résultats | Admin | Tableau de bord par quiz, classe, section, mot-clé ; export des résultats. |
| UC-44 Gérer les organisations | Super Admin | Créer une organisation, nommer ses admins, fixer les quotas. |
| UC-45 Programmer un quiz | Tous, selon le rôle (RG-75) | Choisir la sélection et les réglages, fixer la **date**, la **fenêtre** (RG-53) et les **destinataires** (une personne, un groupe ou une classe ; soi-même pour un Utilisateur), fixer la visibilité des résultats (RG-55). La cadence par défaut s'applique (RG-77). |
| UC-46 Générer un lien d'accès | Admin | Lien avec authentification obligatoire, approbation facultative, fenêtre fixe ou permanente, nombre de tentatives (RG-51 à RG-54). |
| UC-47 Demander le détail de ses erreurs | Utilisateur | Sur un examen fermé, bouton « Demander le détail de mes erreurs » ; l'admin est notifié (RG-56). |
| UC-48 Traiter une demande | Admin | Accorder ou refuser ; l'apprenant reçoit alors le rapport : erreurs, « Je n'en savais rien », mots-clés à réviser. |
| UC-49 Recevoir sa note | Utilisateur | À la fin d'un quiz programmé, l'apprenant reçoit sa note (score, verdict), immédiatement ou après la fermeture de la fenêtre selon RG-55 (RG-76). |
| UC-50 Réutiliser un quiz | Tous | Manipuler, stocker ou mélanger des quiz mis à disposition, par sélection une par une ou par mixage aléatoire (RG-80). Le Super Admin peut copier un quiz, modifier sa copie et l'intégrer au sien ; la copie garde la référence de sa source (RG-79). |
| UC-51 Demander l'accord du propriétaire | Tous | Avant de modifier, corriger ou supprimer le contenu d'autrui, demander l'accord du propriétaire ; l'action n'a lieu qu'après son accord (RG-79). |

---

## 6. Parcours utilisateur

```
 ┌──────────────────────────────── ACCUEIL ────────────────────────────────┐
 │ 1. Ciblage                 2. Paramétrage              3. Résumé         │
 │ Domaine→Cours→Œuvre        Profil · Langue · Nombre    Questions, tranches│
 │ Sections · Mots-clés       Présentation · Correction   durée estimée,     │
 │ ou Importer un fichier     Chrono · Tranches · Seuil   seuil [Commencer]  │
 └──────────────────────────────────┬──────────────────────────────────────┘
                                    ▼
 ┌────────────────────────────── SESSION (mode Focus) ─────────────────────┐
 │ Lecture puis réponse : [Énoncé (+ réponse de tête)] ─R─▶ [Propositions]  │
 │ Interactif           :                                   [Propositions]  │
 │                                                      │ 1-4, U, F, L      │
 │                                                      ▼ Entrée            │
 │             Immédiate : correction + quadrant │ À la fin : enregistrée   │
 │                                                      │                   │
 │      fin de tranche ? ── non ──▶ question suivante   │                   │
 │            │ oui                                                         │
 │            ▼                                                             │
 │   Bilan de tranche (À revoir / sans réponse) ─▶ Clôturer la tranche      │
 │            ▼                                                             │
 │   Pause ≤ 10 min ou Continuer ──▶ tranche suivante                       │
 └──────────────────────────────────┬──────────────────────────────────────┘
                                    ▼ dernière question ou chrono global à 0
 ┌──────────────────────────────── RÉSULTATS ──────────────────────────────┐
 │ Verdict · % · Points · Matrice de maîtrise · Par section / mot-clé       │
 │ Horodatage · Bilan par tranche · Correction filtrable                    │
 │ [Exporter ▾ filtre + format] [Rejouer] [Refaire erreurs + Je n'en savais │
 │ rien] [Enregistrer score]                                                │
 └─────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Règles de gestion

### 7.1 Taxonomie et contenus

| ID | Règle |
|----|-------|
| RG-31 | La structure **Domaine → Cours → Œuvre** (et les sections utilisées) doit exister **avant** l'import d'une question. Une question qui référence une œuvre ou une section inconnue est refusée, avec la commande CLI à lancer pour la créer. |
| RG-32 | Format des codes et des mots-clés : voir §4. Un mot-clé est créé une seule fois par cible ; l'ajout d'un mot-clé existant est ignoré sans erreur. |
| RG-33 | Les mots-clés d'une question doivent appartenir au vocabulaire de son œuvre, de son cours ou de son domaine. Sinon la question est refusée à l'import. |
| RG-22 *(modifiée en 2.0)* | Une question comporte : un `id` unique dans l'œuvre ; une section facultative ; une difficulté (*facile*, *moyen*, *difficile*) ; un énoncé (1 à 500 caractères) et **exactement 4 propositions** distinctes et non vides (1 à 200 caractères), dans **au moins une langue** (EN ou FR) — toute langue présente doit être complète ; un index de bonne réponse 0 à 3 ; facultativement un contexte (≤ 2 000 caractères), une explication (≤ 1 000 caractères) par langue et jusqu'à 10 mots-clés. |
| RG-34 *(modifiée en 2.3)* | **Langue d'affichage par défaut** : celle des **Préférences** de l'apprenant (RG-71), **anglais par défaut**. Si une question n'existe pas dans cette langue, elle s'affiche dans l'autre avec la mention « Traduction indisponible ». Pendant la session, l'apprenant bascule entre EN, FR et EN+FR avec `L` (RG-35). Un examen blanc strict impose sa langue (RG-64). |

### 7.2 Déroulement d'une session

| ID | Règle |
|----|-------|
| RG-01 *(modifiée en 2.0)* | Nombre de questions : 10 (par défaut), 20, 50, 100, « Toutes » ou **personnalisé** (1 à 1 000). Tirage au hasard parmi les questions qui correspondent au ciblage et à la difficulté. |
| RG-02 | Si moins de questions sont disponibles que demandé, toutes sont utilisées. |
| RG-03 | L'ordre des 4 propositions est mélangé à chaque session. |
| RG-04 *(modifiée en 2.0)* | **Chronométrage par question** (par défaut) : 30 s, 20 s pour une question *difficile* ; à l'expiration, la sélection en cours est validée, et sans sélection la réponse est vide et marquée `timed_out`. **Aucun** : pas de minuteur ; le temps passé reste mesuré. **Global** : voir RG-41. |
| RG-39 | **Validation en deux temps** : sélectionner une proposition ne suffit pas, il faut valider (`Entrée` ou « Valider »). Cela permet de cocher « Je n'en savais rien » avant de voir la correction. |
| RG-08 *(modifiée en 2.0)* | Correction **immédiate** : une réponse validée ne peut plus être modifiée. Correction **à la fin** : la réponse, la case « Je n'en savais rien » et la marque « À revoir » restent modifiables **jusqu'à la clôture de la tranche** ; l'apprenant navigue librement dans la tranche en cours. |
| RG-36 | **« Je n'en savais rien »** : disponible sur chaque question, quel que soit le mode. Elle ne change ni le score ni les points ; elle alimente la matrice de maîtrise et les filtres. Elle peut être cochée sans réponse choisie. |
| RG-38 | **« À revoir »** : disponible en correction à la fin. Le bilan de tranche liste les questions marquées et sans réponse ; « Clôturer la tranche » demande une confirmation s'il en reste. |
| RG-40 *(précisée en 2.3)* | **Réponse de tête** : **option** de la présentation *Lecture puis réponse*, activable dans les réglages ou les Préférences. Champ libre facultatif, 200 caractères au plus, figé à l'affichage des propositions. Non noté ; affiché à côté de la bonne réponse dans la correction. À ne pas confondre avec la note personnelle (RG-74). |
| RG-41 | **Chrono global** : durée = nombre de questions × allure (60 s par défaut, ou valeur du profil, ex. 115 s pour le CEH). Il tourne pendant tout le quiz, y compris à l'étape Énoncé, et **s'arrête pendant les pauses**. À 0, la session se termine ; les questions sans réponse comptent comme fausses. Une alerte s'affiche à 5 minutes de la fin. |
| RG-35 | **Bascule de langue** : autorisée par défaut à tout moment. Un quiz peut l'interdire (`allow_language_switch: false`). Chaque bascule est comptée. |
| RG-46 | **Mots-clés** : affichage *après la réponse* (par défaut), *toujours* ou *jamais*. En correction à la fin, « après la réponse » signifie sur la page de résultats. |
| RG-12 | Quitter une session en cours demande une confirmation ; elle n'est alors pas enregistrée. |

### 7.3 Score, réussite et analyse

| ID | Règle |
|----|-------|
| RG-05 | Bonne réponse : **10** (*facile*), **20** (*moyen*), **30** (*difficile*) points. |
| RG-06 *(modifiée en 2.0)* | Bonus de rapidité : +5 points si la bonne réponse est **validée** en moins de 10 secondes. Uniquement en chronométrage **par question**. |
| RG-07 | Mauvaise réponse ou temps écoulé : 0 point. Score jamais négatif. |
| RG-09 | Appréciation : < 50 % « Continue tes efforts », 50–79 % « Bien joué », ≥ 80 % « Excellent ! ». |
| RG-13 *(complétée en 2.0)* | Session **réussie** si le pourcentage de bonnes réponses est **≥ au seuil**. Seuil par défaut **50 %**. Ordre de priorité : réglage de l'apprenant > profil > fichier importé > œuvre > 50 %. Entier de 0 à 100. |
| RG-37 | **Matrice de maîtrise** : *Maîtrisé* (juste, case non cochée) · *Réussi par chance* (juste, case cochée) · *Confusion* (faux, case non cochée) · *Lacune* (faux ou sans réponse, case cochée). Les questions sans réponse et sans case cochée comptent comme *Lacune*. |
| RG-47 | **Score par section et par mot-clé** : pourcentage de bonnes réponses ; une section ou un mot-clé sous le seuil est signalé « à retravailler ». Un mot-clé n'est évalué qu'à partir de 2 questions. |

### 7.4 Configuration et profils

| ID | Règle |
|----|-------|
| RG-14 *(modifiée en 2.0)* | Valeurs par défaut : difficulté *moyen* ; 10 questions ; tranches de 20 ; chronométrage **par question** ; correction **immédiate** ; présentation **Interactif** ; seuil **50 %** ; mots-clés **après la réponse** ; langue selon RG-34. |
| RG-15 | Difficultés : *facile*, *moyen*, *difficile*, **Mixte**. |
| RG-16 *(modifiée en 2.0)* | Le résumé indique : sélection (œuvre, sections, mots-clés), nombre de questions, nombre de tranches, modes, langue, seuil et **durée estimée** (par question : questions × temps limite ; global : durée totale ; aucun : questions × 30 s). |
| RG-42 *(modifiée en 2.3)* | **Profils livrés** : *Révision guidée* (immédiate, interactif, sans chrono, mots-clés toujours) · *Rappel actif* (immédiate, Lecture puis réponse avec réponse de tête, sans chrono) · *Examen blanc* (à la fin, interactif, chrono global 60 s / question, mots-clés **après la réponse**, c'est-à-dire sur la page de résultats en correction à la fin, RG-46). Une œuvre peut fournir ses profils de révision. Les simulations d'épreuve passent par les **examens blancs** (RG-60 à RG-69), pas par les profils. Modifier un réglage après le choix d'un profil affiche « Profil modifié ». |

### 7.5 Tranches et pauses

| ID | Règle |
|----|-------|
| RG-24 | Tranches de taille fixe : 10, **20** (par défaut), 25 ou « Aucune ». La dernière peut être plus courte. |
| RG-25 | Après chaque tranche sauf la dernière : bilan et **pause facultative** de **10 minutes au plus** ; à 10 minutes, reprise automatique. |
| RG-26 | Pendant une pause, aucun minuteur ne tourne (ni par question, ni global). Le temps de pause n'est pas compté dans le temps de jeu. Pauses horodatées. |

### 7.6 Import, export, historique

| ID | Règle |
|----|-------|
| RG-20 *(modifiée en 2.0)* | Formats d'import : questions **JSON v2** ou **CSV v2** ; questions **JSON v1** acceptées et converties. Détail : [FORMATS-IMPORT-EXPORT.md](FORMATS-IMPORT-EXPORT.md). |
| RG-21 *(modifiée en 2.0)* | Fichier importé : **2 Mo** et **1 000 questions** au plus. |
| RG-23 | Une seule question invalide : **tout l'import est refusé**, avec au plus 20 erreurs affichées (numéro de question ou de ligne, champ, motif). |
| RG-27 *(modifiée en 2.0)* | Nom des fichiers : `quiz-<type>[-<filtre>]-<AAAAMMJJ-HHMMSS>.<ext>`, ex. `quiz-resultats-20261129-113000.json`, `quiz-revision-erreurs-20261129-113000.md`. |
| RG-28 *(complétée en 2.3)* | Les résultats exportés contiennent : ciblage, réglages, seuil, verdict, score, horodatage de la session, des pauses, de chaque question affichée et validée, de l'export, et pour chaque réponse : case « Je n'en savais rien », marque « À revoir », réponse de tête, note personnelle (RG-74), temps passé. |
| RG-29 | Seuls les résultats **JSON** se réimportent ; score, pourcentage et verdict sont **recalculés**. Le PDF et le Markdown ne s'importent jamais. |
| RG-30 *(complétée en 2.0)* | Horodatages en ISO 8601 UTC avec millisecondes à l'export (`2026-11-29T11:12:45.120Z`) ; l'import accepte aussi la forme sans millisecondes (`2026-11-29T11:12:45Z`). Affichage à l'heure locale, format français. |
| RG-43 | **Filtres d'export** : *Tout* · *Erreurs* (`is_correct == false`) · *Je n'en savais rien* (`dont_know_checked == true`) · *Erreurs + Je n'en savais rien* · *À revoir*. Formats : JSON et CSV (questions ou résultats), Markdown et PDF (fiche de révision). |
| RG-44 | Un export **de questions** filtré est un **paquet de révision** : il garde la taxonomie et les mots-clés d'origine et se réimporte sans modification. |
| RG-45 | **Historique local** : les 50 dernières sessions terminées sont conservées dans le navigateur (résultat complet). Au-delà, la plus ancienne est supprimée. L'apprenant peut tout effacer. |
| RG-10 | **Meilleurs scores** : top 10 par **cours** ; un quiz importé est classé dans « Quiz importé ». |
| RG-11 | Pseudo : 3 à 20 caractères alphanumériques (lettres accentuées, tiret et espace acceptés). |

### 7.7 Examens et examens blancs

| ID | Règle |
|----|-------|
| RG-60 | Un **examen** appartient à un cours, pioche dans une ou plusieurs œuvres sources, et porte : organisme, code et version officiels (informatifs), nombre de questions (1 à 1 000), durée (1 à 600 min), seuil (0 à 100), langues, format `single-choice`, règles de passage (retour arrière, marque « À revoir », pauses). |
| RG-61 | **Blueprint** : au moins un groupe ; poids entiers de 1 à 100 dont la **somme vaut 100**. Chaque groupe sélectionne des questions par œuvre, sections et mots-clés. Une question qui correspond à plusieurs groupes est comptée dans le **premier** groupe (ordre du blueprint), pour éviter les doublons. Un examen dont la somme ≠ 100 est inutilisable. |
| RG-62 | **Valeurs d'un examen blanc** : nombre de questions, seuil et langue de l'examen par défaut. Durée par défaut **au prorata** : `arrondi(durée_examen × questions_blanc / questions_examen)`, ce qui conserve l'allure réelle (ex. 60 questions CEH → 115 min). |
| RG-63 | **Tirage pondéré** : besoin de chaque groupe = `poids × n / 100`, arrondi par la méthode des plus forts restes (égalité : ordre du blueprint). Si un groupe manque de questions, toutes ses questions sont prises et le manque est réparti sur les autres groupes au prorata de leur poids. Si la banque entière est insuffisante, `n` est réduit au nombre disponible. Chaque manque est signalé **avant le début** et dans le résultat (`coverage_warnings`). |
| RG-64 | **Modes** : voir tableau ci-dessous. |
| RG-65 | **Questions jamais vues** (`prefer_unseen`) : dans chaque groupe, on tire d'abord les questions absentes de l'historique local (web) ou des résultats du dossier (CLI), puis les moins récemment vues. |
| RG-66 | **Tirage reproductible** : une même graine (`seed`) avec la même empreinte de banque (`bank_hash`) donne les mêmes questions dans le même ordre et le même mélange de propositions. |
| RG-67 | **Indice de préparation** (sur les **3 derniers** examens blancs d'un examen comptant au moins **40 %** de ses questions, soit 50 pour le CEH) : **Prêt** si la moyenne ≥ seuil + 5 points **et** chaque groupe du blueprint (cumulé) ≥ seuil − 10 ; **Presque prêt** si la moyenne ≥ seuil ; sinon **Pas encore prêt**. Moins de 3 examens blancs : « Données insuffisantes ». Toujours affiché avec la mention « Indication d'entraînement, sans valeur de prédiction officielle ». |
| RG-68 | **Fiche d'examen** : nombre de questions, durée, seuil, allure (`durée × 60 / questions`, ex. « ≈ 1 min 55 par question »), langues, règles de passage, organisme et code officiel, couverture de la banque par groupe. |
| RG-69 | Les résultats d'un examen blanc contiennent le bloc `exam` ([Formats §5.6](FORMATS-IMPORT-EXPORT.md#56-résultats-dun-examen-blanc)) ; l'historique et `qz simu-exam report` les regroupent par examen. |
| RG-70 | **Mots-clés en examen blanc** (vocabulaire) : en mode **entraînement**, les badges de mots-clés s'affichent **après chaque réponse** ; en mode **strict**, mots-clés et glossaire apparaissent **seulement sur la page de résultats**, jamais pendant l'épreuve. |

**RG-64 — Modes d'examen blanc**

| Aspect | Strict | Entraînement |
|--------|--------|--------------|
| Correction | À la fin | À la fin (par défaut) ou immédiate |
| Présentation | Interactif | Interactif ou Lecture puis réponse |
| Chronométrage | Global, durée de l'examen blanc | Global (par défaut) ou aucun |
| Tranches et pauses | Seulement si l'examen autorise les pauses | Autorisées (20 par défaut, pause ≤ 10 min) |
| Retour arrière, « À revoir » | Selon les règles de l'examen | Autorisés |
| Langue | Imposée (première langue de l'examen), pas de bascule | Libre, bascule autorisée |
| Badges de mots-clés | Jamais pendant l'examen ; mots-clés et glossaire sur la page de résultats (RG-70) | Après chaque réponse (RG-70) |
| « Je n'en savais rien » | Disponible | Disponible |
| Fin | « Terminer » (confirmation) ou chrono à 0 | Idem |

### 7.8 Plateforme (phase 3)

| ID | Règle |
|----|-------|
| RG-50 | Chaque action est autorisée selon la matrice des rôles (§10). Un admin n'agit que dans **son** organisation. |
| RG-51 | Un lien d'accès exige une **authentification** ; un visiteur sans compte peut en créer un depuis le lien. |
| RG-52 | **Approbation** facultative : si elle est active, l'apprenant voit « En attente de validation » jusqu'à la décision de l'admin. |
| RG-53 | **Fenêtre** : dates d'ouverture et de fermeture strictes, ou permanente. Une session commencée avant la fermeture peut se terminer, dans la limite de son chrono. |
| RG-54 | **Tentatives** : 1 par défaut, configurable (1 à 10 ou illimité). |
| RG-55 | **Visibilité des résultats** : *complète* (correction détaillée) · *score seul* · *différée* (après la fermeture de la fenêtre). En *score seul*, les bonnes réponses ne sont **jamais** envoyées au navigateur. |
| RG-56 | **Demande de détail des erreurs** : une par tentative ; états *demandée*, *accordée*, *refusée* ; l'apprenant est notifié de la décision. Le rapport accordé contient les erreurs, les « Je n'en savais rien » et les mots-clés à réviser. |
| RG-57 | Toute action d'admin (création, modification, approbation, export) est inscrite au **journal d'audit**. |
| RG-58 | En phase 3, un **examen blanc** peut être programmé comme quiz (UC-45) : ses règles (mode strict, blueprint, durée) s'appliquent à toutes les tentatives, et le tirage est fait par le serveur. |
| RG-75 | **Programmer un quiz** (D21) : tout utilisateur connecté peut programmer un quiz en fixant une **date**, une **fenêtre** (RG-53) et des **destinataires**, avec des restrictions selon son rôle : un **Utilisateur** programme pour lui-même ; un **Admin**, pour les personnes, groupes et classes de son organisation ; le **Super Admin**, partout. Le détail des droits reste ouvert (CDC P-08). |
| RG-76 | **Note reçue** : à la fin d'un quiz programmé, l'apprenant reçoit sa note (score et verdict), immédiatement ou après la fermeture de la fenêtre, selon la visibilité des résultats (RG-55). |
| RG-77 | **Cadence par défaut** (D21) : 4 quiz de 15 questions **par semaine**, au plus 1 par matière ou domaine, parmi les sujets débloqués pour l'apprenant. Les admins peuvent modifier cette cadence pour leurs élèves et étudiants. Elle remplace « 4 quiz par jour » de la demande initiale. Le caractère obligatoire (bloquant, rappel ou simple suivi) et le tirage (quiz identiques pour tous ou tirés par personne) restent ouverts (CDC P-08). |
| RG-78 | **Visibilité des contenus** : un Utilisateur (élève, étudiant) ne voit que les contenus que les admins de son organisation lui ont fournis, plus ceux qu'il ajoute lui-même. Un admin peut fixer une **taxonomie de référence** pour ses apprenants, par exemple la banque CEH au format v2 et sa taxonomie ([`examples/ceh-312-50.questions.json`](../examples/ceh-312-50.questions.json), [`examples/ceh-312-50.taxonomy.json`](../examples/ceh-312-50.taxonomy.json)) ou le CSV Python du guide de la CLI ([`examples/python-doc-312.csv`](../examples/python-doc-312.csv), [CLI §9.1](CLI.md#91-cahier-des-charges--python)). |
| RG-79 | **Contenu d'autrui** : toute action destructive ou modifiante (suppression, modification, correction) sur un contenu dont on n'est pas le propriétaire exige l'**accord préalable** du propriétaire, y compris pour le Super Admin. Le Super Admin peut **copier** un quiz, modifier sa copie et l'intégrer au quiz qu'il prépare ; la copie garde la **référence de sa source** (auteur, quiz d'origine). Une exception de modération (contenu signalé, compte supprimé) reste ouverte (CDC P-08). |
| RG-80 | **Réutilisation** : tout quiz mis à la disposition d'un utilisateur peut être manipulé, stocké ou mélangé avec d'autres, par **sélection une par une** ou par **mixage aléatoire**. Modifier l'original reste soumis à RG-79. |
| RG-81 | **Import d'autres formats** : à partir des fichiers de taxonomie, d'autres formats de fichiers peuvent être importés grâce à une **correspondance de clés** (quelle clé ou colonne du fichier source correspond à quel champ du format v2). Le détail reste ouvert (CDC P-09). |

### 7.9 Préférences, styles et aides à l'apprentissage (phase 2)

| ID | Règle |
|----|-------|
| RG-71 | **Préférences** (D20) : thème, style d'interface, langue par défaut (anglais si rien n'est choisi), « Afficher les termes anglais », affichage des mots-clés, présentation et correction par défaut (dont l'option réponse de tête), profil. Elles sont gardées dans le navigateur (`localStorage`), **validées champ par champ** à la lecture ; une valeur inconnue ou illisible est remplacée par la valeur par défaut ([SECURITY.md](../SECURITY.md)). Elles servent de valeurs de départ aux réglages d'une session (UC-02), qui peuvent encore les modifier. |
| RG-72 | **Styles d'interface** (D20) : *Quizy v1* (par défaut, charte Nextmux), *Sobre v2* (typographie technique, grille des questions sur le côté), *Épuré* (reprend, en mieux, l'ancienne interface du banc d'essai CEH). Un seul jeu de composants : le style ne change que des variables CSS et un attribut sur la page, appliqués avant l'affichage, comme le thème. Le style se combine avec le thème clair, sombre ou système. Chaque style respecte les contrastes et les règles d'accessibilité du [Guide §7](GUIDE-UTILISATION.md#7-charte-ux--ui-règles-dinterface). |
| RG-73 | **Termes techniques anglais** : quand l'option est active et que le texte s'affiche en français, chaque terme du glossaire est suivi de son terme anglais (ex. « Scan SYN (*SYN scan*) »), tirés des champs `label_fr` et `label_en` du glossaire ([Formats §8](FORMATS-IMPORT-EXPORT.md#8-taxonomie--espace-de-travail-cli)). La définition s'ouvre au survol, au toucher ou au focus clavier ; la bulle se ferme avec `Échap`, reste affichée quand le pointeur passe dessus et ne disparaît pas tant que l'apprenant ne l'a pas fermée (WCAG 1.4.13). L'option se règle dans les Préférences et par une **case à cocher sur l'interface du quiz**. En mode strict d'examen blanc, elle suit RG-70 : rien pendant l'épreuve. |
| RG-74 | **Note personnelle** : une note par question (identifiée par œuvre et `id`), écrite par l'apprenant pour se l'expliquer ; **200 mots au plus** (un mot = une suite de caractères sans espace), texte brut. Gardée dans le **navigateur uniquement** (`localStorage`), jamais envoyée ; validée champ par champ à la lecture. Affichée dans la correction (immédiate, résultats, examens blancs) ; incluse dans les exports : paquet de révision (questions JSON et CSV), résultats JSON et CSV, fiche Markdown et PDF ([Formats](FORMATS-IMPORT-EXPORT.md)). Ce n'est ni la réponse de tête (RG-40) ni l'explication de l'auteur. |

---

## 8. Backlog priorisé (MoSCoW)

### 8.1 Phases 0 à 2

| ID | User story | Priorité | Phase | Resp. | UC |
|----|-----------|----------|-------|-------|----|
| US-01 à US-08, US-13 à US-17 | Parcours v1 (voir DAF 1.1) | **Must** | 0 ✅ | — | UC-01 à UC-12 |
| US-21 | En tant qu'auteur, je veux créer domaines, cours, œuvres et sections en CLI. | **Must** | 1 | Marcel | UC-27 |
| US-22 | En tant qu'auteur, je veux attribuer et définir des mots-clés normalisés. | **Must** | 1 | Marcel | UC-28 |
| US-23 | En tant qu'auteur, je veux valider et importer une banque v2 bilingue. | **Must** | 1 | Marcel | UC-29, UC-12 |
| US-24 | En tant qu'apprenant, je veux lancer un quiz filtré par mots-clés dans le terminal. | **Should** | 1 | Marcel | UC-30 |
| US-25 | En tant qu'apprenant, je veux cibler domaine → cours → œuvre → sections → mots-clés dans le web. | **Must** | 2 | Marcel | UC-01 |
| US-26 | En tant qu'apprenant, je veux cocher « Je n'en savais rien ». | **Must** | 2 | Marcel | UC-22 |
| US-27 | En tant qu'apprenant, je veux valider ma réponse en deux temps au clavier. | **Must** | 2 | Marcel | UC-03 |
| US-28 | En tant qu'apprenant, je veux basculer entre EN, FR et bilingue. | **Must** | 2 | Marcel | UC-21 |
| US-29 | En tant qu'apprenant, je veux un chrono global d'examen. | **Must** | 2 | Marcel | UC-02 |
| US-30 | En tant qu'apprenant, je veux marquer une question « À revoir » et naviguer dans la tranche. | **Must** | 2 | Marcel | UC-23 |
| US-31 | En tant qu'apprenant, je veux exporter mes erreurs et mes « Je n'en savais rien » en paquet de révision. | **Must** | 2 | Marcel | UC-25 |
| US-32 | En tant qu'apprenant, je veux voir ma matrice de maîtrise et mon score par section. | **Should** | 2 | Marcel | UC-05 |
| US-33 | En tant qu'apprenant, je veux saisir ma réponse de tête en présentation Lecture puis réponse. | **Should** | 2 | Marcel | UC-03 |
| US-34 | En tant qu'apprenant, je veux des badges de mots-clés avec définition. | **Should** | 2 | Marcel | UC-24 |
| US-35 | En tant qu'apprenant, je veux choisir un profil prêt à l'emploi. | **Should** | 2 | Marcel | UC-02 |
| US-36 | En tant qu'apprenant, je veux consulter l'historique de mes sessions. | **Should** | 2 | Marcel | UC-26 |
| US-37 | En tant qu'apprenant, je veux une fiche de révision Markdown ou PDF. | **Could** | 2 | Marcel | UC-25 |
| US-38 | En tant qu'apprenant, je veux un glossaire par œuvre. | **Could** | 2 | Marcel | UC-24 |
| US-39 | En tant qu'apprenant, je veux un paquet de révision « intelligent » (questions ratées ou incertaines sur mes 5 dernières sessions). | **Could** | 2 | Marcel | UC-26 |
| US-50 | En tant qu'auteur, je veux décrire un examen officiel et son blueprint avec `qz exam`. | **Must** | 1 | Marcel | UC-31 |
| US-51 | En tant qu'auteur, je veux créer des examens blancs stricts ou d'entraînement avec `qz simu-exam`. | **Must** | 1 | Marcel | UC-32 |
| US-52 | En tant qu'apprenant, je veux passer un examen blanc dont le tirage respecte le blueprint. | **Must** | 1-2 | Marcel | UC-33 |
| US-53 | En tant qu'apprenant, je veux une page « Examens » avec la fiche de chaque examen. | **Must** | 2 | Marcel | UC-33 |
| US-54 | En tant qu'apprenant, je veux mon score par groupe du blueprint. | **Must** | 2 | Marcel | UC-33 |
| US-55 | En tant qu'apprenant, je veux suivre mon indice de préparation. | **Should** | 2 | Marcel | UC-34 |
| US-56 | En tant qu'apprenant, je veux rejouer le même examen blanc (graine) qu'un camarade. | **Could** | 1-2 | Marcel | UC-33 |
| US-57 | En tant qu'apprenant, je veux régler mes préférences une fois pour toutes (langue, présentation, correction, mots-clés, profil). | **Should** | 2 | Marcel | UC-35 |
| US-58 | En tant qu'apprenant, je veux choisir le style d'interface : Quizy v1, Sobre v2 ou Épuré. | **Should** | 2 | Marcel | UC-35 |
| US-59 | En tant qu'apprenant, je veux voir les termes anglais à côté des termes français, avec leur définition. | **Should** | 2 | Marcel | UC-24 |
| US-60 | En tant qu'apprenant, je veux écrire une note personnelle sur une question et la retrouver dans mes exports. | **Should** | 2 | Marcel | UC-36 |
| US-61 | En tant qu'apprenant, je veux apprendre le vocabulaire pendant un examen blanc d'entraînement, et sur les résultats d'un examen strict. | **Should** | 2 | Marcel | UC-33 |
| US-12 | Partager mon score | **Won't** | — | — | — |

### 8.2 Phase 3

| ID | User story | Priorité | UC |
|----|-----------|----------|----|
| US-40 | En tant qu'utilisateur, je veux me connecter et retrouver mes résultats. | **Must** | UC-40 |
| US-41 | En tant qu'admin, je veux gérer mes classes et groupes. | **Must** | UC-41 |
| US-42 | En tant qu'admin, je veux programmer un quiz (date, fenêtre, destinataires) pour une personne, un groupe ou une classe. | **Must** | UC-45 |
| US-43 | En tant qu'admin, je veux générer un lien d'accès avec approbation. | **Must** | UC-46, UC-42 |
| US-44 | En tant qu'utilisateur, je veux demander le détail de mes erreurs. | **Must** | UC-47, UC-48 |
| US-45 | En tant qu'admin, je veux un tableau de bord par section et mot-clé. | **Should** | UC-43 |
| US-46 | En tant que super admin, je veux gérer organisations et quotas. | **Should** | UC-44 |
| US-47 | En tant qu'admin, je veux importer une liste d'apprenants en CSV. | **Could** | UC-41 |
| US-48 | En tant qu'utilisateur, je veux me connecter avec le SSO de mon établissement. | **Could** | UC-40 |
| US-49 | En tant qu'utilisateur, je veux recevoir ma note à la fin d'un quiz programmé. | **Must** | UC-49 |
| US-62 | En tant qu'élève ou étudiant, je veux programmer mes propres quiz parmi les sujets débloqués, à la cadence par défaut. | **Should** | UC-45 |
| US-63 | En tant qu'admin, je veux modifier la cadence et fixer la taxonomie de référence de mes apprenants. | **Should** | UC-45 |
| US-64 | En tant que super admin, je veux copier un quiz, modifier ma copie et l'intégrer au mien, la source restant indiquée. | **Should** | UC-50 |
| US-65 | En tant que propriétaire d'un contenu, je veux accorder ou refuser sa modification par quelqu'un d'autre. | **Should** | UC-51 |
| US-66 | En tant qu'utilisateur, je veux mélanger des quiz mis à ma disposition, question par question ou au hasard. | **Should** | UC-50 |
| US-67 | En tant qu'admin, je veux importer un fichier d'un autre format grâce à une correspondance de clés. | **Could** | — (P-09) |

---

## 9. Modèle de données fonctionnel

### 9.1 Phases 1-2 (fichiers et navigateur)

```
Domaine 1─n Cours 1─n Œuvre 1─n Section
   │          │         │  └─ 1─n Question ─ n─n MotClé
   └──────────┴─────────┴──── 1─n MotClé { terme, définition EN/FR }

Session { id, ciblage, réglages, débutLe, finLe, tempsJeu, tempsPause,
          score, max, pourcentage, réussie, bascules de langue }
  ├─ 1─n Pause   { aprèsTranche, débutLe, finLe }
  └─ 1─n Réponse { questionId, tranche, ordreAffiché[4], choix (ordre d'origine | vide),
                   correcte, jeNenSavaisRien, àRevoir, tempsÉcoulé, réponseDeTête,
                   tempsPassé, points, affichéeLe, validéeLe, langue }
MeilleurScore { pseudo, score, cours, date }
Profil { nom, réglages }
Préférences { thème, style, langue, termesAnglais, motsClés, présentation, réponseDeTête,
              correction, profil }                                   (navigateur, RG-71)
NotePersonnelle { œuvre, questionId, texte (≤ 200 mots), modifiéeLe } (navigateur, RG-74)
Cours 1─n Examen { code, organisme, codeOfficiel, version, questions, durée, seuil, langues,
                   retourArrière, marque, pauses, œuvresSources }
Examen 1─n GroupeBlueprint { code, nom, poids, sélecteurs[{ œuvre, sections, motsClés }] }
Examen 1─n ExamenBlanc { code, mode, questions?, durée?, seuil?, tranches, tirage,
                         jamaisVues, langue?, correction, présentation }
Session 0─1 ContexteExamen { examen, examenBlanc, mode, graine, empreinteBanque, couverture }
```

### 9.2 Phase 3 (base de données)

```
Organisation 1─n Utilisateur (via Adhésion { rôle })
Organisation 1─n Classe 1─n Groupe ; Classe/Groupe n─n Utilisateur (Inscription)
Organisation 1─n Domaine… (taxonomie des phases 1-2, rattachée à l'organisation)
Quiz { propriétaire, source?, sélection, réglages, visibilité } 1─n Assignation { cible: utilisateur|groupe|classe, date, ouverture, fermeture, tentatives }
Cadence { organisation|classe|utilisateur, quizParSemaine: 4, questions: 15, maxParMatière: 1 }
DemandeAccord { demandeur, contenu, action: modifier|corriger|supprimer, état }
Assignation 1─n LienAccès { jetonHaché, approbation, fenêtre, actif }
LienAccès 1─n DemandeAccès { utilisateur, état }
Assignation 1─n Tentative (= Session) 1─n Réponse ; Tentative 0─1 DemandeDétail { état }
JournalAudit { acteur, action, cible, horodatage }
```

---

## 10. Matrice des rôles (phase 3)

| Action | Super Admin | Admin | Utilisateur |
|--------|:-----------:|:-----:|:-----------:|
| Gérer les organisations, quotas, admins | ✅ | — | — |
| Gérer la taxonomie et les banques de son organisation | ✅ | ✅ | — |
| Gérer classes, groupes, inscriptions | ✅ | ✅ | — |
| Programmer un quiz (RG-75) | ✅ partout | ✅ son organisation | ✅ pour lui-même |
| Générer un lien | ✅ | ✅ | — |
| Modifier la cadence, fixer la taxonomie de référence (RG-77, RG-78) | ✅ | ✅ | — |
| Ajouter ses propres contenus (RG-78) | ✅ | ✅ | ✅ |
| Réutiliser, stocker, mélanger un quiz mis à disposition (RG-80) | ✅ | ✅ | ✅ |
| Copier un quiz d'autrui et intégrer la copie (RG-79) | ✅ | — | — |
| Modifier, corriger ou supprimer le contenu d'autrui (RG-79) | Avec accord du propriétaire | Avec accord du propriétaire | Avec accord du propriétaire |
| Approuver un accès, traiter une demande de détail | ✅ | ✅ | — |
| Voir et exporter les résultats de son organisation | ✅ | ✅ | — |
| Passer un quiz assigné ou accessible par lien | — | ✅ (test) | ✅ |
| Voir ses propres résultats et recevoir sa note (RG-55, RG-76) | — | — | ✅ |
| Demander le détail de ses erreurs | — | — | ✅ |
| S'entraîner librement sur les banques publiques | ✅ | ✅ | ✅ |

---

## 11. Banques livrées

| Domaine | Cours | Œuvre | Questions | Langues | Seuil |
|---------|-------|-------|-----------|---------|-------|
| DEV | JS — JavaScript | Banque intégrée v1 | 30 | FR | 50 % |
| DEV | REACT — React | Banque intégrée v1 | 30 | FR | 50 % |
| DEV | WEB — HTML & CSS | Banque intégrée v1 | 30 | FR | 50 % |
| GEN | CULT — Culture générale | Banque intégrée v1 | 30 | FR | 50 % |
| SEC | CEH — Certified Ethical Hacker | CEH-312-50 (20 sections M01 à M20) + examen `CEH-V13` (blueprint en 9 groupes, 2 examens blancs) | 95 | FR (EN à traduire) | 70 % |
| SYS | SYSADMIN — Administration système | SYSADMIN-BASES (8 sections) | 200 | FR | 60 % |
| SYS | SYSADMIN — Administration système | SYSADMIN-PROD (10 sections) | 200 | FR | 60 % |
| SEC | PENTEST — Test d'intrusion | PENTEST-DEPART (7 sections) | 25 | FR | 70 % |
| SEC | PENTEST — Test d'intrusion | PENTEST-CEH (9 sections) | 200 | FR | 70 % |
| SEC | PENTEST — Test d'intrusion | PENTEST-CADRE (3 sections) | 50 | FR | 70 % |
| SEC | PENTEST — Test d'intrusion | PENTEST-OUTILS (6 sections) | 201 | FR | 70 % |
| SEC | PENTEST — Test d'intrusion | PENTEST-CAS (7 sections) + examen `AFP-PE-FOUNDATION` (blueprint en 6 groupes, 1 examen blanc) | 201 | FR | 70 % |

La banque CEH est fournie au format v2 dans [`examples/ceh-312-50.questions.json`](../examples/ceh-312-50.questions.json), sa taxonomie (sections, examen, examens blancs) dans [`examples/ceh-312-50.taxonomy.json`](../examples/ceh-312-50.taxonomy.json). Ses mots-clés et sa traduction anglaise restent à compléter (US-22).

---

## 12. Critères d'acceptation

### Phase 1
- [ ] La CLI crée une structure complète et refuse l'import d'une question dont l'œuvre ou la section n'existe pas (RG-31), en indiquant la commande à lancer.
- [ ] `qz validate` détecte toutes les erreurs du jeu de tests et sort avec le code 2.
- [ ] Une banque créée avec la CLI s'ouvre dans le web sans conversion.
- [ ] Un fichier v1 s'importe et produit un fichier v2 équivalent.

### Phase 2
- [ ] Une session de 100 questions se termine sans erreur dans les 12 combinaisons de modes, sur ordinateur et sur mobile.
- [ ] En correction immédiate, la case « Je n'en savais rien » est figée après validation ; en correction à la fin, elle reste modifiable jusqu'à la clôture de la tranche.
- [ ] Le chrono global s'arrête pendant les pauses et termine la session à 0.
- [ ] La bascule EN / FR conserve la sélection et la case cochée.
- [ ] La matrice de maîtrise correspond aux 4 cas de RG-37 sur un jeu de tests.
- [ ] Un export « Erreurs + Je n'en savais rien » se réimporte et se rejoue.
- [ ] Un résultat exporté puis réimporté affiche le même verdict, recalculé.
- [ ] L'application est utilisable entièrement au clavier ; Lighthouse accessibilité ≥ 90.
- [ ] Une bulle de définition (badge ou terme technique) se ferme avec `Échap`, reste affichée sous le pointeur et ne disparaît pas seule (WCAG 1.4.13), à la souris, au toucher et au clavier.
- [ ] Les Préférences s'appliquent dès le choix, survivent au rechargement, et une valeur trafiquée dans le `localStorage` est remplacée par la valeur par défaut.
- [ ] Les trois styles d'interface affichent les mêmes écrans et passent les mêmes tests de parcours, en thème clair et sombre.
- [ ] Une note personnelle de plus de 200 mots est refusée ; une note enregistrée apparaît dans la correction et dans les exports (paquet de révision, fiche Markdown).
- [ ] Sans préférence de langue, une question disponible en anglais s'affiche en anglais ; `L` bascule EN / FR / EN+FR.

### Examens et examens blancs (phases 1-2)
- [x] `qz exam blueprint show` affiche la couverture exacte de la banque CEH (95 questions pour un besoin de 125, 8 groupes sur 9 en manque). *(socle, test `tests/cli/cli.test.js`)*
- [x] Un examen blanc de 60 questions sur la banque CEH tire 4 / 10 / 9 / 15 / 8 / 3 / 5 / 3 / 3 questions dans les groupes B1 à B9 (RG-63). *(socle)*
- [x] La même graine et la même banque redonnent le même examen blanc, dans le web et dans la CLI (même module `src/domain/exams.js`). *(socle)*
- [ ] En mode strict, la bascule de langue, les badges et la correction immédiate sont indisponibles pendant l'épreuve ; mots-clés et glossaire apparaissent sur la page de résultats (RG-70) ; les règles de retour arrière et de marque suivent l'examen.
- [ ] En mode entraînement, les badges de mots-clés s'affichent après chaque réponse (RG-70).
- [x] L'indice de préparation suit RG-67 sur un jeu de tests (prêt, presque prêt, pas encore prêt, données insuffisantes). *(socle)*

### Phase 3
- [ ] Un utilisateur d'une organisation ne peut lire aucune donnée d'une autre organisation (tests d'autorisation automatisés).
- [ ] Un lien hors de sa fenêtre est refusé, avec un message clair.
- [ ] En visibilité *score seul*, aucune bonne réponse n'apparaît dans les réponses de l'API.
- [ ] Une demande de détail accordée donne accès au rapport ; refusée, non.
- [ ] Sans l'accord du propriétaire, la modification ou la suppression d'un contenu d'autrui est refusée, y compris pour le Super Admin ; une copie indique toujours sa source (RG-79).
- [ ] Un élève ou un étudiant ne voit que les contenus fournis par ses admins et ceux qu'il a ajoutés (RG-78).

---

## 13. Traçabilité CDC → règles

| Exigence du CDC initial | Règles / US |
|-------------------------|-------------|
| 2.1 Hiérarchie et création préalable | RG-31, RG-32, US-21 |
| 2.2 CLI et mots-clés | RG-32, RG-33, US-22, US-24, [CLI.md](CLI.md) |
| 3.1 Modes A (interactif) et B (lecture puis réponse) | RG-39, RG-40, US-27, US-33 |
| 3.2 Tranches de 20, pause de 10 min | RG-24, RG-25, RG-26 |
| 3.3 Seuil 50 %, correction un à un ou à la fin | RG-13, RG-19, RG-08 |
| 3.4 « Je n'en savais rien » | RG-36, RG-37, US-26 |
| 3.5 EN prioritaire, bascule FR, badges vocabulaire | RG-34, RG-35, RG-46, US-28, US-34 |
| 3.6 Raccourcis `1-4`, `U`, `Entrée` ; codes couleur | RG-39, [Guide](GUIDE-UTILISATION.md) |
| 4.1 Horodatage ISO 8601 | RG-28, RG-30 |
| 4.2 Schéma JSON normalisé | RG-20, [Formats §5](FORMATS-IMPORT-EXPORT.md) |
| 4.3 Filtres d'export | RG-43, RG-44, US-31 |
| 5.1 Rôles | §10, RG-50 |
| 5.2 Classes, groupes, liens | RG-51 à RG-54, US-41 à US-43 |
| 5.3 Demande de détail des erreurs | RG-55, RG-56, US-44 |
| CDC 3.1 — mots-clés en examen blanc | RG-42, RG-70, US-61 |
| CDC 3.1 — Préférences et styles (D20) | RG-71, RG-72, US-57, US-58 |
| CDC 3.1 — termes techniques anglais | RG-73, US-59 |
| CDC 3.1 — note personnelle | RG-74, US-60 |
| CDC 3.1 — quiz programmés et droits (D21) | RG-75 à RG-81, US-42, US-49, US-62 à US-67 |

---

## 14. Impacts sur les autres documents

| Document | Mise à jour | État au 30/11/2026 |
|----------|-------------|--------------------|
| [WIREFRAMES.md](WIREFRAMES.md) | Ajouter : page « Examens » (fiche d'examen, liste des examens blancs, suivi de préparation), écran d'examen blanc strict (grille, compteurs « à revoir » et « sans réponse », bouton Terminer), étape « Ciblage » (arborescence + mots-clés), choix du profil, case « Je n'en savais rien », bouton « Valider », sélecteur EN / FR / EN+FR, badges de mots-clés, grille de navigation et marque « À revoir », bilan de tranche avec clôture, matrice de maîtrise, menu d'export (filtre + format), pages « Bibliothèque » et « Historique ». | 🟡 Repris de la v1 (1.2) avec une note v2. Page « Examens » maquettée (1.3) ; écrans 13 (Préférences) et 14 (programmation d'un quiz, phase 3) ajoutés en 1.4 ; les autres écrans de la phase 2, au début de cette phase. |
| [PLAN-PROJET.md](PLAN-PROJET.md) | Jalons des phases 1, 2 et 3 et répartition des US-21 à US-48. | 🟡 Repris (2.0) : rôles v2 et jalons des phases 1 à 4 (§7). La répartition des US-21 à US-48 se fera au démarrage de la phase 2. |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | Fusionner la version complète ; branches de la CLI, relecture d'une banque (contenu + traduction), commande `npm run validate:banks` avant PR, crochet `pre-commit` Gitleaks ([mise en place](security/MISE-EN-PLACE-OUTILS.md)). | ✅ Fait (2.0). Les branches de la CLI suivent la règle commune `feature/<id>-<description>`. |
| [TYPES-DE-DOCUMENTS.md](TYPES-DE-DOCUMENTS.md) | Ajouter le CDC consolidé et CLI.md. | ✅ Fait (2.0), avec aussi la trajectoire Spring Boot, le dossier de sécurité et le CHANGELOG. |
| [GUIDE-UTILISATION.md](GUIDE-UTILISATION.md) | Reprendre la charte UX / UI de la v1 (palette Nextmux, microcopie). | ✅ Fait (2.2) : §7, raccourcis fusionnés, état d'implémentation. |
| [settings_devsecops.md](settings_devsecops.md) | Adapter au dépôt `quizy-platform` et aux contrôles CI v2. | ✅ Fait (2.0). |

---

## 15. Fusion du prototype « Banc d'essai CEH » et du cahier des charges

Chaque fonctionnalité du prototype publié en artefact a une place dans la version 2.1.

| Prototype (artefact) | Version 2.1 | Règle / format |
|----------------------|-------------|----------------|
| 20 modules M01 à M20 et filtre par module | Sections de l'œuvre `CEH-312-50`, ciblage par sections | RG-31, Formats §8 |
| Fiche « Examen réel 125 questions · 4 heures · seuil · rythme » | Examen `CEH-V13` et fiche d'examen | RG-60, RG-68 |
| Mode « Examen blanc » chronométré au rythme réel | Examen blanc **strict** (durée au prorata) | RG-62, RG-64 |
| Mode « Entraînement » corrigé après chaque réponse | Profil *Révision guidée* ou examen blanc **entraînement** en correction immédiate | RG-42, RG-64 |
| Nombre de questions 10 / 20 / 40 / toutes | 10 / 20 / 50 / 100 / toutes / personnalisé | RG-01 |
| Marquer pour revoir, grille de navigation, « Terminer » avec confirmation | Marque « À revoir », grille, fin anticipée ; règles fixées par l'examen | RG-08, RG-38, RG-64 |
| Ordre des propositions mélangé | Mélange + index dans l'ordre d'origine | RG-03, ADR-16 |
| Score global et seuil 70 % | Seuil par examen (70 % pour CEH), 50 % par défaut ailleurs | RG-13, RG-60 |
| Score par module | Score par section **et** par groupe du blueprint | RG-47, RG-69 |
| « Refaire mes erreurs » | Paquet de révision (erreurs + « Je n'en savais rien ») | RG-43, RG-44 |
| Historique des 8 dernières tentatives | Historique des 50 dernières sessions + suivi de préparation par examen | RG-45, RG-67 |
| Raccourcis A–D / 1–4, Entrée, ← → | Mêmes touches + `U`, `F`, `L`, `R`, `G`, `T` | Guide §3.2, CLI §7.1 |
| Explication de chaque réponse | Explication EN / FR + mots-clés et glossaire | RG-22, RG-46 |
| Thème clair / sombre | Inchangé (Tailwind, jetons Nextmux) | ADR-11 |
| Interface du banc d'essai (rail latéral, puces d'état, étiquettes à chasse fixe, sobriété) | Style d'interface **Épuré**, au choix dans les Préférences (D20) | RG-72 |
| Banque de 95 questions en français | `examples/ceh-312-50.questions.json` au format v2 (EN et mots-clés à compléter) | Formats §3 |

