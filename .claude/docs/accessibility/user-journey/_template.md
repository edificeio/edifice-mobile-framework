# Parcours : `<objectif de l'utilisateur>`

> Statut : à préparer · prêt · joué avant · corrigé · joué après (iOS) · joué après (Android) — mis à jour le AAAA-MM-JJ
>
> Fiche d'un parcours utilisateur : son test au lecteur d'écran ([TEST.md](../TEST.md)) et ses correctifs d'écran ([CORRECTIF.md](../CORRECTIF.md)). Les conditions communes (qui joue, téléphones, build, compte de recette) sont dans [journal/STATUS.md](../journal/STATUS.md) : ne pas les répéter. Une page : ce qui est propre à ce parcours.

## 1. Le parcours

Ce que l'utilisateur veut faire, en une phrase. Écrans traversés (chemins sur `dev/1.17.10`, et sur `feat/navigation` s'ils diffèrent). Données de recette nécessaires.

## 2. Grille

« Prévu par le code » : ce que l'audit de l'étape 1 laisse attendre (OK, KO, ?). « Avant » et « Après » : ce qui a été entendu avant et après les correctifs, sur iOS puis Android. Un KO bloquant = une tâche impossible sans voir l'écran.

| # | Étape | Attendu (annonce) | Prévu par le code | Avant (iOS / Android) | Après (iOS / Android) | Gravité | Corrigé par |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | bloquant · majeur · mineur | fiche de composant, ou §3 |

## 3. Correctifs d'écran

Ce que les composants partagés ne corrigent pas : défaut, écran, geste, clés de traduction, commit, report sur `feat/navigation` (`cherry-pick`, ou à la main pour un écran réécrit).

## 4. Décisions

Date, décision, raison en une ligne.

### Questions ouvertes

Numérotées, avec options et recommandation.

## 5. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint (écrans touchés) | | |
| `testID` (seulement des ajouts) | | |
| Report sur `feat/navigation` (commit, PR) | — | |

## 6. Temps et apprentissages

| Étape ([TEST.md](../TEST.md)) | Estimé | Réel |
| --- | --- | --- |
| Préparer (audit des écrans) | | |
| Pré-passe outillée | | |
| Jouer avant | | |
| Corriger les écrans | | |
| Jouer après | | |

Ce que l'agent a fait seul, ce qu'il a fallu jouer, ce que le skill ou les conventions doivent apprendre.
