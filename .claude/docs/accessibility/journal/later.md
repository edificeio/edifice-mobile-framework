# Plus tard

Ce qui est volontairement remis à plus tard. **Ne pas le démarrer sans décision.** Quand un sujet est repris, le retirer d'ici et le noter dans [JOURNAL.md](JOURNAL.md).

## Attend la migration

| Sujet | Depuis | Ce qui attend | Quand |
| --- | --- | --- | --- |
| Écrans d'Auth | 2026-12-07 | Erreur d'identifiants affichée sur place (`testID="login-error"`), non annoncée (parcours A3) ; `new-password` sur le changement de mot de passe et l'activation ([password-toggle.md](password-toggle.md), question 1) ; appels d'`IconButton` dans `src/modules/auth/` | après la bascule d'`auth` ; à noter dans sa fiche de migration |
| Écrans de la messagerie | 2026-12-07 | 8 boutons de la barre d'actions (M5), `IconButton` de l'import de pièce jointe (M4), et ce que le test trouvera | à la bascule ou à l'assainissement de `mails` ; à noter dans sa fiche de migration |
| Label obligatoire dans les types | 2026-12-07 | `accessibilityLabel` obligatoire quand `IconButton` a une `action`, ou quand `DefaultButton` n'a pas de `text` ; `yarn ts-all` liste les appels restants | à la fin des bascules |
| Contrastes | 2026-12-07 | Couleurs des boutons (`primary.regular` 3,14:1, `grey.graphite` 3,19:1 sur blanc, palette par défaut) ; palettes des marques (`edifice-mobile-config`, privé) | thème réécrit sur `feat/navigation` ; décision de design, marque par marque |
| Libellés sur une ligne, tailles de cibles | 2026-12-07 | `numberOfLines={1}` de `DefaultButton` et `LineButton` ; zones de 28 à 42 pt | décision de maquette |

## Après le PoC

| Sujet | Depuis | Constat |
| --- | --- | --- |
| `CheckboxButton`, `LineButton` | 2026-12-07 | ni rôle ni état coché ; titre coupé ; chargement non dit (audit des boutons). 1 à 3 lignes d'écart avec `feat/navigation` |
| Deuxième famille de boutons (`src/framework/components/button/`, `Pressable`) | 2026-12-07 | non auditée ; décider laquelle des deux familles est la cible |
| Ancien champ mot de passe | 2026-12-07 | `src/framework/components/passwordInput.tsx` (icône cliquable sans nom), importé seulement par `src/ui/forms/TextInputLine.tsx` : vérifier s'il est encore atteint avant d'y toucher, sinon le supprimer |
| Code sans usage | 2026-12-07 | `PictureButton`, `RadioButton`, `ContainerView`, `ContainerTextInput` (audit des boutons) : supprimer dans une PR à part plutôt que corriger |
| Suivi calculé | 2026-12-07 | équivalent de `yarn migration-status` : par module, éléments cliquables et ceux qui déclarent rôle et nom. Utile quand on étend au-delà du PoC ; à décider avec l'équipe |
| Garde-fous automatiques | 2026-12-07 | tests par rôle avec Testing Library (dépendance à ajouter), flows Maestro qui sélectionnent par label, règle de lint maison (le plugin `eslint-plugin-react-native-a11y` ne suit pas ESLint 9+), `pre-review` qui appelle `/accessibilite-mobile revue` |
| Remonter le protocole de test dans le toolkit | 2026-12-07 | [TEST.md](../TEST.md) devient une référence du skill `accessibilite-mobile`, et l'outillage qui marche une section du skill `simulator`, **après** un premier test joué |
