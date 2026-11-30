# 🖼️ Wireframes — React Quiz

> Maquettes fil de fer (basse fidélité) présentées en Markdown. Elles fixent la **disposition** et le **contenu** des écrans, pas le style graphique final (voir la [charte UX / UI](GUIDE-UTILISATION.md#7-charte-ux--ui-pour-léquipe)).
> **Responsable :** Mickael · **Relecteur :** Marcel · **Version :** 1.2 (30/11/2026) — note sur les écrans v2

> **v2 :** ces écrans sont ceux de l'interface v1, reprise en v2.0 ; l'écran 1 propose en plus la catégorie CEH. La page **Examens** (fiche d'examen, examens blancs) est maquettée avec la Pull Request qui l'ajoute. Les écrans de la phase 2 (ciblage par taxonomie, rappel actif avec saisie, bascule EN / FR, historique) le seront au début de cette phase ; le [guide d'utilisation §3.1](GUIDE-UTILISATION.md#31-ce-que-voit-lapprenant) en donne déjà un aperçu.

**Légende :** `[ Bouton ]` action principale · `[ bouton ]` action secondaire · `( ) / (•)` choix unique · `[ ◯━ ]` interrupteur · `▓▓▓░░░` progression · `⏱` minuteur · `✅ ❌` retour visuel

| N° | Écran | Route | UC |
|----|-------|-------|----|
| 1 | Accueil — Source et réglages | `#/` | UC-01, UC-02, UC-12, UC-13 |
| 2 | Question — Interactif | `#/quiz` | UC-03 |
| 3 | Question — Lecture puis réponse | `#/quiz` | UC-03 |
| 4 | Après la réponse (2 modes de correction) | `#/quiz` | UC-03 |
| 5 | Bilan de tranche et pause | `#/quiz` | UC-04 |
| 6 | Confirmation de sortie | — | UC-11 |
| 7 | Résultats | `#/resultats` | UC-05, UC-06, UC-07, UC-09, UC-10 |
| 8 | Scores et import de résultats | `#/scores` | UC-08, UC-14 |
| 9 | États particuliers | — | — |

---

## Écran 1 — Accueil : source et réglages

```
┌────────────────────────────────────────────────────────────────────────┐
│  🧠 React Quiz                          [ Scores ]  [ Guide ]          │
├────────────────────────────────────────────────────────────────────────┤
│                     Teste tes connaissances !                          │
│                                                                        │
│  ① SOURCE                                                              │
│   ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐          │
│   │    🟨      │ │    ⚛️       │ │    🎨      │ │    🌍      │          │
│   │ JavaScript │ │   React    │ │ HTML & CSS │ │  Culture   │          │
│   │ 30 quest.  │ │ 30 quest.  │ │ 30 quest.  │ │ 30 quest.  │          │
│   └────────────┘ └────────────┘ └────────────┘ └────────────┘          │
│   ┌──────────────────────────┐ ┌─────────────────────────────────────┐ │
│   │ 📚 Toutes les catégories │ │ 📥 Importer un fichier (.json .csv) │ │
│   │      120 questions       │ │   ou déposez-le ici                 │ │
│   └──────────────────────────┘ └─────────────────────────────────────┘ │
│                                                                        │
│  ② RÉGLAGES                                                            │
│   Difficulté      ( ) Facile  (•) Moyen  ( ) Difficile  ( ) Mixte      │
│   Questions       ( ) 10  (•) 20  ( ) 50  ( ) 100  ( ) Toutes          │
│   Tranches        ( ) Aucune  ( ) 10  (•) 20  ( ) 25                   │
│   Chronométrage   [ ━◯ ] Activé — 30 s par question (20 s difficile)   │
│   Correction      (•) Immédiate      ( ) À la fin                      │
│   Présentation    (•) Interactif     ( ) Lecture puis réponse          │
│                                                                        │
│  ③ RÉSUMÉ                                                              │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │ JavaScript · Moyen · 10 questions disponibles → 10 questions   │   │
│   │ 1 tranche · Chrono activé · Correction immédiate · Interactif  │   │
│   │ Durée estimée : 5 min · Seuil de réussite : 50 %               │   │
│   └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│      [ exporter ces questions JSON ] [ CSV ]   [   Commencer le quiz  ] │
├────────────────────────────────────────────────────────────────────────┤
│               Projet académique — Mickael & Marcel                     │
└────────────────────────────────────────────────────────────────────────┘
```

### Après un import réussi

```
   ┌─────────────────────────────────────────────────────────────────┐
   │ 📥 Révision JavaScript — Chapitre 3              [ retirer ✕ ]  │
   │ ✅ 42 questions valides · Seuil de réussite : 60 %              │
   └─────────────────────────────────────────────────────────────────┘
```

### Après un import refusé

```
   ┌─────────────────────────────────────────────────────────────────┐
   │ ⚠️ Import refusé : 3 erreurs dans « mon-quiz.csv »              │
   │  • Ligne 4 : il faut 4 propositions différentes.                │
   │  • Ligne 7 : bonne_reponse doit valoir A, B, C ou D.            │
   │  • Ligne 9 : difficulte doit valoir facile, moyen ou difficile. │
   │                         [ choisir un autre fichier ]            │
   └─────────────────────────────────────────────────────────────────┘
```

**Comportements**
- La carte choisie est mise en évidence (bordure épaisse + ✓).
- Les options de « Questions » supérieures au nombre disponible sont désactivées, sauf « Toutes ».
- Le résumé est recalculé à chaque changement de réglage.
- « Commencer » est désactivé si aucune question ne correspond.

### Version mobile (< 640 px)

```
┌────────────────────────┐
│ 🧠 React Quiz     [☰]  │
├────────────────────────┤
│ ① SOURCE               │
│ ┌────────────────────┐ │
│ │ 🟨 JavaScript   30 │ │
│ └────────────────────┘ │
│ ┌────────────────────┐ │
│ │ ⚛️  React        30 │ │
│ └────────────────────┘ │
│  …                     │
│ ┌────────────────────┐ │
│ │ 📥 Importer        │ │
│ └────────────────────┘ │
│ ② RÉGLAGES             │
│ Difficulté             │
│ [Fac.][•Moy.][Dif.][Mx]│
│ Chronométrage   [ ━◯ ] │
│  …                     │
│ ③ 10 questions · 5 min │
│ [  Commencer le quiz  ]│
└────────────────────────┘
```

---

## Écran 2 — Question, présentation « Interactif »

```
┌────────────────────────────────────────────────────────────────────────┐
│  JavaScript · Moyen                                     [ quitter ✕ ]  │
├────────────────────────────────────────────────────────────────────────┤
│   Question 3 / 20  ·  Tranche 1 / 1                     ⏱  00:24       │
│   ▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░    Score : 40  │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │      Quel mot-clé déclare une constante en JavaScript ?        │   │
│   └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  A   var                     │   │  B   let                     │  │
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  C   const                   │   │  D   static                  │  │
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│                                                                        │
│                                                  [ Suivant → ] (grisé) │
└────────────────────────────────────────────────────────────────────────┘
```

- Chronométrage **désactivé** : la zone `⏱` est remplacée par `⏱ sans limite` (texte gris), sans compte à rebours.
- Correction **À la fin** : la mention `Score : 40` n'est pas affichée.

---

## Écran 3 — Question, présentation « Lecture puis réponse »

### Étape 1/2 · Lecture (pas de minuteur)

```
┌────────────────────────────────────────────────────────────────────────┐
│  JavaScript · Moyen                                     [ quitter ✕ ]  │
├────────────────────────────────────────────────────────────────────────┤
│   Question 3 / 20  ·  Tranche 1 / 1              [ Étape 1/2 · Lecture ]│
│   ▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░               │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │                                                                │   │
│   │                                                                │   │
│   │         Quel mot-clé déclare une constante                     │   │
│   │                  en JavaScript ?                               │   │
│   │                                                                │   │
│   │                                                                │   │
│   └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│                     [   Afficher les propositions   ]   (Espace)       │
└────────────────────────────────────────────────────────────────────────┘
```

### Étape 2/2 · Réponse (le minuteur démarre)

```
┌────────────────────────────────────────────────────────────────────────┐
│   Question 3 / 20  ·  Tranche 1 / 1  [ Étape 2/2 · Réponse ]  ⏱ 00:30  │
│   ▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░               │
│   Quel mot-clé déclare une constante en JavaScript ?   (texte réduit)  │
│                                                                        │
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  A   var                     │   │  B   let                     │  │
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  C   const                   │   │  D   static                  │  │
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│                                                  [ Suivant → ] (grisé) │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Écran 4 — Après la réponse

### Correction immédiate

```
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  A   var                     │   │  B   let               ❌    │  │ ← choix (rouge)
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  C   const             ✅    │   │  D   static                  │  │ ← bonne réponse (vert)
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│   ❌ Mauvaise réponse — 0 point                                        │
│   💡 const déclare une référence qui ne peut pas être réaffectée.      │
│                                                       [ Suivant → ]    │
```

### Correction à la fin

```
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  A   var                     │   │▐ B   let                     │  │ ← choix (bleu)
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│   ┌──────────────────────────────┐   ┌──────────────────────────────┐  │
│   │  C   const                   │   │  D   static                  │  │
│   └──────────────────────────────┘   └──────────────────────────────┘  │
│   ✔ Réponse enregistrée                                                │
│                                                       [ Suivant → ]    │
```

### Temps écoulé

```
│   ⏱ Temps écoulé — 0 point          (+ bonne réponse en vert si correction immédiate)
```

**Comportements**
- Les 4 boutons sont désactivés dès qu'une réponse est choisie (RG-08).
- Clavier : `A`–`D` ou `1`–`4` pour répondre, `Entrée` pour « Suivant ».
- Le minuteur devient orange à 10 s et rouge à 5 s.

---

## Écran 5 — Bilan de tranche et pause

### Bilan

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│                    ✅ Tranche 2 / 5 terminée                           │
│                                                                        │
│          ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░  40 / 100   │
│                                                                        │
│          Cette tranche : 15 / 20 bonnes réponses    (corr. immédiate)  │
│                                                                        │
│          Tu peux faire une pause de 10 minutes maximum.                │
│                                                                        │
│          [ prendre une pause ]        [   Continuer   ]                │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

### Pause en cours

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│                          ☕ Pause                                       │
│                                                                        │
│                          08 : 42                                       │
│              ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░              │
│                                                                        │
│        Reprise automatique à 15:42:10 · Prochaine : tranche 3 / 5      │
│                                                                        │
│                       [     Reprendre     ]                            │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Écran 6 — Confirmation de sortie

```
        ┌──────────────────────────────────────────┐
        │  Quitter la partie ?                     │
        │                                          │
        │  Ta progression ne sera pas enregistrée. │
        │                                          │
        │       [ annuler ]     [ Quitter ]        │
        └──────────────────────────────────────────┘
```

---

## Écran 7 — Résultats

```
┌────────────────────────────────────────────────────────────────────────┐
│  🧠 React Quiz                          [ Scores ]  [ Guide ]          │
├────────────────────────────────────────────────────────────────────────┤
│  (bandeau si importé) 📥 Résultat importé — exporté le 27/11/2026 15:40│
│                                                                        │
│                🎉 RÉUSSI   ·   seuil de réussite : 50 %                │
│                                                                        │
│               ┌─────────────────────────────────────┐                  │
│               │            285 / 400 points         │                  │
│               │   14 / 20 bonnes réponses · 70 %    │                  │
│               │             Bien joué !             │                  │
│               └─────────────────────────────────────┘                  │
│                                                                        │
│   🕒 Début : 27/11/2026 15:30:00    Fin : 27/11/2026 15:39:58          │
│      Temps de jeu : 6 min 58 s      Pauses : 1 (3 min 00 s)            │
│                                                                        │
│   Tranche 1 : 8 / 10  ▓▓▓▓▓▓▓▓░░      Tranche 2 : 6 / 10  ▓▓▓▓▓▓░░░░   │
│                                                                        │
│   [ exporter JSON ]  [ exporter CSV ]                                  │
│                                                                        │
│   🏆 Nouveau meilleur score !  Pseudo : [__________] [ Enregistrer ]   │
│                                                                        │
│   ── Correction ──────────────────  (•) Toutes  ( ) Erreurs uniquement │
│   ✅ 1. Quel mot-clé déclare une constante ?     const   · 6 s · 15:30:06│
│   ❌ 2. Que renvoie typeof null ?                                      │
│         Ta réponse : "null"  ·  Bonne réponse : "object"  · 12 s       │
│         💡 Comportement historique du langage.                         │
│   ⏱ 3. Quelle méthode crée un tableau filtré ?                         │
│         Temps écoulé  ·  Bonne réponse : filter()                      │
│   …                                                                    │
│                                                                        │
│            [ ↻ Rejouer ]        [ nouveau quiz ]                       │
└────────────────────────────────────────────────────────────────────────┘
```

**Comportements**
- Verdict en vert (« 🎉 Réussi ») ou en orange (« Non réussi ») selon RG-13.
- Le formulaire de meilleur score n'apparaît que si le score entre dans le top 10 (RG-10) et jamais pour un résultat importé.
- « Rejouer » est absent pour un résultat importé.

---

## Écran 8 — Scores et import de résultats

```
┌────────────────────────────────────────────────────────────────────────┐
│  🧠 React Quiz                          [ Accueil ]  [ Guide ]         │
├────────────────────────────────────────────────────────────────────────┤
│   🏆 Meilleurs scores                                                  │
│                                                                        │
│   [ JavaScript ] [ React ] [ HTML & CSS ] [ Culture ] [ Toutes ] [Importé]│
│     ‾‾‾‾‾‾‾‾‾‾                                                         │
│   ┌──────┬──────────────┬───────┬──────┬────────────┬────────────────┐ │
│   │ Rang │ Pseudo       │ Score │  %   │ Difficulté │ Date           │ │
│   ├──────┼──────────────┼───────┼──────┼────────────┼────────────────┤ │
│   │ 🥇 1 │ Alex         │ 285   │ 90 % │ Difficile  │ 24/11/2026     │ │
│   │ 🥈 2 │ Sam          │ 210   │ 70 % │ Moyen      │ 22/11/2026     │ │
│   │ 🥉 3 │ Lou          │ 150   │ 50 % │ Mixte      │ 20/11/2026     │ │
│   └──────┴──────────────┴───────┴──────┴────────────┴────────────────┘ │
│                                                                        │
│   [ 📥 consulter un résultat exporté (.json) ]   [ effacer les scores ]│
└────────────────────────────────────────────────────────────────────────┘
```

---

## Écran 9 — États particuliers

```
┌──────────────────────────────┐   ┌──────────────────────────────────────────┐
│        ◌  Chargement…        │   │  ⚠️  Impossible de charger les questions. │
└──────────────────────────────┘   │            [ Réessayer ]                 │
                                   └──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│  Aucun score pour cette catégorie.       │
│        [ Jouer maintenant ]              │
└──────────────────────────────────────────┘
```

---

## Correspondance écrans ↔ composants

| Écran | Page React | Composants principaux | Développeur |
|-------|------------|-----------------------|-------------|
| 1 Accueil | `HomePage` | `SourcePicker`, `ImportPanel`, `QuizSettings`, `QuizSummary` | Mickael (UI) + Marcel (import) |
| 2–4 Question | `QuizPage` | `ProgressHeader`, `Timer`, `QuestionCard`, `AnswerButton`, `FeedbackBanner` | Mickael (UI) + Marcel (`useTimer`) |
| 5 Tranche / pause | `QuizPage` | `SegmentBreak`, `PauseScreen` | Mickael (UI) + Marcel (`usePause`) |
| 6 Confirmation | — | `ConfirmModal` | Mickael |
| 7 Résultats | `ResultPage` | `Verdict`, `ScoreSummary`, `Timeline`, `SegmentStats`, `ExportButtons`, `HighScoreForm`, `AnswerReview` | Mickael (UI) + Marcel (export, sauvegarde) |
| 8 Scores | `HighScoresPage` | `CategoryTabs`, `ScoreTable`, `ResultImport` | Marcel |
| 9 États | — | `Loader`, `ErrorMessage`, `EmptyState` | Mickael |
