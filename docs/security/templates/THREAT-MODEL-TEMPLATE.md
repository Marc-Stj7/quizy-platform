# 🎯 Modèle de menaces — <Nom du projet ou de la fonctionnalité>

> **Responsable :** <nom> · **Relecteur :** <nom> · **Version :** 0.1 (<JJ/MM/AAAA>)
> **Périmètre :** <application entière | fonctionnalité | phase>
> **Statut :** Brouillon · Relu · Validé

À remplir **avant le développement**. Compter 1 à 2 heures à deux pour une fonctionnalité.

---

## 1. Ce qu'on construit

<2 à 5 phrases : à quoi sert le système, qui l'utilise, ce qui change avec cette fonctionnalité.>

## 2. Actifs

| Actif | Confidentialité | Intégrité | Disponibilité |
|-------|:---:|:---:|:---:|
| <ex. comptes utilisateurs> | Élevée | Élevée | Moyenne |

## 3. Flux de données

```mermaid
flowchart LR
  subgraph TB1["Frontière 1 — <zone non fiable>"]
    U((Utilisateur))
  end
  subgraph TB2["Frontière 2 — <zone de confiance>"]
    P[Processus]
    D[(Stockage)]
  end
  E[Service externe]
  U -- "<donnée, protocole>" --> P
  P -- "<donnée>" --> D
  P -- "<donnée>" --> E
```

Conventions : `(( ))` acteur externe · `[ ]` processus · `[( )]` stockage · `subgraph` frontière de confiance. **Toute flèche qui traverse une frontière est examinée.**

## 4. Points d'entrée

| ID | Point d'entrée | Qui peut l'atteindre |
|----|----------------|----------------------|
| EP1 | | |

## 5. Menaces (STRIDE)

Pour chaque élément du schéma, se poser les 6 questions :

| | Question |
|---|----------|
| **S** | Quelqu'un peut-il se faire passer pour un autre utilisateur ou un autre service ? |
| **T** | Quelqu'un peut-il modifier une donnée en transit, au repos ou dans un fichier ? |
| **R** | Quelqu'un peut-il nier avoir fait une action, faute de trace ? |
| **I** | Une donnée peut-elle être lue par quelqu'un qui ne devrait pas ? |
| **D** | Quelqu'un peut-il rendre le service indisponible ou très lent ? |
| **E** | Quelqu'un peut-il obtenir plus de droits qu'il n'en a ? |

| ID | Élément | STRIDE | Menace | P (1-3) | I (1-3) | Score | Mesure | Vérification | Statut |
|----|---------|--------|--------|:-:|:-:|:-:|--------|--------------|--------|
| T01 | | | | | | | | | À faire |

Cotation : score ≥ 6 → mesure obligatoire avant la mise en production ; 3-4 → mesure dans la phase ; ≤ 2 → accepté et suivi.

## 6. Hypothèses et risques acceptés

| Hypothèse / risque accepté | Pourquoi | Revu le |
|----------------------------|----------|---------|
| | | |

## 7. Actions

| Action | Responsable | Échéance | Ticket |
|--------|-------------|----------|--------|
| | | | |

## 8. Historique

| Version | Date | Changement | Auteurs |
|---------|------|------------|---------|
| 0.1 | | Création | |
