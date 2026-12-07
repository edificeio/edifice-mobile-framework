# Parcours : lire ses messages

> Statut : **à préparer** — mis à jour le 2026-12-07
>
> Fiche d'un parcours utilisateur ([\_template.md](_template.md)). Protocole du test : [TEST.md](../TEST.md) ; du correctif : [CORRECTIF.md](../CORRECTIF.md) ; conditions communes : [journal/STATUS.md](../journal/STATUS.md). Prévisions issues de l'audit des boutons partagés et d'une relecture de `dev/1.17.10` du 2026-12-07 ; les « ? » se complètent à l'étape 1 de TEST.md.

## 1. Le parcours

Parcourir la boîte de réception, ouvrir un message, le lire, revenir ; changer de dossier ; rechercher un message. Cœur de la demande de l'utilisatrice (SUPPORT-5716).

Écrans : `src/framework/modules/mails/screens/list`, `screens/details` (`dev/1.17.10`) ; `mails` n'est pas basculé, report direct ([INTENT.md](../INTENT.md) §2). Données de recette : une dizaine de messages, lus et non lus, dans deux dossiers.

## 2. Grille

| # | Étape | Attendu (annonce) | Prévu par le code | Avant (iOS / Android) | Après (iOS / Android) | Gravité | Corrigé par |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M1 | Liste des messages : balayer | chaque message en un seul arrêt (expéditeur, objet, date, non lu) | ? | | | | |
| M2 | Ouvrir un message, le lire, revenir | titre de l'écran dit ; corps lu ; retour nommé | ? ; corps rendu par `rich-text-viewer` | | | | `rich-text-viewer` (fiche à créer) |
| M6 | Changer de dossier, rechercher un message | dossier courant dit ; effacement de la recherche nommé | KO probable : croix de la recherche en `IconButton` sans nom | | | | [icon-button.md](../components/icon-button.md) |
| M9 | Taille de texte maximale : rejouer M1 | rien de tronqué ni de superposé | ? | | | | |

## 3. Correctifs d'écran

À établir à l'étape 1 (`/accessibilite-mobile audit src/framework/modules/mails/screens/list` et `screens/details`). Attendu : élément de liste en un seul arrêt, actions de l'élément en actions personnalisées ([CORRECTIF.md](../CORRECTIF.md), « Les gestes »).

## 4. Décisions

Aucune.

### Questions ouvertes

Aucune.

## 5. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint (écrans touchés) | | |
| `testID` (seulement des ajouts) | — | |
| Report sur `feat/navigation` (commit, PR) | — | |

## 6. Temps et apprentissages

| Étape ([TEST.md](../TEST.md)) | Estimé | Réel |
| --- | --- | --- |
| Préparer (audit des écrans) | 30 min | |
| Pré-passe outillée | 20 min | |
| Jouer avant | ~10 min par étape | |
| Corriger les écrans | à estimer après « jouer avant » | |
| Jouer après | ~10 min par étape | |

À écrire.
