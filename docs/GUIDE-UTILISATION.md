# 🧭 Guide d'utilisation et charte UX / UI

> **Projet :** React Quiz · **Responsable :** Mickael · **Relecteur :** Marcel
> **Version :** 2.2 (30/11/2026) — charte UX / UI de la v1 reprise (palette Nextmux, typographie, microcopie au tutoiement, responsive), raccourcis fusionnés, état d'implémentation
> 2.1 (29/11/2026) — examens et examens blancs, indice de préparation
> 2.0 (29/11/2026) — ciblage par taxonomie, profils, rappel actif, « Je n'en savais rien », bilinguisme, révision ciblée
> **Pour qui :** apprenants, enseignants et formateurs (§1 à §6) ; Mickael et Marcel pour la charte d'interface (§7). La ligne de commande **Quizy** (`qz`) est décrite dans [CLI.md](CLI.md).
> **Documents liés :** [DAF](DAF.md) · [Wireframes](WIREFRAMES.md) · [Formats d'import / export](FORMATS-IMPORT-EXPORT.md)

> **État d'implémentation (v2.0).** L'application web reprend l'interface de la v1 : choix d'une catégorie (dont CEH), réglages, présentations *Interactif* et *Lecture puis réponse*, correction immédiate ou à la fin, tranches et pauses, import / export, meilleurs scores. Elle y ajoute la page **Examens** : fiche d'examen, couverture de la banque, examens blancs dans le navigateur avec « Je n'en savais rien », « À revoir », matrice de maîtrise et indice de préparation. Le reste de ce guide décrit la **cible de la phase 2** (v2.x) : ciblage par taxonomie et mots-clés, profils, rappel actif avec saisie, bascule EN / FR, historique, exports filtrés, Markdown et PDF. Côté ligne de commande, `qz --help` liste les commandes livrées ; [CLI.md](CLI.md) décrit aussi celles à venir.

---

## 1. Lancer un quiz en 3 étapes

### Étape 1 — Ciblage
1. Choisissez un **domaine**, puis un **cours**, puis une **œuvre** (le nombre de questions disponibles s'affiche à chaque niveau).
2. Gardez toutes les **sections** ou cochez seulement celles à travailler.
3. Filtrez facultativement par **mots-clés** : *au moins un* ou *tous*.

Autres sources : **Importer un fichier** (JSON ou CSV) ou **Rejouer un paquet de révision** exporté plus tôt.

### Étape 2 — Paramétrage
Choisissez un **profil**, puis ajustez si besoin :

| Réglage | Choix | Conseil |
|---------|-------|---------|
| Langue | EN · FR · EN+FR | EN+FR pour apprendre le vocabulaire technique dans les deux langues |
| Nombre de questions | 10 · 20 · 50 · 100 · Toutes · Personnalisé | 20 pour une séance courte |
| Présentation | Interactif · Rappel actif | Rappel actif pour mémoriser, Interactif pour s'entraîner à l'examen |
| Correction | Immédiate · À la fin | Immédiate pour apprendre, À la fin pour se mettre en condition |
| Chronométrage | Aucun · Par question · Global | Global pour simuler un examen |
| Tranches | Aucune · 10 · 20 · 25 | 20 au-delà de 40 questions |
| Seuil | 0 à 100 % | 50 % par défaut ; celui de l'examen visé sinon |
| Mots-clés | Après la réponse · Toujours · Jamais | « Jamais » en examen blanc |

### Étape 3 — Résumé et lancement
Le résumé rappelle la sélection, les modes, le nombre de tranches, le seuil et la **durée estimée**. Cliquez sur **Commencer**.

---

## 2. Réglages conseillés par usage

| Usage | Profil | Réglages clés |
|-------|--------|---------------|
| Découvrir une notion | *Révision guidée* | Correction immédiate, sans chrono, mots-clés toujours visibles, EN+FR |
| Mémoriser durablement | *Rappel actif* | Rappel actif avec réponse de tête, correction immédiate, sans chrono |
| Réviser avant un contrôle (scolaire) | *Rappel actif* puis *Examen blanc* | 20 questions, tranches de 20, seuil 50 % |
| Préparer une certification (CEH, CCNA…) | Examens blancs **entraînement**, puis **stricts** (§4) | Blueprint de l'examen, chrono à l'allure réelle, correction à la fin, seuil et langue de l'examen |
| Simulation stricte | Examen blanc **strict** complet (ex. *CEH — Examen blanc complet*) | Nombre réel de questions, durée réelle, règles de l'examen |
| Combler ses lacunes | Paquet de révision | Rejouer « Erreurs + Je n'en savais rien » en rappel actif |
| Évaluer une classe (phase 3) | Quiz programmé | Correction à la fin, visibilité *score seul* ou *différée*, fenêtre fixe |

---

## 3. Pendant le quiz

### 3.1 Ce que voit l'apprenant

```
┌────────────────────────────────────────────────────────────────────┐
│ CEH 312-50 · M03 Scan de réseaux          Tranche 1/2 · Q 4/20      │
│ ▓▓▓▓▓░░░░░░░░░░░░░░░                              ⏱ 18:42   [EN|FR] │
├────────────────────────────────────────────────────────────────────┤
│ Que fait l'option Nmap `-sS` ?                                     │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ A  Scan TCP connect complet                                  │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ B  Scan SYN semi-ouvert : la poignée de main… ◀ sélectionnée │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ C  Scan des ports UDP                                        │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ D  Ping ICMP sans scan de ports                              │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  ☐ Je n'en savais rien (U)        ⚑ À revoir (F)       [ Valider ] │
├────────────────────────────────────────────────────────────────────┤
│ #nmap  #syn-scan                       horodatage · 11:12:04       │
└────────────────────────────────────────────────────────────────────┘
```

Le **mode Focus** masque l'en-tête du site, le pied de page et tout ce qui n'aide pas à répondre.

### 3.2 Raccourcis clavier

| Touche | Action | Disponible |
|--------|--------|------------|
| `1` à `4` (ou `A` à `D`) | Choisir une proposition | Quiz · Examens |
| `Espace` / `Entrée` | Afficher les propositions (présentation « Lecture puis réponse ») | Quiz |
| `Entrée` | Question suivante après la réponse ; en examen blanc, valider puis avancer | Quiz · Examens |
| `Tab` / `Maj + Tab` | Passer d'un élément à l'autre | Partout |
| `Échap` | Fermer une fenêtre ou une bulle ; sinon demander à quitter | Quiz · Examens |
| `U` | Cocher / décocher « Je n'en savais rien » | Examens |
| `F` | Marquer « À revoir » (correction à la fin, si l'examen l'autorise) | Examens |
| `←` `→` | Question précédente / suivante (si le retour arrière est autorisé) | Examens |
| `R` | Afficher les propositions (rappel actif avec saisie) | Phase 2 |
| `L` | Basculer EN / FR / EN+FR | Phase 2 |
| `K` | Ouvrir les définitions des mots-clés de la question | Phase 2 |
| `G` | Grille des questions (examen blanc) | Phase 2 (en v2.0, la grille est toujours visible et se clique) |
| `T` | Terminer l'examen blanc (confirmation) | Phase 2 |

Les raccourcis ne se déclenchent pas pendant une saisie (champ de texte, réponse de tête), ni avec `Ctrl`, `Alt` ou `Cmd`. `Entrée` et `Espace` gardent leur rôle normal sur un bouton ou un lien qui a le focus.

### 3.3 Rappel actif
1. Lisez l'énoncé. Formulez la réponse **avant** de voir les propositions ; tapez-la si vous voulez.
2. `R` affiche les propositions. Votre réponse de tête est figée.
3. Choisissez, cochez « Je n'en savais rien » si votre réponse était un pari, validez.

### 3.4 « Je n'en savais rien » : à quoi ça sert ?
Une bonne réponse trouvée au hasard n'est pas un acquis. Cocher la case **ne change pas le score** mais classe la réponse dans la bonne case de la matrice :

| | Case non cochée | Case cochée |
|---|---|---|
| **Juste** | ✅ Maîtrisé | 🍀 Réussi par chance — à revoir |
| **Faux** | 🔀 Confusion — relire l'explication | 🕳️ Lacune — apprendre la notion |

Soyez honnête avec la case : c'est elle qui rend le paquet de révision utile.

### 3.5 Tranches et pauses
À la fin d'une tranche :
- en correction à la fin, un **bilan** liste les questions *À revoir* et *sans réponse* ; « Clôturer la tranche » fige les réponses ;
- vous pouvez **prendre une pause** (10 minutes au plus, reprise automatique) ou **continuer**. Les chronos s'arrêtent pendant la pause.

---

## 4. Préparer un examen

La page **Examens** (ou `qz simu-exam` en ligne de commande) sert à préparer une épreuve réelle.

### 4.1 La fiche d'examen
Pour chaque examen : nombre de questions, durée, seuil, **allure** (temps moyen par question), langues, règles (retour arrière, marque « À revoir », pauses) et **couverture de la banque**. Si la banque ne contient pas assez de questions pour un groupe du blueprint, la fiche le signale ; l'examen blanc est alors réduit, et vous en êtes prévenu avant de commencer.

### 4.2 Strict ou entraînement ?

| | Entraînement | Strict |
|---|---|---|
| Quand | Les premières semaines | Les deux dernières semaines |
| Tranches et pauses | Oui | Seulement si l'examen réel en a |
| Langue | Au choix, bascule libre | Celle de l'examen |
| Mots-clés | Après la réponse | Jamais pendant l'épreuve |
| Correction | À la fin (ou immédiate) | À la fin |

### 4.3 Plan conseillé (exemple : 4 semaines avant un CEH)

| Semaine | Activité |
|---------|----------|
| 1 | Révision guidée section par section ; un premier **demi-examen d'entraînement** pour situer son niveau |
| 2 | Paquets de révision « Erreurs + Je n'en savais rien » en rappel actif ; un demi-examen par semaine |
| 3 | **Examen blanc strict complet** ; travail ciblé sur les groupes du blueprint sous le seuil |
| 4 | Deux examens blancs stricts ; viser l'indice **Prêt** sur les 3 derniers |

### 4.4 L'indice de préparation
Calculé sur vos 3 derniers examens blancs d'un même examen : **Prêt** (moyenne ≥ seuil + 5 points et aucun groupe du blueprint très en dessous), **Presque prêt** (moyenne ≥ seuil), **Pas encore prêt**. C'est une indication d'entraînement, pas une prédiction officielle : les vraies questions d'examen sont différentes de celles de la banque.

### 4.5 Rejouer le même examen blanc qu'un camarade
Avec la même **graine** (`--seed 42` en ligne de commande) et la même version de la banque, deux personnes reçoivent exactement les mêmes questions, dans le même ordre : pratique pour comparer ses résultats en groupe de révision.

---

## 5. Après le quiz

### 5.1 Lire son résultat
- **Verdict** Réussi / Non réussi selon le seuil.
- **Matrice de maîtrise** (§3.4).
- **Par section**, **par mot-clé** et, pour un examen blanc, **par groupe du blueprint** : ce qui est sous le seuil est signalé « à retravailler ».
- **Correction** filtrable : toutes, erreurs, « Je n'en savais rien », à revoir, par quadrant.

### 5.2 Exporter
| Je veux… | Filtre | Format |
|----------|--------|--------|
| Garder une trace complète | Tout | Résultats JSON |
| Analyser dans un tableur | Tout | Résultats CSV |
| Rejouer mes points faibles | Erreurs + Je n'en savais rien | Questions JSON (paquet de révision) |
| Imprimer une fiche | Erreurs + Je n'en savais rien | Markdown ou PDF |
| Revoir ce que j'avais marqué | À revoir | Questions JSON ou Markdown |

### 5.3 La boucle de révision conseillée
```
 Examen blanc ─▶ Paquet « Erreurs + Je n'en savais rien » ─▶ Rappel actif
       ▲                                                         │
       └──────────── quelques jours plus tard ◀──────────────────┘
```

### 5.4 Historique
La page **Historique** garde vos 50 dernières sessions sur ce navigateur. Elles ne sont envoyées nulle part ; changer de navigateur ou effacer les données du site les supprime. Exportez en JSON ce que vous voulez conserver.

---

## 6. Pour les enseignants et formateurs (phases 1-2)

1. Créez la structure et les questions avec Quizy (`qz`) ou un tableur (CSV v2, voir [Formats §4](FORMATS-IMPORT-EXPORT.md#4-questions--csv-v2)).
2. Validez : `qz validate mon-quiz.csv`.
3. Distribuez le fichier ; les apprenants l'importent (étape 1, « Importer un fichier »). Pour une épreuve commune, décrivez un examen et un examen blanc, et donnez une **graine** : tout le monde aura le même sujet.
4. Demandez l'export **Résultats JSON** ; consultez-le avec « Consulter un résultat exporté » (page Scores) ou `qz results show`. Le verdict est recalculé : un fichier retouché ne peut pas afficher un faux « Réussi ».

En phase 3, la plateforme remplace ces échanges de fichiers par des quiz programmés et des liens d'accès.

---

## 7. Charte UX / UI (pour l'équipe)

Cette partie reprend la charte de la v1 (partie B), complétée pour les états de la v2. Elle s'applique à toute nouvelle interface.

### 7.1 Principes

| Principe | Application concrète |
|----------|---------------------|
| **Une action principale par écran** | Un seul bouton plein (couleur principale) par écran : *Commencer*, *Suivant*, *Reprendre*. Les autres sont des boutons secondaires (contour). |
| **Une question, une décision** | Pendant une question, seuls la progression, le minuteur, l'énoncé et les propositions sont visibles. Pas de menu. Les métadonnées (horodatage, mots-clés, section) sont discrètes, en bas. |
| **Valeurs par défaut utiles** | Un joueur peut lancer un quiz en **un clic** après avoir choisi une catégorie. |
| **Retour immédiat** | Toute action produit un changement visible en moins de 100 ms (sélection, couleur, message). |
| **Feedback non punitif mais précis** | On dit ce qui est juste et pourquoi, sans jugement (§7.6). |
| **Jamais de surprise** | Le résumé avant le lancement dit exactement ce qui va se passer (nombre de questions, tranches, durée). |
| **Pas de perte involontaire** | Quitter une partie demande une confirmation. |
| **L'état se lit sans la couleur** | Chaque état a une couleur **et** une icône **et** un texte. |
| **Le clavier d'abord** | Tout se fait au clavier (§3.2) ; le focus est toujours visible. |

### 7.2 Hiérarchie visuelle d'une question

```
Priorité 1 : l'énoncé         → 1,25 rem à 1,5 rem, gras, centré dans une carte
Priorité 2 : les propositions → 1 rem, zones cliquables d'au moins 48 px de haut
Priorité 3 : minuteur         → visible mais discret, devient orange puis rouge
Priorité 4 : progression      → texte petit + barre fine
Priorité 5 : métadonnées      → horodatage, mots-clés, section : petit texte en bas de carte
```

### 7.3 Couleurs et états (palette Nextmux)

La palette reprend l'identité Nextmux (DAT ADR-11) : un **vert sapin très profond** et un **turquoise émeraude**, sur des fonds gris-vert très doux. Les valeurs sont des variables CSS dans `src/styles/global.css`, utilisées par les classes Tailwind (`bg-surface`, `text-ink`, `bg-accent-strong`…).

| Rôle | Variable | Clair | Sombre | Usage |
|------|----------|-------|--------|-------|
| Accent graphique | `--accent` | `#34867e` | `#5dd4c4` | Barres de progression, bordures de sélection, anneau de focus |
| Accent texte / bouton plein | `--accent-strong` | `#256a63` | `#5dd4c4` | Bouton d'action principale, liens, sélection |
| Accent survol | `--accent-hover` | `#1d5853` | `#a6e7de` | Survol du bouton principal |
| Accent doux | `--accent-soft` | `#a6e7de` | `#134b48` | Fond d'une option choisie, badges |
| Encre | `--ink` | `#0b0f13` | `#e8f1ef` | Titres et textes principaux |
| Encre douce | `--ink-soft` | `#404448` | `#c5d3d0` | Paragraphes |
| Texte secondaire | `--muted` | `#6b728c` | `#9fb5b1` | Légendes, métadonnées |
| Fond de page | `--surface` | `#f8faf9` | `#052425` | Page |
| Carte | `--raised` | `#ffffff` | `#0a3133` | Cartes, propositions |
| Encadré | `--wash` | `#eff2f0` | `#0d3a3c` | Résumé, sections alternées |
| Bordure | `--border` | `rgba(5, 36, 37, 0.14)` | `rgba(166, 231, 222, 0.16)` | Séparateurs fins |
| Succès | `--success` | `#15803d` | `#4ade80` | Bonne réponse, « Réussi » |
| Erreur | `--error` | `#b91c1c` | `#f87171` | Mauvaise réponse, « Non réussi » |
| Avertissement | `--warning` | `#b45309` | `#fbbf24` | Minuteur ≤ 10 s, temps écoulé |
| Information | `--info` | `#1d4ed8` | `#93c5fd` | « Réponse enregistrée » (correction à la fin) |

Les états ajoutés par la v2 réutilisent ces variables : une seule palette à maintenir.

| État | Variable | Toujours accompagné de |
|------|----------|------------------------|
| Bonne réponse, « Réussi », ✅ Maîtrisé | `--success` | Icône ✓ et le mot « Correct » |
| Mauvaise réponse, « Non réussi », 🔀 Confusion | `--error` | Icône ✗ et « Incorrect » |
| « Je n'en savais rien », 🍀 Réussi par chance, 🕳️ Lacune, chrono global < 5 min | `--warning` | Icône ? et le libellé |
| « À revoir » | Contour `--warning` | Icône ⚑ |
| Sélection non validée, focus, progression | `--accent` | Contour épais |

- **Dégradé de titre** (`text-gradient-brand`) : `#052425 → #34867e → #256a63` en thème clair, `#a6e7de → #5dd4c4 → #34867e` en thème sombre. Il sert pour le titre de l'accueil, le logo et le score final.
- **Dégradé de bandeau** (`bg-gradient-band`) : `#052425 → #052425 → #34867e`, pour le liseré de l'en-tête et l'écran de pause.
- Le turquoise `#34867e` n'atteint que 4,3 : 1 avec du blanc : il sert aux éléments graphiques (≥ 3 : 1). Les textes et boutons pleins utilisent `#256a63` (6,3 : 1).
- La couleur n'est **jamais le seul indicateur** : chaque état a aussi une icône (✅ ❌ ⏱ ? ⚑) et un texte.
- Contraste minimum **4,5 : 1** pour le texte et **3 : 1** pour les contours (WCAG AA), dans les deux thèmes.
- **Thème** : le joueur choisit *Clair*, *Sombre* ou *Système* dans l'en-tête. *Système* (par défaut) suit le réglage de l'appareil (`prefers-color-scheme`). Le choix est mémorisé dans le navigateur.

#### Typographie

- Police **Manrope** (variable, graisses 300 à 700), hébergée avec l'application : aucune requête vers un service de polices externe. Les minuteurs utilisent une police à chasse fixe, et les nombres des chiffres tabulaires.
- Échelle (Tailwind) : titre *hero* 2,85 rem / 1,1 / −0,035 em ; `text-4xl` 2,25 rem ; `text-3xl` 1,875 rem ; `text-2xl` 1,5 rem ; `text-xl` 1,25 rem ; `text-lg` 1,125 rem ; `text-base` 1 rem ; `text-sm` 0,875 rem ; `text-xs` 0,75 rem avec un espacement de +0,05 em (badges). Les titres utilisent `tracking-tight` (−0,025 em).
- Arrondis : 8 px (boutons), 12 px (propositions), 16 px (cartes), 24 px (énoncé, fenêtres). Flou de verre (`backdrop-blur`) de 8 à 12 px pour l'en-tête collant, la barre d'actions et le fond des fenêtres.

### 7.4 Animations

- Durées courtes : **150 à 250 ms**. Rien ne bouge sans raison, et aucune animation ne bloque une action.
- Respect de `prefers-reduced-motion` : les transitions sont désactivées.

### 7.5 Accessibilité

- Tous les éléments sont atteignables au clavier, avec un focus **visible**.
- Propositions : des `<button>` dans un groupe qui a un `aria-label` (« Propositions de réponse ») quand un clic vaut réponse ; un groupe de boutons radio (`role="radiogroup"`, navigation aux flèches) quand il faut sélectionner puis valider.
- Le minuteur a `role="timer"`. Le chrono global est annoncé à 5 minutes et à 1 minute de la fin, pas à chaque seconde.
- Les messages de correction sont annoncés par une zone `aria-live="polite"`.
- La fenêtre de confirmation piège le focus et se ferme avec `Échap`.
- Langue du contenu déclarée (`lang="en"` / `lang="fr"`) sur chaque bloc, pour une prononciation correcte.
- Cibles tactiles d'au moins 44 × 44 px (48 px de haut pour les propositions).

### 7.6 Rédaction (microcopie)

| Situation | ✅ À écrire | ❌ À éviter |
|-----------|------------|------------|
| Bouton d'action | « Commencer le quiz » | « OK », « Valider » |
| Chargement impossible | « Impossible de charger les questions. Réessayer » | « Erreur 404 » |
| Mauvaise réponse | « Incorrect. La bonne réponse est B. » + explication | « Raté ! », « Faux ! » |
| Lacune | « Notion à apprendre : relis l'explication et les mots-clés. » | « Tu ne sais pas. » |
| Non réussi | « 46 % — seuil : 50 %. Sections à retravailler : M03, M15. Continue tes efforts. » | « Échec », « Nul » |
| Temps écoulé | « Temps écoulé. Ta sélection a été enregistrée. » | « Trop lent » |
| Import refusé (CSV v1) | « Ligne 7 : bonne_reponse doit valoir A, B, C ou D. » | « Fichier invalide » |
| Import refusé (CSV v2) | « Ligne 9 : la colonne correct vaut « 2 » ; utilise A, B, C ou D. » | « Fichier invalide » |

Le ton est **bienveillant**, au **tutoiement** pour le joueur dans l'interface, et les messages d'erreur disent **quoi faire**. La documentation, elle, vouvoie le lecteur.

### 7.7 Responsive

| Largeur | Disposition |
|---------|-------------|
| < 640 px | 1 colonne, propositions empilées, boutons pleine largeur |
| 640 à 1024 px | Propositions sur 2 colonnes |
| > 1024 px | Contenu centré, largeur maximale de 880 px |
