# 🖼️ Wireframes — React Quiz

> Maquettes fil de fer (basse fidélité) présentées en Markdown. Elles fixent la **disposition** et le **contenu** des écrans, pas le style graphique final (voir la [charte UX / UI](GUIDE-UTILISATION.md#7-charte-ux--ui-règles-dinterface)).
> **Auteur :** Marcel · **Version :** 1.4 (03/12/2026) — écran 13 (Préférences), écran 14 (programmation d'un quiz, phase 3), capture de référence pour le style Épuré · 1.3 (01/12/2026) — écrans 10 à 12 : page Examens, examen blanc, résultats d'examen · 1.2 (30/11/2026) — note sur les écrans v2

> **v2 :** les écrans 1 à 9 sont ceux de l'interface v1, reprise en v2.0 ; l'écran 1 propose en plus la catégorie CEH. Les écrans 10 à 12 décrivent la page **Examens** (fiche d'examen, examens blancs, entraînement libre, historique). L'écran 13 décrit les **Préférences** (phase 2) et l'écran 14 la **programmation d'un quiz** (phase 3). Les autres écrans de la phase 2 (ciblage par taxonomie, réponse de tête, bascule EN / FR, historique) le seront au début de cette phase ; le [guide d'utilisation §3.1](GUIDE-UTILISATION.md#31-ce-que-voit-lapprenant) en donne déjà un aperçu.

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
| 10 | Examens — fiches, examens blancs, entraînement, historique | `#/examens` | UC-31, UC-34 |
| 11 | Examen blanc en cours | `#/examens` | UC-33 |
| 12 | Résultats d'un examen blanc | `#/examens` | UC-33, UC-34 |
| 13 | Préférences (phase 2) | `#/preferences` | UC-35 |
| 14 | Programmer un quiz (phase 3) | plateforme | UC-45 |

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
│             Projet académique et personnel — Marcel                    │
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

## Écran 10 — Examens : fiches, examens blancs, entraînement, historique

```
┌────────────────────────────────────────────────────────────────────────┐
│  🧠 React Quiz           [ Accueil ] [ Examens ] [ Scores ] [ Guide ]  │
├────────────────────────────────────────────────────────────────────────┤
│  Prépare ton examen                                                    │
│  Les examens blancs respectent le blueprint de l’examen réel, au même  │
│  rythme. L’entraînement libre corrige chaque réponse, section par      │
│  section.                                                              │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ EC-Council · 312-50 · v13                                        │  │
│  │ Examen Certified Ethical Hacker v13                              │  │
│  │ Examen réel  Durée     Seuil   Allure                   Banque   │  │
│  │ 125 questions 240 min  70 %    ≈ 1 min 55 s / question  95 q.    │  │
│  │ Langue : EN · retour arrière autorisé · « À revoir » autorisé ·  │  │
│  │ pauses interdites.                                               │  │
│  │ ⚠️ La banque ne couvre pas entièrement 8 groupe(s) du blueprint : │  │
│  │    un examen blanc complet sera réduit (RG-63).                  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  ── Examens blancs ───────────────────────────────────────────────────  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ Examen blanc complet                                             │  │
│  │ Strict · 95 questions · 182 min · correction à la fin            │  │
│  │                          [ Lancer « Examen blanc complet » ]     │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │ Demi-examen par tranches                                         │  │
│  │ Entraînement · 60 questions · 115 min · correction à la fin      │  │
│  │                      [ Lancer « Demi-examen par tranches » ]     │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  ── Entraînement libre · Examen EC-Council CEH 312-50 ───────────────  │
│  Sections (20/20 · 95 questions)    [ tout sélectionner ] [ aucune ]   │
│  [■ M01 Introduction au hacking éthique  n ] [■ M02 Footprinting…  n ]…│
│  Nombre de questions :  ( ) 10  (•) 20  ( ) 40  ( ) Toutes             │
│  [ commencer l’entraînement ]                                          │
│  Correction et explication après chaque réponse, sans chrono.          │
│                                                                        │
│  ── Tes dernières sessions ──────────────────────────────────────────  │
│  Demi-examen par tranches · 60 questions   01/12/2026 10:12   ✅ 73 %   │
│  Entraînement · 20 questions               30/11/2026 18:40   ❌ 45 %   │
│  Préparation CEH-V13 : Presque prêt · moyenne 68 %                     │
│  Indication d’entraînement, sans valeur de prédiction officielle       │
│  (RG-67).                                                              │
│                                                  [ effacer l’historique ]│
└────────────────────────────────────────────────────────────────────────┘
```

**Comportements**
- La fiche reprend l'examen réel décrit dans la taxonomie (RG-68) ; l'avertissement de couverture n'apparaît que si un groupe du blueprint manque de questions.
- Le nombre de questions et la durée d'un examen blanc sont ceux de la taxonomie, réduits à la taille de la banque, durée au prorata (RG-62).
- Les boutons de section sont des interrupteurs (`aria-pressed`) ; l'état est aussi donné en texte pour les lecteurs d'écran. « Commencer l'entraînement » est désactivé sans section : « Sélectionne au moins une section. »
- L'entraînement libre n'est proposé que pour les œuvres qui ont des sections (CEH). Les banques v1 restent jouables depuis l'accueil.
- Historique : 8 dernières sessions affichées, stockées sur ce navigateur uniquement (RG-45). L'indice de préparation suit RG-67 : *Données insuffisantes*, *Pas encore prêt*, *Presque prêt*, *Prêt*.

---

## Écran 11 — Examen blanc en cours

```
┌────────────────────────────────────────────────────────────────────────┐
│  🧠 React Quiz                                                          │
├────────────────────────────────────────────────────────────────────────┤
│  Examen blanc · strict · Examen blanc complet                          │
│  12/95 répondues                      ⏱ 2:41:07          [ quitter ]   │
│  ▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░  Progression                        │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ B3                                                               │  │
│  │ Question 13 / 95 · FR (traduction indisponible)                  │  │
│  │ Que fait l'option Nmap `-sS` ?                                   │  │
│  │                                                                  │  │
│  │  [ A ]  Scan TCP connect complet                                 │  │
│  │  [ B ]  Scan SYN semi-ouvert : la poignée de main TCP n'est      │  │
│  │         jamais terminée                           ◀ choisie       │  │
│  │  [ C ]  Scan des ports UDP                                       │  │
│  │  [ D ]  Ping ICMP sans scan de ports                             │  │
│  │                                                                  │  │
│  │  [ ] ? Je n’en savais rien (U)                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  [ ← précédente ]  [ ⚑ marquer à revoir ]  [ terminer ]  [ Suivante → ]│
│                                                                        │
│  Grille des questions                                                  │
│  [1✓][2✓][3✓][4✓][5⚑][6✓]…[12✓][13 ][14 ][15 ] …              [95 ]    │
│                                                                        │
│  Clavier : A–D ou 1–4 pour choisir · U « Je n’en savais rien » ·       │
│  F à revoir · Entrée pour valider ou avancer · ← → pour naviguer ·     │
│  Échap pour quitter                                                    │
└────────────────────────────────────────────────────────────────────────┘
```

### Confirmation de fin

```
┌────────────────────────────────────────────────────────────────────────┐
│  83 question(s) sans réponse. 1 question(s) à revoir.                  │
│  Terminer maintenant ?          [ continuer ]  [ Terminer et voir le   │
│                                                  résultat ]            │
└────────────────────────────────────────────────────────────────────────┘
```

### Correction immédiate (entraînement libre ou examen blanc en correction immédiate)

```
│  [ A ]  Scan TCP connect complet                  ❌ ta réponse         │
│  [ B ]  Scan SYN semi-ouvert : la poignée de main TCP n'est   ✅        │
│         jamais terminée                                                │
│  ❌ Incorrect. La bonne réponse est : Scan SYN semi-ouvert…            │
│     💡 (explication de la question)                                    │
│                                                  [ Suivante → ]        │
```

**Comportements**
- L'en-tête et le pied de page sont masqués pendant la session ; « Quitter » (ou Échap) demande une confirmation : « Quitter l'examen blanc ? Tes réponses ne seront pas enregistrées… » (écran 6).
- Le chrono global (`role="timer"`) est recalculé depuis l'heure réelle ; il passe en orange sous 5 minutes. À zéro, l'examen se termine seul (« ⏱ temps écoulé » dans le résultat).
- Les boutons « ← précédente », « ⚑ marquer à revoir » et le raccourci F n'existent que si l'examen les autorise (RG-64) ; « À revoir » est masqué en correction immédiate.
- En correction immédiate, la réponse se valide en deux temps : choisir, puis « Valider » (ou Entrée) ; la correction s'annonce dans une zone `aria-live`.
- Grille : chaque case donne son état en texte (`Question 5, répondue, à revoir`) ; les cases non atteignables sont désactivées quand le retour arrière est interdit.
- La question s'affiche dans la langue de l'examen ; si la traduction manque, la langue de repli est indiquée « (traduction indisponible) » (RG-34).

---

## Écran 12 — Résultats d'un examen blanc

```
┌────────────────────────────────────────────────────────────────────────┐
│  🧠 React Quiz           [ Accueil ] [ Examens ] [ Scores ] [ Guide ]  │
├────────────────────────────────────────────────────────────────────────┤
│               Demi-examen par tranches · ⏱ temps écoulé                 │
│                                 73 %                                   │
│                🎉 RÉUSSI   ·   seuil de réussite : 70 %                │
│        44 bonne(s) réponse(s) sur 60. À retravailler : B2, B7.         │
│                                                                        │
│  ── Matrice de maîtrise ─────────────────────────────────────────────  │
│   ✅ Maîtrisé  38   🍀 Réussi par chance  6   🔀 Confusion  9   🕳️ Lacune 7 │
│                                                                        │
│  ── Par groupe du blueprint ─────────────────────────────────────────  │
│   B1   ✅ 3/4 · 75 %     ▓▓▓▓▓▓▓▓░░░                                    │
│   B2   ❌ 8/13 · 62 %    ▓▓▓▓▓▓░░░░░                                    │
│   …                                                                    │
│                                                                        │
│  [ Retour aux examens ]  [ réviser mes erreurs et incertitudes (22) ]  │
│  [■] Erreurs et « Je n’en savais rien » seulement                      │
│                                                                        │
│  ── Correction ──────────────────────────────────────────────────────  │
│   B3 · 🔀 Confusion                                                     │
│   Que fait l'option Nmap `-sS` ?                                       │
│     Ta réponse : Scan TCP connect complet                              │
│     Bonne réponse : Scan SYN semi-ouvert : la poignée de main TCP      │
│     n'est jamais terminée                                              │
│     💡 (explication de la question)                                    │
│   …                                                                    │
└────────────────────────────────────────────────────────────────────────┘
```

**Comportements**
- Verdict par rapport au seuil de l'examen (70 % pour le CEH), avec icône et texte en plus de la couleur.
- Matrice de maîtrise : juste et sûr = *Maîtrisé* ; juste avec « Je n'en savais rien » = *Réussi par chance* ; faux = *Confusion* ; sans réponse ou faux avec « Je n'en savais rien » = *Lacune*.
- Les groupes sous le seuil sont listés dans le résumé (« À retravailler ») ; pour un entraînement libre, le titre devient « Par section ».
- « Réviser mes erreurs et incertitudes » lance un entraînement en correction immédiate sur les seules questions fausses ou marquées « Je n'en savais rien ».
- Si la banque ne couvre pas le blueprint : « ⚠️ Banque incomplète pour ce blueprint : examen réduit à N questions. »

---

## Écran 13 — Préférences (phase 2)

```
┌────────────────────────────────────────────────────────────────────────┐
│  🧠 React Quiz   [ Accueil ] [ Examens ] [ Scores ] [ Guide ] [ ⚙ ]     │
├────────────────────────────────────────────────────────────────────────┤
│  Préférences                                                           │
│  S'appliquent tout de suite et restent sur ce navigateur.              │
│                                                                        │
│  ── Apparence ─────────────────────────────────────────────────────────│
│   Thème              ( ) Clair   ( ) Sombre   (•) Système              │
│   Style d'interface  (•) Quizy v1   ( ) Sobre v2   ( ) Épuré           │
│                      ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│                      │ aperçu   │ │ aperçu   │ │ aperçu   │            │
│                      └──────────┘ └──────────┘ └──────────┘            │
│  ── Langue et vocabulaire ─────────────────────────────────────────────│
│   Langue des questions (•) EN   ( ) FR   ( ) EN+FR                     │
│   Termes anglais       [ ◯━ ]  Scan SYN (SYN scan)                     │
│   Mots-clés            (•) Après la réponse ( ) Toujours ( ) Jamais    │
│  ── Quiz ──────────────────────────────────────────────────────────────│
│   Présentation   (•) Interactif   ( ) Lecture puis réponse             │
│                  [ ◯━ ] Réponse de tête (avec Lecture puis réponse)    │
│   Correction     (•) Immédiate   ( ) À la fin                          │
│   Profil         [ Aucun                                  ▾ ]          │
│                                                                        │
│  [ remettre les valeurs par défaut ]                                   │
└────────────────────────────────────────────────────────────────────────┘
```

**Comportements**
- Chaque choix s'applique immédiatement (thème et style sans rechargement) et est mémorisé dans le navigateur (DAF RG-71, RG-72).
- Les aperçus montrent une question dans chaque style, dans le thème courant ; ce sont des boutons radio étiquetés, pas des images seules.
- « Remettre les valeurs par défaut » demande une confirmation.
- Une valeur enregistrée illisible est ignorée sans message bloquant.

### Référence pour le style Épuré

![Ancienne interface du socle : entraînement libre CEH, question 1 sur 10, réponse B fausse et D juste, grille des questions sur le côté](wireframes/w-quiz.png)

*Ancienne interface du socle, référence à retravailler.* C'est sur ce wireframe qu'il faut réfléchir pour le style **Épuré** (et, pour la sobriété, **Sobre v2**) : grille des questions dans un rail latéral, puces d'état en haut à droite, étiquettes à chasse fixe, explication en encadré à filet coloré, raccourcis rappelés en bas. À améliorer : contraste des libellés gris, taille de la grille sur mobile, place des badges de mots-clés et de la case « Termes anglais ».

---

## Écran 14 — Programmer un quiz (phase 3)

```
┌────────────────────────────────────────────────────────────────────────┐
│  Programmer un quiz                        Rôle : Admin (enseignant)   │
├────────────────────────────────────────────────────────────────────────┤
│  1. Contenu                                                            │
│   Source   (•) Mes quiz   ( ) Quiz mis à disposition   ( ) Taxonomie   │
│   Sélection [ CEH-312-50 · M03, M04 ▾ ]   (•) une par une ( ) hasard   │
│   Questions [ 15 ]      ⓘ Copie de « Quiz B » (auteur : …) — source    │
│                                                                        │
│  2. Quand                                                              │
│   Date [ 08/12/2026 ]  Fenêtre [ 08:00 ] → [ 20:00 ]  ( ) Permanente   │
│   Cadence  4 quiz/semaine · 15 questions · 1 par matière [ modifier ]  │
│                                                                        │
│  3. Pour qui                                                           │
│   [■] Classe « Promotion 2026 »   [ ] Groupe B   [ ] Une personne…     │
│                                                                        │
│  4. Résultats                                                          │
│   Visibilité (•) Complète  ( ) Score seul  ( ) Différée                │
│   L'apprenant reçoit sa note : à la fin du quiz                        │
│                                                                        │
│  Résumé : 15 questions · 08/12 08:00–20:00 · 32 apprenants             │
│                                  [ annuler ]  [   Programmer   ]       │
└────────────────────────────────────────────────────────────────────────┘
```

**Comportements**
- Pour un **Utilisateur** (élève, étudiant), l'étape 3 est remplacée par « Pour moi » et seuls les sujets débloqués et ses propres contenus sont proposés (DAF RG-75, RG-78).
- « Modifier » la cadence n'apparaît que pour un Admin ou le Super Admin (RG-77).
- Un quiz d'autrui ne peut pas être modifié ici sans l'accord de son propriétaire ; une copie affiche sa source (RG-79).
- Le caractère obligatoire de la cadence et le tirage par personne ne sont pas encore décidés (CDC P-08) : l'écran ne les montre pas.

---

## Correspondance écrans ↔ composants

| Écran | Page React | Composants principaux | Développeur |
|-------|------------|-----------------------|-------------|
| 1 Accueil | `HomePage` | `SourcePicker`, `ImportPanel`, `QuizSettings`, `QuizSummary` | Marcel |
| 2–4 Question | `QuizPage` | `ProgressHeader`, `Timer`, `QuestionCard`, `AnswerButton`, `FeedbackBanner` | Marcel |
| 5 Tranche / pause | `QuizPage` | `SegmentBreak`, `PauseScreen` | Marcel |
| 6 Confirmation | — | `ConfirmModal` | Marcel |
| 7 Résultats | `ResultPage` | `Verdict`, `ScoreSummary`, `Timeline`, `SegmentStats`, `ExportButtons`, `HighScoreForm`, `AnswerReview` | Marcel |
| 8 Scores | `HighScoresPage` | `CategoryTabs`, `ScoreTable`, `ResultImport` | Marcel |
| 9 États | — | `Loader`, `ErrorMessage`, `EmptyState` | Marcel |
| 10 Examens | `ExamsPage` | `ExamOverview` (`ExamCard`, liste des examens blancs, formulaire d'entraînement, historique) | Marcel |
| 11 Examen blanc | `ExamsPage` | `ExamSession`, `AnswerButton`, `ProgressBar`, `ConfirmModal`, hook `useExamSession` | Marcel |
| 12 Résultats d'examen | `ExamsPage` | `ExamResults`, `Verdict`, `ProgressBar` | Marcel |
| 13 Préférences *(à créer)* | `PreferencesPage` | `ThemeToggle`, sélecteur de style, `ChoiceGroup`, `Toggle` | Marcel |
| 14 Programmer un quiz *(phase 3)* | — | À définir avec l'API (DAT §6) | Marcel |
