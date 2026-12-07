# Test au lecteur d'écran : authentification et messagerie

> Statut : **à préparer** — mis à jour le 2026-12-07
>
> Premier test du chantier ([INTENT.md](../INTENT.md) §3). Le protocole est dans [TEST.md](../TEST.md). Les colonnes « Attendu » et « Prévu par le code » sont à compléter à l'étape 1 (`/accessibilite-mobile audit <chemin>` sur les écrans listés) ; les prévisions déjà connues viennent de l'audit des boutons partagés du 2026-12-07 et d'une relecture de `dev/1.17.10` le même jour.

## 1. Conditions

| | Android | iOS |
| --- | --- | --- |
| Qui joue | ❓ ([STATUS.md](STATUS.md), questions) | ❓ |
| Téléphone (modèle, version d'OS) | ❓ | ❓ |
| Lecteur | TalkBack | VoiceOver |
| Build (branche, commit, override) | `dev/1.17.10` (`e143ef1ab` au 07/12), `dev/default` ; A2 rejoué sur `feat/navigation` | idem |
| Plateforme de recette, compte de test | ❓ | ❓ |
| Outillage de l'agent | à essayer à l'étape 0 | sans objet |

Pourquoi `dev/1.17.10` : la messagerie n'est pas basculée, elle est absente de l'app sur `feat/navigation`. Auth y est réécrit (`src/modules/auth/`) : rejouer la connexion sur `feat/navigation` dit si la réécriture change ce qui est lu.

## 2. Temps

| Étape (TEST.md) | Estimé | Réel Android | Réel iOS |
| --- | --- | --- | --- |
| 0. Outiller | 1 h | | |
| 1. Préparer | 1 à 2 h | | — |
| 2. Pré-passe | 1 h | | — |
| 3. Jouer | 30 à 45 min + ~10 min × 14 parcours | | |
| 4. Dépouiller | 1 h | | |
| 5. Extrapoler | 15 min | | |

## 3. Grille

Écrans : chemins sur `dev/1.17.10` (`src/framework/modules/…`).

| # | Parcours | Attendu (annonce) | Prévu par le code | Entendu | Android | iOS | Gravité | Composant |
| --- | --- | --- | --- | --- | :---: | :---: | --- | --- |
| A1 | Accueil, puis choix de la plateforme : balayer, trouver la sienne, la choisir | chaque plateforme lue une fois, avec le rôle bouton | ? (étape 1) | | | | | |
| A2 | Connexion (`auth/templates/login-credentials`) : remplir identifiant et mot de passe, atteindre l'œil, l'activer, atteindre « Se connecter » | champ : son libellé, même rempli ; œil : « Afficher le mot de passe, bouton », puis « Masquer… » ; « Se connecter, bouton » | KO : l'œil n'a ni nom ni rôle ; le bouton est lu comme du texte | | | | bloquant attendu (œil) | [password-toggle.md](password-toggle.md), [default-button.md](default-button.md) |
| A3 | Erreur d'identifiants | l'erreur est annoncée sans aller la chercher | KO : affichée en texte sur place (`testID="login-error"`), aucune annonce | | | | majeur attendu | écran d'Auth : après sa bascule ([later.md](later.md)) |
| A4 | Connexion par le gestionnaire de mots de passe, puis en collant le mot de passe | le gestionnaire propose l'identifiant enregistré ; le collage fonctionne | KO probable : `inputs/password` force `autoComplete="off"` | | | | majeur attendu | [password-toggle.md](password-toggle.md) |
| A5 | Identifiant ou mot de passe oublié : atteindre le lien, remplir, valider, entendre le résultat | liens annoncés comme boutons ; résultat annoncé | ? (étape 1) ; liens en `DefaultButton` sans rôle | | | | | [default-button.md](default-button.md) |
| A6 | Changer de compte : liste des comptes, compte actif, ajout | compte actif dit ; chaque action nommée | ? (étape 1) | | | | | |
| A7 | Si la recette les déclenche : CGU, changement de mot de passe, double authentification | chaque étape nommée ; erreurs annoncées | ? (étape 1) ; erreurs en `Toast.showError` non annoncées | | | | | [toast.md](toast.md) |
| M1 | Liste des messages (`mails/screens/list`) : balayer | chaque message en un seul arrêt (expéditeur, objet, date, non lu) | ? (étape 1) | | | | | |
| M2 | Ouvrir un message (`mails/screens/details`), le lire, revenir | titre de l'écran dit ; retour nommé | ? (étape 1) | | | | | |
| M3 | Écrire et envoyer (`mails/screens/edit`) : destinataires, objet, corps, envoi | chaque champ nommé ; envoi confirmé à voix haute | ? (étape 1) | | | | | |
| M4 | Pièce jointe : en ajouter une (`mails/components/attachments/modal-import`), en ouvrir une reçue | chaque action nommée ; fermeture de la modale nommée | KO : 2 `IconButton` sans nom dans `modal-import/screen.tsx` | | | | bloquant attendu | [icon-button.md](icon-button.md) |
| M5 | Mode sélection : l'ouvrir, sélectionner un message, balayer la barre d'actions | ouverture possible sans appui long ; chaque action dite (« Déplacer », « Supprimer »…) | KO : 8 `TertiaryButton` à icône seule sans nom (`mails/screens/list/screen.tsx`, l. 826 à 918) ; appui long à vérifier | | | | bloquant attendu | [default-button.md](default-button.md) |
| M6 | Changer de dossier, rechercher un message | dossier courant dit ; effacement de la recherche nommé | KO probable : croix de la recherche en `IconButton` sans nom | | | | | [icon-button.md](icon-button.md) |
| T1 | Taille de texte maximale : rejouer A2, M1, M3 | rien de tronqué ni de superposé | KO probable : libellés de `DefaultButton` sur une ligne | | | | | [default-button.md](default-button.md) |

## 4. Synthèse

À écrire à l'étape 4.

## 5. Extrapolation

À écrire à l'étape 5. Base : environ 140 écrans déclarés dans l'app (`yarn migration-status` du 2026-12-07 sur `feat/navigation` : 87 anciens, 54 nouveaux).

## 6. Partage du travail

À écrire.

## 7. À apprendre

À écrire.
