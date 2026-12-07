# Parcours : se connecter

> Statut : **à préparer** — mis à jour le 2026-12-07
>
> Fiche d'un parcours utilisateur ([\_template.md](_template.md)). Protocole du test : [TEST.md](../TEST.md) ; du correctif : [CORRECTIF.md](../CORRECTIF.md) ; conditions communes : [journal/STATUS.md](../journal/STATUS.md). Prévisions issues de l'audit des boutons partagés et d'une relecture de `dev/1.17.10` du 2026-12-07 ; les « ? » se complètent à l'étape 1 de TEST.md.

## 1. Le parcours

Choisir sa plateforme, se connecter, retrouver un identifiant ou un mot de passe, changer de compte, passer les étapes imposées (CGU, changement de mot de passe, double authentification). Dans le périmètre depuis le 2026-12-07 ([journal/STATUS.md](../journal/STATUS.md), Q9).

Écrans : `src/framework/modules/auth/` sur `dev/1.17.10` ; **réécrits** dans `src/modules/auth/` sur `feat/navigation` (bascule incomplète au 07/12) : un correctif d'écran s'y reporte à la main ([CORRECTIF.md](../CORRECTIF.md), « Reporter »). Données de recette : un compte avec identifiants connus, un second compte pour A6, si possible un compte qui déclenche CGU ou changement de mot de passe (A7).

## 2. Grille

| # | Étape | Attendu (annonce) | Prévu par le code | Avant (iOS / Android) | Après (iOS / Android) | Gravité | Corrigé par |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | Accueil, puis choix de la plateforme : balayer, trouver la sienne, la choisir | chaque plateforme lue une fois, avec le rôle bouton | ? | | | | |
| A2 | Connexion (`auth/templates/login-credentials`) : remplir identifiant et mot de passe, atteindre l'œil, l'activer, atteindre « Se connecter » | champ : son libellé, même rempli ; œil : « Afficher le mot de passe, bouton », puis « Masquer… » ; « Se connecter, bouton » | KO : l'œil n'a ni nom ni rôle ; le bouton est lu comme du texte | | | bloquant attendu (œil) | [password-toggle.md](../components/password-toggle.md), [default-button.md](../components/default-button.md) |
| A3 | Erreur d'identifiants | l'erreur est annoncée sans aller la chercher | KO : affichée en texte sur place (`testID="login-error"`), aucune annonce | | | majeur attendu | §3 |
| A4 | Connexion par le gestionnaire de mots de passe, puis en collant le mot de passe | le gestionnaire propose l'identifiant enregistré ; le collage fonctionne | KO probable : `inputs/password` force `autoComplete="off"` | | | majeur attendu | [password-toggle.md](../components/password-toggle.md) |
| A5 | Identifiant ou mot de passe oublié : atteindre le lien, remplir, valider, entendre le résultat | liens annoncés comme boutons ; résultat annoncé | ? ; liens en `DefaultButton` sans rôle ; champs de `forgot` avec placeholder seul | | | | [default-button.md](../components/default-button.md), §3 |
| A6 | Changer de compte : liste des comptes, compte actif, ajout | compte actif dit ; chaque action nommée | ? | | | | |
| A7 | Si la recette les déclenche : CGU, changement de mot de passe, double authentification | chaque étape nommée ; erreurs annoncées | ? ; erreurs en `Toast.showError` non annoncées | | | | [toast.md](../components/toast.md) |
| A8 | Taille de texte maximale : rejouer A2 | rien de tronqué ni de superposé | KO probable : libellés de `DefaultButton` sur une ligne | | | | [default-button.md](../components/default-button.md) (hors vague 1) |

## 3. Correctifs d'écran

Connus avant le test :

- A3 : annoncer l'erreur d'identifiants à son affichage (`AccessibilityInfo.announceForAccessibility`) dans `auth/templates/login-credentials`.
- `new-password` sur le changement de mot de passe et l'activation ([password-toggle.md](../components/password-toggle.md), question 1).
- Appels d'`IconButton` et de `DefaultButton` sans nom dans les écrans d'Auth : à lister à l'étape 1.

Chaque correctif d'écran d'Auth a deux commits : sur `poc/accessibility`, puis le même geste à la main sur l'écran réécrit de `feat/navigation`.

## 4. Décisions

- 2026-12-07 : écrans d'Auth dans le périmètre (Aurélien), malgré la réécriture sur `feat/navigation` ; le report se fait à la main.

### Questions ouvertes

1. Ordre : (1, recommandé) ce parcours en dernier des parcours de la messagerie, l'utilisatrice se connecte déjà et le report à la main coûte plus ; (2) en premier, c'est l'entrée de tous les autres parcours.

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
