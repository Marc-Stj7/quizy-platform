# Portfolio — Marcel M. SOTODJI

> **Ce fichier est la source de ton portfolio.** Il contient le guide de rédaction et le contenu prêt à publier, en français et en anglais.
> Rédigé le 19/12/2026 à partir de tes réponses aux QCM et de ton dépôt `quizy-platform`.
> Les zones `[À COMPLÉTER : …]` (français) et `[TO FILL: …]` (anglais) sont des informations que je n’ai pas. Remplis-les avant de publier : rien ne doit partir en ligne tant qu’il en reste une.

## Sommaire

- [Partie 1 — Guide : ce que ton portfolio doit contenir et pourquoi](#partie-1--guide)
- [Partie 2 — Contenu en français](#partie-2--contenu-en-français)
- [Partie 3 — Content in English](#partie-3--content-in-english)
- [Partie 4 — Liste de contrôle avant publication](#partie-4--liste-de-contrôle-avant-publication)
- [Partie 5 — Ordre de travail et mise à jour](#partie-5--ordre-de-travail-et-mise-à-jour)

---

# Partie 1 — Guide

## 1.1 Ton positionnement en une phrase

Tout le portfolio doit soutenir un seul message. Proposition :

> **Ingénieur en sécurité des systèmes d’information et développeur full-stack, en fin de cycle à l’ECPI Dakar. Je conçois des logiciels sûrs, documentés et conformes aux normes.**

Ta devise, « **Sans normes, c’est la dérive.** », vient de toi. Mets-la en haut : elle résume ton fil rouge (la gouvernance) et te distingue d’un simple développeur.

**Pourquoi ce choix.** Tu veux montrer cinq profils : gouvernance, full-stack, DevSecOps, pentest, data et IA. C’est trop pour un titre. Le fil qui les relie, c’est **la sécurité guidée par les normes** :

- le développement est ton outil ;
- la gouvernance est ta boussole ;
- le pentest et le SOC sont tes preuves de terrain ;
- la data et l’IA sont une exploration : présente-les comme telle.

## 1.2 Qui va lire, et ce que chacun cherche

| Lecteur | Temps qu’il y passe | Ce qu’il cherche | Ce qui doit lui sauter aux yeux |
|---------|--------------------|------------------|---------------------------------|
| Recruteur RH (banque, BCEAO, ESN) | 30 secondes | Profil, diplôme, disponibilité, contact | En-tête, phrase de positionnement, « Recherche un stage de fin d’études », les 4 projets phares |
| Responsable technique ou RSSI | 5 à 10 minutes | Des preuves : code, schémas, documentation, choix justifiés | Fiches projets, liens vers le code, dossier Quizy, laboratoire Wazuh |
| Institution financière (banque centrale, banque, fintech) | Variable | Rigueur, conformité, intégrité, confidentialité | Section normes, méthode de travail, transparence sur l’IA, éthique des tests d’intrusion |
| Porteur de projet ou client | 2 minutes | Ce que tu sais livrer | Projets terminés (MVP), technologies, contact |

## 1.3 Le plan du portfolio

1. **En-tête** : nom, titre, devise, ce que tu recherches, contacts.
2. **À propos** : 5 à 7 lignes.
3. **Ce que je recherche.**
4. **Domaines de compétence** : tes 5 profils, chacun relié à des preuves.
5. **Projets phares** : 4 fiches détaillées.
6. **Autres projets** : fiches courtes.
7. **Laboratoires et travaux pratiques en sécurité.**
8. **Compétences techniques**, avec un niveau honnête.
9. **Normes, référentiels et gouvernance.**
10. **Formation.**
11. **Certifications, programmes et engagements.**
12. **Ma méthode de travail**, dont l’IA.
13. **Ressources que je partage** : tes cheatsheets.
14. **Contact.**

**Pourquoi les projets passent avant la formation.** Tu n’as pas encore d’expérience en entreprise : tes projets en tiennent lieu. Ne crée pas de section « Expérience » pour y écrire « Aucune ». Tes projets, tes laboratoires et tes engagements (APSI-NE, Octobre cyber) montrent déjà ce que tu sais faire.

## 1.4 Règles de rédaction

- **Commence chaque ligne par un verbe d’action au passé** : conçu, développé, déployé, sécurisé, rédigé, automatisé, analysé.
- **Chiffre dès que possible** : 276 tests, 96 % de couverture, 31 risques, 95 questions CEH.
- **Donne le vrai statut de chaque projet** : « MVP terminé », « en cours », « en conception ». Un MVP terminé est une réussite, pas un aveu.
- **Deux niveaux de compétence seulement** : « utilisé en projet » et « notions ». Jamais de barres ni de pourcentages : « Java 80 % » ne veut rien dire.
- **Ne liste que ce que tu sais expliquer en entretien.** Sinon, range la compétence dans « notions » ou retire-la.
- **N’écris « certifié » qu’après le résultat officiel.** L’examen ACRC / AFP-PE a lieu le 24/12/2026 : d’ici là, écris « examen final le 24/12/2026 ».
- **Pas de mots creux** (« passionné », « motivé », « dynamique ») sans preuve juste après.
- **Explique les sigles la première fois** : PKI, SOC, SBOM, EBIOS RM.
- **Bilingue** : même contenu et mêmes chiffres dans les deux langues. Mets à jour les deux en même temps.
- **Une capture d’écran ou un schéma par projet phare** : un recruteur regarde avant de lire.
- **Si tu as travaillé en équipe, dis-le, et précise ta part.**

## 1.5 Le modèle d’une fiche projet

Chaque projet phare suit ce modèle. Les autres projets en gardent 3 lignes.

```
### Nom du projet — sous-titre en une ligne
Statut : MVP terminé / en cours / en conception · Période : … · Cadre : école / personnel / BTS · Équipe : seul / à N
Technologies : …
Contexte : 2 phrases, pourquoi ce projet existe.
Ce que j’ai fait : 3 à 5 lignes, verbes d’action et chiffres.
Résultat : ce qui marche aujourd’hui.
Ce que j’ai appris : 1 ou 2 lignes (une compétence, une erreur corrigée).
Usage de l’IA : une ligne, s’il y a lieu.
Liens : code · démo · documentation · captures
```

## 1.6 Quels projets mettre en avant, et dans quel ordre

**Projets phares** (fiches détaillées), choisis pour les banques, la BCEAO et les ESN :

1. **Quizy** : ton projet le plus complet, et le seul dont le code est public et vérifiable. Il réunit développement, DevSecOps et gouvernance documentaire.
2. **CyPKI** : les PKI et la cryptographie sont au cœur du métier bancaire (signature, certificats, paiements). Le code est privé : montre des schémas.
3. **Laboratoire SOC (Wazuh, pfSense, Sysmon)** : directement lié aux postes SOC et sécurité que recrutent les banques et la BCEAO.
4. **SmartMaterio** : le passage de PHP à Spring Boot et Angular 19 montre que tu sais reprendre et améliorer un projet. Java et Spring sont très utilisés en banque.

**Autres projets** (fiches courtes) : EcoPoint, BookHouse, gestion scolaire en ligne de commande, discoveryOfCSS, gestion de mes articles et de mes notes, scripts PowerShell, scripts PKI, projets d’exploration en IA, site de voitures, mini cyber range.

**Dans d’autres sections** : l’analyse de risques EBIOS RM va dans « Normes », les tests d’intrusion sur DVWA et Metasploitable dans « Laboratoires ».

Si un projet n’apporte rien au lecteur visé, retire-le. Le site de voitures garde une ligne : c’est le début de ton histoire avec l’IA.

## 1.7 Montrer un projet dont le code n’est pas public

CyPKI est privé, et d’autres projets sont seulement sur ton poste ou dans Docker. Tu peux quand même les prouver :

- un **README public « vitrine »** sans le code : objectif, architecture, captures, technologies, statut ;
- un **schéma d’architecture** en UML (tu sais faire avec ArgoUML et Astah) ;
- une **vidéo de démo** de 2 minutes, ou un GIF ;
- un **extrait de code** non sensible ;
- la mention « **Code présenté en entretien, sur demande** ».

Pour les projets dans Docker, un `docker compose up` documenté fait une démo reproductible. C’est un gros atout : dis-le dans la fiche.

## 1.8 Nettoyer un dépôt avant de le rendre public

- Cherche les secrets dans **tout l’historique**, pas seulement le dernier commit : `gitleaks git --redact` (tu l’utilises déjà dans Quizy).
- Supprime les `.env`, clés privées, certificats et keystores (**CyPKI en particulier**), mots de passe de base de données et jetons.
- Retire les adresses IP internes, les noms de machines de l’école et les données personnelles réelles (**gestion scolaire** : noms d’élèves, notes).
- Écris un README : objectif, captures, installation, technologies, statut.
- Ajoute un fichier `LICENSE`, ou la mention « Tous droits réservés ».
- Vérifie que le projet démarre depuis un clone propre.

## 1.9 Ce qu’un portfolio public ne doit pas contenir

- **Ta date de naissance, ton adresse précise, un numéro de pièce d’identité, ta situation familiale.** Garde-les pour le CV de la BCEAO, envoyé par son portail officiel.
- **Le nom de tes professeurs, camarades ou intervenants** sans leur accord. Écris « avec mon professeur de MSSI », sans le nommer.
- **Le logo d’une institution** (BCEAO, banque) : cela laisse croire à un partenariat. De même, ne cite pas la BCEAO comme cible dans un portfolio public : personnalise plutôt ta lettre de motivation.
- **Un rapport de pentest sur un système réel**, même anonymisé. Publie seulement tes travaux de laboratoire (DVWA, Metasploitable), et écris que tes tests sont faits en laboratoire ou avec autorisation.
- **Le mot « expert ».**
- **Des liens cassés ou des dépôts vides.**

## 1.10 Où publier ce contenu

Trois formats, une seule source : ce fichier.

| Format | Contenu | À quoi il sert |
|--------|---------|----------------|
| README de profil GitHub (dépôt `Marc-Stj7/Marc-Stj7`) | En-tête, à propos, 4 projets phares, contacts : un écran | C’est ce que voit un recruteur qui ouvre ton GitHub |
| Site GitHub Pages | Tout le contenu, en français et en anglais, avec un bouton de langue | Le lien à mettre sur ton CV, LinkedIn et tes e-mails |
| PDF de 2 à 3 pages | En-tête, projets phares, compétences, contact | Pièce jointe aux candidatures |

Ton profil LinkedIn reprend l’à-propos et les projets phares.

## 1.11 Ce qu’il reste à préciser

Ce sont les `[À COMPLÉTER]` du contenu, regroupés ici :

1. **Liens** : profil GitHub, LinkedIn, e-mail professionnel, démo de Quizy (vérifie que `https://marc-stj7.github.io/quizy-platform/` répond).
2. **Dates** : années du BTS et du cycle ingénieur, période de chaque projet.
3. **Stage recherché** : durée, date de début, villes possibles, télétravail ou non.
4. **SmartMaterio** : ce que gère l’application, et pour qui.
5. **BookHouse** : sujet et technologies.
6. **Gestion scolaire en ligne de commande** : langage et fonctions.
7. **Scripts PKI** : langage et opérations automatisées.
8. **Projets d’exploration en IA** : lesquels.
9. **APSI-NE** : nom complet. **ACRC / AFP-PE** : intitulé exact, puis le résultat après le 24/12/2026.
10. **Octobre cyber 2026** : intitulé exact du programme et organisateur.
11. **Langues** : ton niveau d’anglais, et tes autres langues.
12. **CyPKI** : fonctions du MVP, normes exactes (X.509 ? RFC 5280 ?), bibliothèques utilisées.
13. **DVWA** : les vulnérabilités que tu as exploitées.
14. **Laboratoire SOC** : statut, cadre, scénarios détectés.
15. **Mini cyber range** : objectif et composants prévus.
16. **Travail en équipe** : seul ou à plusieurs sur chaque projet ?

## 1.12 Pour aller plus loin face aux banques

Si tu veux renforcer ton profil gouvernance pour le secteur financier, ces référentiels reviennent souvent :

- **PCI DSS** : sécurité des données de cartes de paiement ;
- **la loi sénégalaise sur les données personnelles** (loi n° 2008-12) et le rôle de la CDP ;
- **NIST Cybersecurity Framework**.

N’ajoute-les au portfolio qu’après les avoir étudiés.

---

# Partie 2 — Contenu en français

## Marcel M. SOTODJI

**Ingénieur sécurité des SI et développeur full-stack** — fin de cycle ingénieur, ECPI Dakar

> « Sans normes, c’est la dérive. »

**Je recherche un stage de fin d’études d’ingénieur** — [À COMPLÉTER : durée, date de début] · Dakar [À COMPLÉTER : mobilité, télétravail]

E-mail : [À COMPLÉTER] · LinkedIn : [À COMPLÉTER] · GitHub : [github.com/Marc-Stj7](https://github.com/Marc-Stj7) · Portfolio : [À COMPLÉTER]

## À propos

Je termine mon cycle d’ingénieur à l’ECPI Dakar, après un parcours orienté sécurité informatique. Mon fil rouge : construire des systèmes sûrs et conformes aux normes, parce que sans cadre, un système finit toujours par dériver.

Je relie trois mondes :

- **la gouvernance** : analyse de risques avec EBIOS RM, ISO 27001 et 27002, OWASP ;
- **la sécurité opérationnelle** : laboratoire SOC avec Wazuh, tests d’intrusion en environnement contrôlé, PKI ;
- **le développement** : Java et Spring Boot, Angular, React, Node.js, Android.

Je documente ce que je construis : cahier des charges, modélisation UML, décisions d’architecture, procédures. J’aborde mon travail avec un regard de philosophe : comprendre le pourquoi avant le comment.

## Ce que je recherche

- Un **stage de fin d’études d’ingénieur** en sécurité des SI, DevSecOps, gouvernance et conformité, ou développement sécurisé.
- Des organisations où la rigueur compte : **institutions financières (banques centrales et commerciales), fintechs, ESN**, et toute équipe qui veut m’associer à un projet.

## Domaines de compétence

| Domaine | Ce que je sais faire | Preuves |
|---------|---------------------|---------|
| Gouvernance, risques et conformité | Analyse de risques (EBIOS RM), choix de mesures ISO 27001 et 27002, registre des risques, modèle de menaces, procédures | Analyse de risques du cours de MSSI ; dossier Quizy (31 risques, modèle de menaces, runbooks) |
| Sécurité des SI et DevSecOps | Chaîne CI/CD sécurisée, supervision de type SOC, durcissement, segmentation réseau | Quizy (SAST, SCA, secrets, DAST, SBOM) ; laboratoire Wazuh, pfSense et Sysmon ; VLAN ; SSH |
| Tests d’intrusion | Exploitation en laboratoire, rédaction de rapports | DVWA, Metasploitable ; rapports rédigés avec mon professeur ; formation ACRC / AFP-PE |
| Développement full-stack | API REST avec Spring Boot, front-end Angular et React, Node.js, Android, bases de données | SmartMaterio, Quizy, CyPKI, EcoPoint |
| Data et IA (exploration) | Projets d’exploration, développement assisté par IA et encadré | [À COMPLÉTER : projets IA] ; Quizy |

## Projets phares

### 1. Quizy — plateforme et ligne de commande de quiz et d’examens blancs

**Statut :** version 2.0.0 livrée et déployée ; suite en cours · **Cadre :** académique et personnel · **Période :** depuis novembre 2026 · **Équipe :** seul

**Technologies :** React 18, Vite 7, Tailwind CSS 4, Node.js (CLI `qz`), Vitest, GitHub Actions, Docker et nginx, OpenTofu

**Contexte.** J’avais besoin d’organiser mes révisions, dont celles du CEH, avec un vrai système plutôt qu’une simple fonction de quiz : questions classées par domaine, cours et section, examens blancs fidèles à l’épreuve réelle, suivi de mes points faibles.

**Ce que j’ai fait**

- Conçu une application web et une ligne de commande qui partagent les mêmes règles métier :
  - tirage pondéré et reproductible des examens blancs, selon le blueprint officiel ;
  - chronomètre global ;
  - matrice de maîtrise (« maîtrisé », « par chance », « confusion », « lacune ») et indice de préparation.
- Rédigé le dossier complet : cahier des charges, spécifications fonctionnelles (81 règles métier), dossier d’architecture (30 décisions documentées), guide utilisateur, formats d’import et d’export.
- Mis en place une chaîne CI/CD DevSecOps :
  - analyse statique du code (Semgrep, CodeQL) et des dépendances (npm audit, Trivy) ;
  - détection de secrets (Gitleaks), contrôle de l’infrastructure as code, tests dynamiques (OWASP ZAP) ;
  - inventaire des composants (SBOM CycloneDX), OpenSSF Scorecard, actions épinglées par empreinte.
- Rédigé un modèle de menaces, un registre de 31 risques, des runbooks et des playbooks d’incident.
- Écrit 276 tests automatisés, pour environ 96 % de couverture.
- Constitué une banque de 95 questions CEH 312-50, alignée sur le blueprint officiel, et 120 questions de développement et de culture générale.
- Tenu un journal des problèmes rencontrés : symptôme, cause, correction, leçon.

**Résultat.** Version 2.0.0 déployée sur GitHub Pages et en conteneur. Accessibilité : clavier, contrastes AA, thème clair et sombre.

**Ce que j’ai appris.** Sécuriser la chaîne d’approvisionnement logicielle (une action de CI compromise peut casser ou empoisonner un projet), et faire de la documentation un outil de décision.

**Usage de l’IA.** Développement assisté par IA (Claude Code). Le cahier des charges, l’architecture, la revue du code et les décisions sont les miens.

**Liens :** [code](https://github.com/Marc-Stj7/quizy-platform) · démo [À COMPLÉTER : vérifier https://marc-stj7.github.io/quizy-platform/] · captures [À COMPLÉTER]

### 2. CyPKI — infrastructure à clés publiques

**Statut :** MVP terminé · **Cadre :** projet de BTS en cybersécurité, réalisé pendant la 2e année du cycle ingénieur · **Équipe :** [À COMPLÉTER] · **Code :** privé, présenté sur demande

**Technologies :** Java, Spring, cryptographie [À COMPLÉTER : bibliothèques, base de données]

**Contexte.** Les PKI sont au cœur de la confiance numérique : signature, authentification, échanges chiffrés, paiements. Je voulais comprendre tout leur écosystème, des algorithmes aux normes.

**Ce que j’ai fait**

- Conçu et développé un MVP de PKI en Java et Spring : [À COMPLÉTER : fonctions du MVP, par exemple autorité de certification, émission, révocation et vérification de certificats].
- Appliqué les normes de l’écosystème PKI : [À COMPLÉTER : X.509, RFC 5280… à confirmer].
- Relié trois disciplines : management de la sécurité des SI (MSSI), génie logiciel et R&D.

**Ce que j’ai appris.** [À COMPLÉTER : par exemple la gestion du cycle de vie des clés et des certificats]

**Liens :** README vitrine [À COMPLÉTER] · schéma d’architecture [À COMPLÉTER] · vidéo de démo [À COMPLÉTER]

### 3. Laboratoire SOC — supervision avec Wazuh, pfSense et Sysmon

**Statut :** [À COMPLÉTER] · **Cadre :** [À COMPLÉTER : école ou personnel]

**Technologies :** Wazuh, pfSense, Sysmon, VMware, VirtualBox

**Ce que j’ai fait**

- Installé un serveur Wazuh (SIEM et XDR) et un pare-feu pfSense.
- Déployé et rattaché des agents Wazuh aux machines du laboratoire.
- Enrichi la journalisation Windows avec Sysmon.
- Segmenté le réseau du laboratoire en VLAN, et sécurisé les accès SSH par la configuration.
- [À COMPLÉTER : scénarios détectés, par exemple force brute SSH, alertes, règles personnalisées]

**Prochaine étape.** Le mini cyber range, en conception, prolongera ce laboratoire.

**Liens :** schéma réseau [À COMPLÉTER] · captures du tableau de bord [À COMPLÉTER]

### 4. SmartMaterio — de PHP à Spring Boot et Angular

**Statut :** MVP terminé · **Cadre :** école, 2e année, 1er semestre · **Équipe :** [À COMPLÉTER]

**Technologies :** version 1 en PHP ; version 2 avec API REST Spring Boot, Angular 19 et MySQL

**Contexte.** [À COMPLÉTER : ce que gère l’application, et pour qui]

**Ce que j’ai fait**

- Développé une première version en PHP.
- Repris le projet avec une architecture séparée : API REST Spring Boot, front-end Angular 19, base MySQL.
- Amélioré le design et ajouté des fonctions : [À COMPLÉTER : lesquelles].

**Ce que j’ai appris.** Faire évoluer une première version vers une architecture séparée (API et front-end), plus facile à maintenir et à étendre.

**Liens :** code [À COMPLÉTER] · démo Docker [À COMPLÉTER]

## Autres projets

### EcoPoint — application Android de pointage

**MVP terminé** · école · Java, XML, Android Studio

Développé une application de pointage pour valider mes notions Android : structure du projet et organisation des dossiers, gestionnaire de paquets (Gradle), particularités de la plateforme. · Lien : [À COMPLÉTER]

### BookHouse

**Terminé** (fin du semestre dernier) · [À COMPLÉTER : sujet, technologies, lien]

### Gestion scolaire en ligne de commande

**Projet académique** · [À COMPLÉTER : langage]

Application en terminal qui automatise plusieurs tâches de gestion : examens, [À COMPLÉTER : autres tâches].

### discoveryOfCSS — exploration en Angular

**Projet d’exploration** · Angular, CSS

Approfondi CSS et la mise en page, et appris à cartographier la structure d’une page (schéma des composants et des blocs).

### Gestion de mes articles et de mes notes

**Projets personnels** · [À COMPLÉTER : technologies, par exemple SQLite, Spring, React]

Applications pour organiser mes articles et les notes que je prends.

### Scripts d’automatisation PowerShell

**Utilisés au quotidien** · PowerShell

Profil PowerShell (`$PROFILE`) avec mes propres scripts : automatisation des variables d’environnement, commande `mysqlite` qui simplifie l’appel à SQLite, [À COMPLÉTER : autres scripts].

### Scripts d’automatisation PKI

[À COMPLÉTER : langage, opérations automatisées, cadre]

### Projets d’exploration en IA

[À COMPLÉTER : sujets, outils, résultats]

### Site de présentation et de vente de voitures — mon premier projet web

HTML, CSS, JavaScript

Mon premier site, et ma découverte de la génération de code avec ChatGPT et d’autres outils d’IA. C’est le point de départ de ma façon actuelle de travailler avec l’IA (voir « Ma méthode de travail »).

### Mini cyber range — en conception

Un petit environnement isolé pour s’entraîner à l’attaque et à la défense. [À COMPLÉTER : composants prévus, par exemple machines vulnérables, Wazuh, pfSense, scénarios]

## Laboratoires et travaux pratiques en sécurité

- **Tests d’intrusion en environnement contrôlé** :
  - exploitation des vulnérabilités de DVWA : [À COMPLÉTER : lesquelles] ;
  - tests et validation d’intrusions sur Metasploitable avec Metasploit.
- **Rapports de tests d’intrusion** rédigés avec mon professeur.
- **Réseau** : segmentation en VLAN, sécurisation de SSH par la configuration.
- **Infrastructure** (1re année de BTS) : installation et mise à jour de matériel, tests d’architecture, partitionnement de disques, documentation.
- **Virtualisation** : VMware et VirtualBox, communication entre hyperviseurs.

> Tous mes tests d’intrusion sont réalisés en laboratoire ou dans un cadre autorisé.

## Compétences techniques

| Domaine | Utilisé en projet | Notions |
|---------|-------------------|---------|
| Langages | Java, JavaScript, TypeScript, PHP, SQL, HTML et CSS, XML (Android), PowerShell | Python [À COMPLÉTER : niveau] |
| Back-end | Spring Boot (API REST), Node.js | |
| Front-end | Angular 19, React 18, Tailwind CSS, Vite | |
| Mobile | Android Studio (Java, XML) | |
| Bases de données | MySQL, SQLite | |
| Sécurité offensive | Metasploit, DVWA, Metasploitable | |
| Sécurité défensive (SOC) | Wazuh, pfSense, Sysmon | |
| DevSecOps | GitHub Actions, Semgrep, CodeQL, Trivy, Gitleaks, OWASP ZAP, SBOM CycloneDX | OpenSSF Scorecard |
| Cryptographie | PKI et certificats (CyPKI) | |
| Infrastructure | Docker, VMware, VirtualBox, VLAN, SSH | OpenTofu |
| Tests | Vitest, React Testing Library | |
| Modélisation | UML (ArgoUML, Astah) | |
| Outils | Git, GitHub | |

## Normes, référentiels et gouvernance

| Référentiel | Ce que j’en ai fait | Niveau |
|-------------|---------------------|--------|
| EBIOS RM | Analyse de risques dans le cours de MSSI | Appliqué en projet académique |
| ISO/IEC 27001 et 27002 | Choix de mesures de sécurité dans cette analyse de risques | Notions appliquées |
| OWASP Top 10 | Je sais l’expliquer et le relier aux contrôles de Quizy (SAST, DAST) | Notions appliquées |
| RGPD | Principes de protection des données personnelles | Connaissance |
| Bonnes pratiques DevSecOps (SBOM, OpenSSF Scorecard, épinglage des dépendances) | Mises en place dans Quizy | Appliqué |
| Décisions d’architecture (ADR) et modèle de menaces | Rédigés pour Quizy | Appliqué |

**Mise en pratique : analyse de risques (cours de MSSI).** [À COMPLÉTER : système étudié, démarche, livrables]

## Formation

- **Cycle ingénieur** — [À COMPLÉTER : spécialité exacte] · ECPI Dakar · [À COMPLÉTER : années] · en fin de cycle
- **BTS** — [À COMPLÉTER : intitulé exact, école, années] · projet de fin de BTS : CyPKI

Cours marquants : management de la sécurité des SI (MSSI), génie logiciel, R&D [À COMPLÉTER : autres cours].

## Certifications, programmes et engagements

- **ACRC / AFP-PE (tests d’intrusion)** — cohorte 2026 de l’APSI-NE [À COMPLÉTER : nom complet] · cohorte terminée, **examen final le 24/12/2026**. Mets cette ligne à jour avec le résultat.
- **Octobre cyber 2026** : participation à des programmes [À COMPLÉTER : intitulé, organisateur].
- **Veille** : compétences cyber attendues en 2026, bonnes pratiques de sécurité.

## Ma méthode de travail

1. **Comprendre le besoin et le cadre** (normes, risques) avant de coder.
2. **Concevoir et modéliser** : cahier des charges, UML (ArgoUML, Astah), décisions documentées.
3. **Construire avec la sécurité dès la conception** : tests, contrôles automatisés, revue.
4. **Documenter et transmettre** : guides, procédures, journal des problèmes et des leçons.
5. **Capitaliser** : mes cheatsheets.

### L’IA dans mon travail

J’ai découvert la génération de code avec ChatGPT sur mon premier site web. Aujourd’hui, je l’utilise de façon encadrée. Sur Quizy, le développement est assisté par IA (Claude Code), mais le cahier des charges, l’architecture, la revue du code et les décisions sont les miens. Tout ce qui est livré passe par des tests et des contrôles de sécurité automatisés, et je sais expliquer et défendre chaque choix.

## Ressources que je partage

Mes cheatsheets : CSS, JavaScript, TypeScript, Java, administration système, expressions régulières, Python. [À COMPLÉTER : lien. Idée : un dépôt public `cheatsheets`.]

## Contact

E-mail : [À COMPLÉTER] · LinkedIn : [À COMPLÉTER] · GitHub : [github.com/Marc-Stj7](https://github.com/Marc-Stj7)

---

# Partie 3 — Content in English

## Marcel M. SOTODJI

**Information Security Engineer and Full-Stack Developer** — final year of engineering school, ECPI Dakar

> “Without standards, things drift.”

**Looking for an end-of-studies engineering internship** — [TO FILL: length, start date] · Dakar [TO FILL: mobility, remote work]

Email: [TO FILL] · LinkedIn: [TO FILL] · GitHub: [github.com/Marc-Stj7](https://github.com/Marc-Stj7) · Portfolio: [TO FILL]

## About me

I am completing my engineering degree at ECPI Dakar, after a path focused on information security. My guiding thread: building systems that are secure and standards-compliant, because without a framework, every system ends up drifting.

I connect three worlds:

- **governance**: risk analysis with EBIOS RM, ISO 27001 and 27002, OWASP;
- **security operations**: a SOC lab with Wazuh, penetration testing in controlled environments, PKI;
- **software development**: Java and Spring Boot, Angular, React, Node.js, Android.

I document what I build: requirements, UML models, architecture decisions, procedures. I approach my work with a philosopher’s mindset: understand the why before the how.

## What I am looking for

- An **end-of-studies engineering internship** in information security, DevSecOps, governance and compliance, or secure development.
- Organisations where rigour matters: **financial institutions (central and commercial banks), fintechs, IT services companies**, and any team that wants me on a project.

## Areas of expertise

| Area | What I can do | Evidence |
|------|---------------|----------|
| Governance, risk and compliance | Risk analysis (EBIOS RM), ISO 27001 and 27002 controls, risk register, threat model, procedures | Risk analysis in my information security management course; Quizy documentation (31 risks, threat model, runbooks) |
| Information security and DevSecOps | Secure CI/CD pipeline, SOC-style monitoring, hardening, network segmentation | Quizy (SAST, SCA, secrets, DAST, SBOM); Wazuh, pfSense and Sysmon lab; VLANs; SSH |
| Penetration testing | Exploitation in lab environments, report writing | DVWA, Metasploitable; reports written with my teacher; ACRC / AFP-PE training |
| Full-stack development | REST APIs with Spring Boot, Angular and React front ends, Node.js, Android, databases | SmartMaterio, Quizy, CyPKI, EcoPoint |
| Data and AI (exploration) | Exploration projects, supervised AI-assisted development | [TO FILL: AI projects]; Quizy |

## Featured projects

### 1. Quizy — quiz and mock-exam platform and command-line tool

**Status:** version 2.0.0 delivered and deployed; further work in progress · **Context:** academic and personal · **Period:** since November 2026 · **Team:** solo

**Technologies:** React 18, Vite 7, Tailwind CSS 4, Node.js (`qz` CLI), Vitest, GitHub Actions, Docker and nginx, OpenTofu

**Background.** I needed to organise my revision, including for the CEH, with a real system rather than a simple quiz feature: questions organised by domain, course and section, mock exams faithful to the real exam, and tracking of my weak points.

**What I did**

- Designed a web application and a command-line tool that share the same business rules:
  - weighted, reproducible mock-exam draws based on the official blueprint;
  - an overall exam timer;
  - a mastery matrix (“mastered”, “lucky guess”, “confusion”, “gap”) and a readiness index.
- Wrote the full documentation: requirements, functional specifications (81 business rules), architecture document (30 recorded decisions), user guide, import and export formats.
- Set up a DevSecOps CI/CD pipeline:
  - static analysis of code (Semgrep, CodeQL) and dependencies (npm audit, Trivy);
  - secret detection (Gitleaks), infrastructure-as-code checks, dynamic testing (OWASP ZAP);
  - software bill of materials (CycloneDX SBOM), OpenSSF Scorecard, actions pinned by commit hash.
- Wrote a threat model, a register of 31 risks, incident runbooks and playbooks.
- Wrote 276 automated tests, for about 96% coverage.
- Built a bank of 95 CEH 312-50 questions aligned with the official blueprint, plus 120 development and general-knowledge questions.
- Kept a log of problems met: symptom, cause, fix, lesson.

**Result.** Version 2.0.0 deployed on GitHub Pages and as a container. Accessibility: keyboard, AA contrast, light and dark themes.

**What I learned.** How to secure the software supply chain (a compromised CI action can break or poison a project), and how to use documentation as a decision tool.

**Use of AI.** AI-assisted development (Claude Code). The requirements, architecture, code review and decisions are mine.

**Links:** [code](https://github.com/Marc-Stj7/quizy-platform) · demo [TO FILL: check https://marc-stj7.github.io/quizy-platform/] · screenshots [TO FILL]

### 2. CyPKI — public key infrastructure

**Status:** MVP completed · **Context:** cybersecurity BTS (two-year technical diploma) project, carried out during the second year of my engineering cycle · **Team:** [TO FILL] · **Code:** private, shown on request

**Technologies:** Java, Spring, cryptography [TO FILL: libraries, database]

**Background.** PKIs are at the heart of digital trust: signatures, authentication, encrypted exchanges, payments. I wanted to understand the whole ecosystem, from algorithms to standards.

**What I did**

- Designed and built a PKI MVP in Java and Spring: [TO FILL: MVP features, for example certificate authority, certificate issuance, revocation and verification].
- Applied the standards of the PKI ecosystem: [TO FILL: X.509, RFC 5280… to confirm].
- Connected three disciplines: information security management, software engineering, and R&D.

**What I learned.** [TO FILL: for example key and certificate lifecycle management]

**Links:** showcase README [TO FILL] · architecture diagram [TO FILL] · demo video [TO FILL]

### 3. SOC lab — monitoring with Wazuh, pfSense and Sysmon

**Status:** [TO FILL] · **Context:** [TO FILL: school or personal]

**Technologies:** Wazuh, pfSense, Sysmon, VMware, VirtualBox

**What I did**

- Installed a Wazuh server (SIEM and XDR) and a pfSense firewall.
- Deployed Wazuh agents and enrolled the lab machines.
- Enriched Windows logging with Sysmon.
- Segmented the lab network into VLANs and secured SSH access through configuration.
- [TO FILL: detected scenarios, for example SSH brute force, alerts, custom rules]

**Next step.** The mini cyber range, currently being designed, will extend this lab.

**Links:** network diagram [TO FILL] · dashboard screenshots [TO FILL]

### 4. SmartMaterio — from PHP to Spring Boot and Angular

**Status:** MVP completed · **Context:** school, second year, first semester · **Team:** [TO FILL]

**Technologies:** version 1 in PHP; version 2 with a Spring Boot REST API, Angular 19 and MySQL

**Background.** [TO FILL: what the application manages, and for whom]

**What I did**

- Built a first version in PHP.
- Rebuilt the project with a separate architecture: Spring Boot REST API, Angular 19 front end, MySQL database.
- Improved the design and added features: [TO FILL: which ones].

**What I learned.** How to move a first version to a separate architecture (API and front end) that is easier to maintain and extend.

**Links:** code [TO FILL] · Docker demo [TO FILL]

## Other projects

### EcoPoint — Android attendance app

**MVP completed** · school · Java, XML, Android Studio

Built an attendance (clock-in) app to consolidate my Android knowledge: project structure and folder organisation, package manager (Gradle), platform specifics. · Link: [TO FILL]

### BookHouse

**Completed** (end of last semester) · [TO FILL: subject, technologies, link]

### School management from the command line

**Academic project** · [TO FILL: language]

A terminal application that automates several management tasks: exams, [TO FILL: other tasks].

### discoveryOfCSS — exploration with Angular

**Exploration project** · Angular, CSS

Deepened my CSS and layout skills, and learned to map the structure of a page (diagram of components and blocks).

### Managing my articles and notes

**Personal projects** · [TO FILL: technologies, for example SQLite, Spring, React]

Applications to organise my articles and the notes I take.

### PowerShell automation scripts

**Used daily** · PowerShell

A PowerShell profile (`$PROFILE`) with my own scripts: environment variable automation, a `mysqlite` command that simplifies calls to SQLite, [TO FILL: other scripts].

### PKI automation scripts

[TO FILL: language, automated operations, context]

### AI exploration projects

[TO FILL: topics, tools, results]

### Car showcase and sales website — my first web project

HTML, CSS, JavaScript

My first website, and my first experience of code generation with ChatGPT and other AI tools. It was the starting point of how I work with AI today (see “How I work”).

### Mini cyber range — being designed

A small isolated environment to practise attack and defence. [TO FILL: planned components, for example vulnerable machines, Wazuh, pfSense, scenarios]

## Security labs and hands-on work

- **Penetration testing in controlled environments**:
  - exploited DVWA vulnerabilities: [TO FILL: which ones];
  - tested and validated intrusions on Metasploitable with Metasploit.
- **Penetration test reports** written with my teacher.
- **Networking**: VLAN segmentation, SSH hardening through configuration.
- **Infrastructure** (first year of BTS): hardware installation and updates, architecture testing, disk partitioning, documentation.
- **Virtualisation**: VMware and VirtualBox, communication between hypervisors.

> All my penetration tests are carried out in lab environments or with authorisation.

## Technical skills

| Area | Used in projects | Basic knowledge |
|------|------------------|-----------------|
| Languages | Java, JavaScript, TypeScript, PHP, SQL, HTML and CSS, XML (Android), PowerShell | Python [TO FILL: level] |
| Back end | Spring Boot (REST APIs), Node.js | |
| Front end | Angular 19, React 18, Tailwind CSS, Vite | |
| Mobile | Android Studio (Java, XML) | |
| Databases | MySQL, SQLite | |
| Offensive security | Metasploit, DVWA, Metasploitable | |
| Defensive security (SOC) | Wazuh, pfSense, Sysmon | |
| DevSecOps | GitHub Actions, Semgrep, CodeQL, Trivy, Gitleaks, OWASP ZAP, CycloneDX SBOM | OpenSSF Scorecard |
| Cryptography | PKI and certificates (CyPKI) | |
| Infrastructure | Docker, VMware, VirtualBox, VLANs, SSH | OpenTofu |
| Testing | Vitest, React Testing Library | |
| Modelling | UML (ArgoUML, Astah) | |
| Tools | Git, GitHub | |

## Standards, frameworks and governance

| Framework | What I did with it | Level |
|-----------|--------------------|-------|
| EBIOS RM | Risk analysis in my information security management course | Applied in an academic project |
| ISO/IEC 27001 and 27002 | Selection of security controls in that risk analysis | Basic knowledge, applied |
| OWASP Top 10 | I can explain it and link it to Quizy’s checks (SAST, DAST) | Basic knowledge, applied |
| GDPR | Personal data protection principles | Knowledge |
| DevSecOps good practices (SBOM, OpenSSF Scorecard, dependency pinning) | Implemented in Quizy | Applied |
| Architecture decision records (ADR) and threat modelling | Written for Quizy | Applied |

**In practice: risk analysis (information security management course).** [TO FILL: system studied, approach, deliverables]

## Education

- **Engineering degree** — [TO FILL: exact specialisation] · ECPI Dakar · [TO FILL: years] · final year
- **BTS** — [TO FILL: exact title, school, years] · final project: CyPKI

Key courses: information security management, software engineering, R&D [TO FILL: other courses].

## Certifications, programmes and involvement

- **ACRC / AFP-PE (penetration testing)** — APSI-NE 2026 cohort [TO FILL: full name] · cohort completed, **final exam on 24 December 2026**. Update this line with the result.
- **Cyber October 2026**: took part in programmes [TO FILL: title, organiser].
- **Ongoing learning**: cyber skills needed in 2026, security good practices.

## How I work

1. **Understand the need and the framework** (standards, risks) before coding.
2. **Design and model**: requirements, UML (ArgoUML, Astah), recorded decisions.
3. **Build with security by design**: tests, automated checks, review.
4. **Document and share**: guides, procedures, a log of problems and lessons.
5. **Build up knowledge**: my cheat sheets.

### AI in my work

I discovered code generation with ChatGPT on my first website. Today I use AI in a supervised way. On Quizy, development is AI-assisted (Claude Code), but the requirements, architecture, code review and decisions are mine. Everything delivered goes through automated tests and security checks, and I can explain and defend every choice.

## Resources I share

My cheat sheets: CSS, JavaScript, TypeScript, Java, system administration, regular expressions, Python. [TO FILL: link. Idea: a public `cheatsheets` repository.]

## Contact

Email: [TO FILL] · LinkedIn: [TO FILL] · GitHub: [github.com/Marc-Stj7](https://github.com/Marc-Stj7)

---

# Partie 4 — Liste de contrôle avant publication

- [ ] Plus aucun `[À COMPLÉTER]` ni `[TO FILL]` (fais une recherche dans le fichier).
- [ ] Chaque lien ouvert et vérifié, dont la démo de Quizy.
- [ ] Une capture ou un schéma pour chacun des 4 projets phares.
- [ ] `gitleaks git --redact` passé sur chaque dépôt avant de le rendre public.
- [ ] Aucune clé, aucun certificat ni `.env` dans les dépôts, surtout pour CyPKI.
- [ ] Aucune donnée personnelle sensible : date de naissance, adresse, pièce d’identité.
- [ ] Aucun nom de tiers sans son accord, aucun logo d’institution.
- [ ] Ligne ACRC / AFP-PE mise à jour après le 24/12/2026.
- [ ] Versions française et anglaise relues : mêmes informations, mêmes chiffres.
- [ ] Relecture par une autre personne (professeur, camarade).
- [ ] Affichage testé sur téléphone.
- [ ] Pour chaque projet phare, une présentation orale de 2 minutes préparée, sans notes.

# Partie 5 — Ordre de travail et mise à jour

**Ordre recommandé**

1. Remplir les `[À COMPLÉTER]` en commençant par les 4 projets phares.
2. Faire les captures et les schémas (UML, schéma réseau du laboratoire SOC).
3. Nettoyer et publier 2 ou 3 dépôts : SmartMaterio, EcoPoint, tes cheatsheets. Écrire le README vitrine de CyPKI.
4. Créer le README de profil GitHub (dépôt `Marc-Stj7/Marc-Stj7`) et épingler les dépôts phares.
5. Monter le site GitHub Pages en français et en anglais.
6. Tirer un PDF de 2 à 3 pages pour les candidatures.
7. Mettre LinkedIn en cohérence.

**Mise à jour**

- À chaque projet terminé, à chaque certification obtenue, à chaque nouveau statut.
- Une relecture par mois : liens, statuts, chiffres.
- Après le 24/12/2026 : résultat de l’examen ACRC / AFP-PE.
