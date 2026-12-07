# État du chantier accessibilité

> Mis à jour le **2026-12-07** (branche `poc/accessibility`, `e143ef1ab`, aucun commit propre). À mettre à jour en fin de chaque session ([README.md](README.md)).

## Ce qu'il faut savoir avant tout

- **`poc/accessibility` part de `dev/1.17.10`** (React Native 0.85, sans `.maestro/`). La migration vit sur `feat/navigation` (React Native 0.88) : Auth déplacé dans `src/modules/auth/`, thème et une partie des champs réécrits, messagerie pas encore basculée. Le PoC ne corrige que des composants identiques sur les deux branches ([CORRECTIF.md](../CORRECTIF.md)).
- **Le test se fait sur un build de `dev/1.17.10`** : la messagerie est absente de l'app sur `feat/navigation`.
- **Les correctifs passent par les composants, jamais par les écrans** d'Auth et de la messagerie : ceux-ci attendent leur bascule.
- **Constats du 2026-12-07 qui corrigent les premiers documents du PoC** : l'œil de la connexion est le bouton bascule de `inputs/text`, pas `passwordInput.tsx` ([password-toggle.md](password-toggle.md)) ; l'erreur d'identifiants est un texte sur place, pas un toast : la PR `toast` ne la rend pas audible ([toast.md](toast.md)).

## Composants du PoC

| PR | Composant | Identique sur `feat/navigation` (07/12) | Statut | Parcours levés | Fiche |
| --- | --- | --- | --- | --- | --- |
| 1 | `IconButton` (`buttons/icon`) | oui | à faire | M6, croix des toasts | [icon-button.md](icon-button.md) |
| 2 | `DefaultButton` et famille (`buttons/default`) | imports et ouverture d'URL seulement | à faire | A2 (« Se connecter »), A5 ; M5 selon la question 1 de la fiche | [default-button.md](default-button.md) |
| 3 | Bouton bascule du mot de passe (`inputs/text`, `inputs/password`) | oui | à faire | A2 (œil), A4 | [password-toggle.md](password-toggle.md) |
| 4 | `toast` | 3 lignes | à faire | A7 | [toast.md](toast.md) |

Après le premier lot : `CheckboxButton`, `LineButton` (constats de l'audit des boutons du 2026-12-07, 1 à 3 lignes d'écart avec `feat/navigation`) ([later.md](later.md)).

## Tests au lecteur d'écran

| Test | Android | iOS | Fiche |
| --- | --- | --- | --- |
| Authentification et messagerie (14 parcours) | à préparer | à préparer | [test-auth-messagerie.md](test-auth-messagerie.md) |

## Modules

| Module | Test | Correctifs d'écran | Pourquoi |
| --- | --- | --- | --- |
| `auth` | dans le premier test | après la bascule (`feat/navigation` : bascule incomplète au 07/12) | réécrit dans `src/modules/auth/` |
| `mails` | dans le premier test | après la bascule (à faire au 07/12) | absent de l'app sur `feat/navigation` tant qu'il n'est pas basculé |

## Questions ouvertes

| # | Question | Recommandation |
| --- | --- | --- |
| Q1 | Qui demande l'accessibilité (client, appel d'offres, déclaration, choix produit) ? | Répondre avant d'étendre le PoC : décide rapport d'abord ou correctifs d'abord ([INTENT.md](../INTENT.md) §2) |
| Q2 | Qui joue les parcours, sur quels téléphones ? | Le développeur qui portera les correctifs ; un Android et un iPhone de l'équipe, modèles et versions notés dans la fiche du test |
| Q3 | Quelle plateforme de recette, quel compte de test ? | Un compte dédié, avec messages fictifs et une pièce jointe, prêt avant l'étape 0 du test |
| Q4 | Le PoC vise une livraison sur `dev/1.17.10`, ou une démonstration ? | Livraison : les composants sont identiques sur les deux branches, le report sur `feat/navigation` est sans conflit |
| Q5 | Préfixe des clés de traduction des textes lus ? | Celui du module, comme les autres clés ; réutiliser une clé existante quand le texte est le même |
| Q6 | Android ou iOS en premier ? | Android (l'agent y participe le plus) ; iOS d'abord si les stores montrent une majorité d'utilisateurs iOS |
| Q7 | Les appels de la messagerie dans le PoC ? | Attendre la bascule de `mails` ([default-button.md](default-button.md), question 1) |

## Prochaines étapes

1. Trancher Q2, Q3 et Q6 ; préparer le test ([TEST.md](../TEST.md), étapes 0 et 1).
2. Jouer le test sur Android, puis iOS : la grille « avant ».
3. PR 1 à 4, dans l'ordre, chacune avec son parcours rejoué.
4. Extrapoler et décider de la suite avec l'équipe.
