# 🧭 Guide d'utilisation et charte UX / UI

> **Projet :** React Quiz · **Responsable :** Mickael · **Relecteur :** Marcel
> **Version :** 2.1 (29/11/2026) — examens et examens blancs, indice de préparation
> 2.0 (29/11/2026) — ciblage par taxonomie, profils, rappel actif, « Je n'en savais rien », bilinguisme, révision ciblée
> **Pour qui :** apprenants, enseignants et formateurs. La ligne de commande **Quizy** (`qz`) est décrite dans [CLI.md](CLI.md).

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

| Touche | Action |
|--------|--------|
| `1` à `4` (ou `A` à `D`) | Sélectionner une proposition |
| `U` | Cocher / décocher « Je n'en savais rien » |
| `Entrée` | Valider, puis passer à la suivante |
| `R` | Afficher les propositions (rappel actif) |
| `F` | Marquer « À revoir » (correction à la fin) |
| `←` `→` | Question précédente / suivante dans la tranche (correction à la fin) |
| `L` | Basculer EN / FR / EN+FR |
| `K` | Ouvrir les définitions des mots-clés de la question |
| `G` | Grille des questions (examen blanc) |
| `T` | Terminer l'examen blanc (confirmation) |
| `Échap` | Fermer une bulle ; sinon demander à quitter |

Les raccourcis ne se déclenchent pas pendant la saisie de la réponse de tête.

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

## 7. Charte UX / UI

### 7.1 Principes
1. **Une question, une décision.** L'énoncé domine ; les propositions sont la zone d'action ; les métadonnées (horodatage, mots-clés, section) sont discrètes, en bas.
2. **Feedback non punitif mais précis.** On dit ce qui est juste et pourquoi, sans jugement.
3. **L'état se lit sans la couleur.** Chaque état a une couleur **et** une icône **et** un texte.
4. **Rien ne bouge sans raison.** Animations courtes (≤ 200 ms), désactivées si `prefers-reduced-motion`.
5. **Le clavier d'abord.** Tout se fait au clavier ; le focus est toujours visible.

### 7.2 Couleurs sémantiques
Jetons ajoutés à la palette Nextmux (DAT ADR-11), définis pour les thèmes clair et sombre :

| Jeton | Teinte | Usage | Toujours accompagné de |
|-------|--------|-------|------------------------|
| `--ok` | Vert émeraude | Bonne réponse, « Réussi », Maîtrisé | Icône ✓ et le mot « Correct » |
| `--bad` | Corail doux | Mauvaise réponse, « Non réussi », Confusion | Icône ✗ et « Incorrect » |
| `--unsure` | Ambre | « Je n'en savais rien », Réussi par chance, Lacune, chrono < 5 min | Icône ? et le libellé |
| `--flag` | Ambre foncé (contour) | « À revoir » | Icône ⚑ |
| `--accent` | Couleur principale Nextmux | Sélection non validée, focus, progression | Contour épais |

Contraste ≥ 4,5:1 pour le texte et ≥ 3:1 pour les contours, dans les deux thèmes.

### 7.3 Ton des messages

| Situation | À écrire | À éviter |
|-----------|----------|----------|
| Mauvaise réponse | « Incorrect. La bonne réponse est B. » + explication | « Raté ! », « Faux ! » |
| Lacune | « Notion à apprendre : relisez l'explication et les mots-clés. » | « Vous ne savez pas. » |
| Non réussi | « 46 % — seuil : 50 %. Sections à retravailler : M03, M15. » | « Échec » |
| Temps écoulé | « Temps écoulé. Votre sélection a été enregistrée. » | « Trop lent » |
| Import refusé | « Ligne 9 : la colonne correct vaut « 2 » ; utilisez A, B, C ou D. » | « Fichier invalide » |

### 7.4 Accessibilité
- Propositions : groupe de boutons radio (`role="radiogroup"`), navigation aux flèches.
- Résultat de la validation annoncé aux lecteurs d'écran (`aria-live="polite"`).
- Chrono : annoncé à 5 minutes et 1 minute de la fin, pas à chaque seconde.
- Langue du contenu déclarée (`lang="en"` / `lang="fr"`) sur chaque bloc pour une prononciation correcte.
- Cibles tactiles ≥ 44 × 44 px.
