# Test au lecteur d'écran : `<périmètre>`

> Statut : à préparer · prêt · joué (Android) · joué (iOS) · dépouillé — mis à jour le AAAA-MM-JJ
>
> Fiche d'un test. Le protocole est dans [TEST.md](../TEST.md) : ne pas le répéter.

## 1. Conditions

| | Android | iOS |
| --- | --- | --- |
| Qui joue | | |
| Téléphone (modèle, version d'OS) | | |
| Lecteur | TalkBack | VoiceOver |
| Build (branche, commit, override) | | |
| Plateforme de recette, compte de test | | |
| Outillage de l'agent (émulateur, arbre, TalkBack par `adb`) | | sans objet |

## 2. Temps

| Étape (TEST.md) | Estimé | Réel Android | Réel iOS |
| --- | --- | --- | --- |
| 0. Outiller | 1 h | | |
| 1. Préparer | 1 à 2 h | | — |
| 2. Pré-passe | 1 h | | — |
| 3. Jouer (prise en main + parcours) | | | |
| 4. Dépouiller | 1 h | | |
| 5. Extrapoler | 15 min | | |

## 3. Grille

« Prévu par le code » : ce que l'audit de l'étape 1 laisse attendre (OK, KO, ?). L'écart avec « Entendu » mesure ce que vaut l'audit par le code.

| # | Parcours | Attendu (annonce) | Prévu par le code | Entendu | Android | iOS | Gravité | Composant |
| --- | --- | --- | --- | --- | :---: | :---: | --- | --- |
| | | | | | | | | |

Un KO bloquant = une tâche impossible sans voir l'écran.

## 4. Synthèse

- KO par composant partagé, et le correctif qui les lève (fiche).
- KO propres à un écran : module, et quand il pourra être corrigé (après sa bascule).
- Prévu par le code contre entendu : combien de lignes concordent.

## 5. Extrapolation

Coût par écran (temps réel / écrans parcourus) ; coût d'une passe sur toute l'app ; ce qui baisse à la passe suivante (prise en main faite, grille générée, outillage écrit).

## 6. Partage du travail

Ce que l'agent a fait seul ; ce qu'il a fallu jouer à la main ; ce qui a manqué à l'outillage.

## 7. À apprendre

Pour [TEST.md](../TEST.md), le skill `simulator` (« Navigation dans l'app ») et le skill `accessibilite-mobile`.
