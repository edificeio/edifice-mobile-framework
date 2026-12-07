# Parcours : écrire et envoyer un message

> Statut : **à préparer** — mis à jour le 2026-12-07
>
> Fiche d'un parcours utilisateur ([\_template.md](_template.md)). Protocole du test : [TEST.md](../TEST.md) ; du correctif : [CORRECTIF.md](../CORRECTIF.md) ; conditions communes : [journal/STATUS.md](../journal/STATUS.md). Prévisions issues de l'audit des boutons partagés et d'une relecture de `dev/1.17.10` du 2026-12-07 ; les « ? » se complètent à l'étape 1 de TEST.md.

## 1. Le parcours

Écrire un message : destinataires, objet, corps, pièce jointe ajoutée, envoi ; répondre à un message reçu.

Écrans : `src/framework/modules/mails/screens/edit`, `components/fields/`, `components/attachments/modal-import` (`dev/1.17.10`), report direct. Données de recette : un carnet d'adresses avec au moins un utilisateur et un groupe ; un fichier à joindre sur le téléphone.

## 2. Grille

| # | Étape | Attendu (annonce) | Prévu par le code | Avant (iOS / Android) | Après (iOS / Android) | Gravité | Corrigé par |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M3 | Écrire et envoyer : destinataires, objet, corps, envoi | chaque champ nommé ; destinataire ajouté dit ; envoi confirmé à voix haute | ? | | | | |
| M4 | Ajouter une pièce jointe (`modal-import`) | chaque action nommée ; fermeture de la modale nommée ; pièce ajoutée dite | KO : 2 `IconButton` sans nom dans `modal-import/screen.tsx` ; `IconButton` `ui-success` comme pictogramme d'état non lu | | | bloquant attendu | [icon-button.md](../components/icon-button.md), §3 |
| M10 | Répondre à un message reçu | « Répondre » nommé ; on arrive dans le corps | ? | | | | |
| M11 | Taille de texte maximale : rejouer M3 | rien de tronqué ni de superposé | ? | | | | |

## 3. Correctifs d'écran

Connus avant le test : les 2 appels d'`IconButton` de `modal-import/screen.tsx` (nom, `common-close` pour la fermeture) ; le pictogramme d'état `ui-success` (image porteuse d'information, [icon-button.md](../components/icon-button.md) §5). Le reste à l'étape 1.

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
