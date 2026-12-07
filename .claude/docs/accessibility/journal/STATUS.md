# État du chantier accessibilité

> Mis à jour le **2026-12-07** (branche `poc/accessibility`, vague 1 commitée). À mettre à jour en fin de chaque session ([README.md](README.md)).

## Ce qu'il faut savoir avant tout

- **Déclencheur : une utilisatrice malvoyante, VoiceOver sur iPhone** (SUPPORT-5716) : messagerie, pièces jointes (blog, carnet de liaison) et liens inutilisables. Le premier livrable est un correctif qu'elle peut utiliser ; iOS d'abord ([INTENT.md](../INTENT.md) §2).
- **Correctifs sur `poc/accessibility`, pour la version qui suit 1.17.10** (en RC), un commit par sujet, branche fusionnée en une fois ; **chaque commit reporté sur `feat/navigation` au fil de l'eau**, à la main pour les écrans d'Auth (réécrits) ([CORRECTIF.md](../CORRECTIF.md), « Reporter »).
- **Deux temps** ([INTENT.md](../INTENT.md) §4) : vague 1 sur les composants partagés, puis parcours par parcours (test avant, correctifs d'écran, test après).
- **Les tests se font sur un build de `poc/accessibility`** : la messagerie est absente de l'app sur `feat/navigation` tant qu'elle n'est pas basculée.
- **Constats du 2026-12-07 qui corrigent les premiers documents du PoC** : l'œil de la connexion est le bouton bascule de `inputs/text`, pas `passwordInput.tsx` ([password-toggle.md](../components/password-toggle.md)) ; l'erreur d'identifiants est un texte sur place, pas un toast : le correctif `toast` ne la rend pas audible ([toast.md](../components/toast.md)).

## Vague 1 : composants partagés

| # | Composant (un commit) | Écart avec `feat/navigation` (07/12) | Statut | Parcours qui le rejouent | Report `feat/navigation` | Fiche |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `IconButton` (`buttons/icon`) | aucun | commité, pas joué | messagerie-lire (M6), messagerie-ecrire (M4), croix des toasts | — | [icon-button.md](../components/icon-button.md) |
| 2 | `DefaultButton` et famille (`buttons/default`) | imports et ouverture d'URL | commité ; Android : arbre et TalkBack vus | connexion (A2, A5), messagerie-trier (M5, rôle) | — | [default-button.md](../components/default-button.md) |
| 3 | Bouton bascule du mot de passe (`inputs/text`, `inputs/password`) | aucun | commité ; Android : arbre vu | connexion (A2, A4) | — | [password-toggle.md](../components/password-toggle.md) |
| 4 | `toast` | 3 lignes | commité, pas joué (Android à trancher) | connexion (A7) | — | [toast.md](../components/toast.md) |
| 5 | `rich-text-viewer` (liens, pièces jointes du contenu riche) | déplacé en `inputs/rich-text/native-viewer` | commité ; Android : arbre et TalkBack (lecture) vus | messagerie-lire (M2), pieces-jointes-liens (M7, B1) | — | [rich-text-viewer.md](../components/rich-text-viewer.md) |

Après la vague 1 : `CheckboxButton`, `LineButton` (audit des boutons du 2026-12-07, [later.md](later.md)).

## Parcours

Ordre proposé : la messagerie d'abord, c'est la demande de l'utilisatrice ; la connexion en dernier, elle se connecte déjà et le report de ses écrans se fait à la main.

| Ordre | Parcours | Étapes | Statut iOS | Statut Android | Fiche |
| --- | --- | --- | --- | --- | --- |
| 1 | Lire ses messages | M1, M2, M6, M9 | à préparer | à préparer | [messagerie-lire.md](../user-journey/messagerie-lire.md) |
| 2 | Ouvrir une pièce jointe ou un lien (messagerie, blog, carnet de liaison) | M7, M8, B1, C1 | à préparer | à préparer | [pieces-jointes-liens.md](../user-journey/pieces-jointes-liens.md) |
| 3 | Écrire et envoyer un message | M3, M4, M10, M11 | à préparer | à préparer | [messagerie-ecrire.md](../user-journey/messagerie-ecrire.md) |
| 4 | Trier ses messages | M5 | à préparer | à préparer | [messagerie-trier.md](../user-journey/messagerie-trier.md) |
| 5 | Se connecter | A1 à A8 | à préparer | à préparer | [connexion.md](../user-journey/connexion.md) |
| — | Appel avec l'utilisatrice (observation, son compte) | — | à planifier par le PM | — | notes versées dans les fiches de parcours ([TEST.md](../TEST.md), « L'appel ») |

### Conditions communes des tests

| | iOS | Android |
| --- | --- | --- |
| Qui joue | le développeur ou le PM ; l'utilisatrice plus tard | idem |
| Téléphone (modèle, version d'OS) | ❓ | ❓ |
| Lecteur | VoiceOver | TalkBack |
| Build | `poc/accessibility`, override `dev/default` ; commit noté dans chaque fiche | idem |
| Plateforme de recette, compte de test | recette, comptes gérés par le développeur ❓ (lesquels) | idem |
| Outillage de l'agent | simulateur et `idb` si un Mac est disponible, sinon la pré-passe Android tient lieu | émulateur, `adb`, à essayer à l'étape 0 |

Extrapolation (coût par écran, coût d'une passe sur toute l'app, environ 140 écrans d'après `yarn migration-status` du 2026-12-07 sur `feat/navigation`) : à écrire quand deux parcours sont joués.

## Modules

| Module | Parcours | Correctifs d'écran | Report |
| --- | --- | --- | --- |
| `mails` | lire, écrire, trier, pièces jointes | dans le PoC | direct, avant sa bascule |
| `auth` | connexion | dans le PoC (Q9) | à la main sur `src/modules/auth/` |
| `blog` | pièces jointes et liens | par `rich-text-viewer` (vague 1) | `cherry-pick` avec renommage |
| `schoolbook` (carnet de liaison) | pièces jointes et liens | par `src/ui/HtmlContentView.tsx`, si l'appel en confirme l'usage | direct |

## Décisions du 2026-12-07

| # | Question | Décision |
| --- | --- | --- |
| Q1 | Qui demande l'accessibilité ? | Une utilisatrice malvoyante (SUPPORT-5716), qui rappelle que c'est une obligation. Correctifs d'abord ; le rapport attend une demande client ([INTENT.md](../INTENT.md) §2) |
| Q2 | Qui joue les parcours ? | Le développeur et le PM ; l'utilisatrice plus tard, sur un build de test |
| Q3 | Plateforme et compte de test ? | Plateforme de recette ; le développeur gère les comptes |
| Q4 | Livraison ou démonstration ? | Livraison, report facile sur `feat/navigation` ; version cible : Q11 |
| Q5 | Clés de traduction des textes lus ? | Préfixe du module ou du composant, plus un suffixe d'accessibilité (Q5 bis) |
| Q5 bis | Forme du suffixe ? | `-a11y` pour un nom lu (`mails-list-move-a11y`), `-a11yhint` pour une indication ; une clé visible existante au texte identique est réutilisée |
| Q6 | Quelle plateforme ? | Les deux, iOS d'abord |
| Q7 | Appels de la messagerie dans le PoC ? | Oui : complétés dans le commit de l'écran concerné, au moment de son parcours, pas dans celui du composant |
| Q8 | Liens et pièces jointes du contenu riche ? | `rich-text-viewer` en vague 1 (corps des messages, billets de blog) ; `HtmlContentView` (carnet de liaison) testé, corrigé si l'appel en confirme l'usage |
| Q9 | Écrans d'Auth ? | Dans le périmètre ; report à la main sur l'écran réécrit de `feat/navigation` |
| Q10 | Branches et documents ? | Tout sur `poc/accessibility` (correctifs et documents), un commit par sujet, fusionnée en une fois |
| Q11 | Version cible ? | La version qui suit 1.17.10 (en RC) ; `poc/accessibility` se rebase sur sa branche de dev dès qu'elle existe |
| — | Organisation | Vague 1 sur les composants partagés, puis parcours par parcours ; fiches dans `components/` et `user-journey/`, suivi seul dans `journal/` |

## Questions ouvertes

| # | Question | Recommandation |
| --- | --- | --- |
| Q12 | Nom de la branche de dev de la version qui suit 1.17.10, et date de gel ? | Reportée (« on verra », 2026-12-07). À reprendre avant le premier rebase ou au plus tard un mois avant le gel : elle fixe la date de fusion de `poc/accessibility` |

## Prochaines étapes

1. Vague 1 : commits 1 à 5, chacun reporté sur `feat/navigation` dès sa relecture ; menée par un agent lancé par Guillaume ([prompts/vague-1.md](../prompts/vague-1.md)).
2. Appel avec l'utilisatrice (PM, Guillaume) : notes selon [TEST.md](../TEST.md), « L'appel ».
3. Outiller une fois ([TEST.md](../TEST.md), étape 0), puis parcours 1 à 5 dans l'ordre : avant, correctifs d'écran, après ; en tirer le chiffrage du lot messagerie (demande du PM).
4. L'utilisatrice rejoue ; extrapoler et décider de la suite avec l'équipe ; fusion de `poc/accessibility`.
