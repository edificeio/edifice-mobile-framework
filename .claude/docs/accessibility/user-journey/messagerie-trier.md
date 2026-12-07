# Parcours : trier ses messages

> Statut : **à préparer** — mis à jour le 2026-12-07
>
> Fiche d'un parcours utilisateur ([\_template.md](_template.md)). Protocole du test : [TEST.md](../TEST.md) ; du correctif : [CORRECTIF.md](../CORRECTIF.md) ; conditions communes : [journal/STATUS.md](../journal/STATUS.md). Prévisions issues de l'audit des boutons partagés et d'une relecture de `dev/1.17.10` du 2026-12-07 ; les « ? » se complètent à l'étape 1 de TEST.md.

## 1. Le parcours

Sélectionner un ou plusieurs messages, puis les déplacer, les marquer non lus, les restaurer ou les supprimer.

Écran : `src/framework/modules/mails/screens/list/screen.tsx` (mode sélection, `dev/1.17.10`), report direct. Données de recette : celles de [messagerie-lire.md](messagerie-lire.md), plus un message dans la corbeille.

## 2. Grille

| # | Étape | Attendu (annonce) | Prévu par le code | Avant (iOS / Android) | Après (iOS / Android) | Gravité | Corrigé par |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M5 | Mode sélection : l'ouvrir, sélectionner un message, balayer la barre d'actions, déplacer, supprimer | ouverture possible sans appui long ; état sélectionné dit ; chaque action dite (« Déplacer », « Supprimer »…) ; résultat annoncé | KO : 8 `TertiaryButton` à icône seule sans nom (l. 826 à 918) ; appui long à vérifier | | | bloquant attendu | [default-button.md](../components/default-button.md) pour le rôle ; §3 pour les noms |

## 3. Correctifs d'écran

- Nommer les 8 boutons de la barre d'actions : clés existantes `mails-details-move`, `mails-details-markunread`, `mails-details-restore`, `mails-details-removefromfolder`, `common-delete` ([default-button.md](../components/default-button.md) §6).
- Entrée en mode sélection sans appui long, si le test le confirme : action personnalisée sur l'élément de liste.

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
