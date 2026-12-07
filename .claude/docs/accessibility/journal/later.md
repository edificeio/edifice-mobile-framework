# Plus tard

Ce qui est volontairement remis à plus tard. **Ne pas le démarrer sans décision.** Quand un sujet est repris, le retirer d'ici et le noter dans [JOURNAL.md](JOURNAL.md).

## Attend la migration

| Sujet | Depuis | Ce qui attend | Quand |
| --- | --- | --- | --- |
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
| Couper les vibrations | 2026-12-07 | ticket support (rentrée 2026, rapporté par Guillaume) : une utilisatrice avec une prothèse de main demande une préférence pour couper les vibrations, sans laquelle l'app lui est inutilisable. Vibrations dans `src/framework/util/feedback/feedback.tsx` et `myapps/screens/favorites-reorder` (`dev/1.17.10`). Vérifier d'abord si le réglage système (iOS « Vibrations », Android « Retour haptique ») est respecté |
| Cliquables imbriqués | 2026-12-07 | `components/search-bar` (le conteneur `TouchableOpacity` contient le champ et la croix) et `components/list/account/item` (la ligne contient le bouton supprimer) : le bouton nommé peut être inatteignable au lecteur ; `accessible={false}` sur le parent, à jouer d'abord ([icon-button.md](../components/icon-button.md) §5) |
| Liens natifs du contenu riche | 2026-12-07 | `react-native-enriched-html` marque les liens iOS par des attributs maison : correctif natif (`NSLinkAttributeName` ou éléments par lien), par `patch-package` ou en amont, si les actions d'accessibilité du n° 5 ne suffisent pas ([rich-text-viewer.md](../components/rich-text-viewer.md) §5) |
| Boutons d'en-tête sans nom | 2026-12-07 | vus à l'émulateur : retour de la connexion (`header-back`), profil / filtre / ajout de l'accueil (`timeline-*-button`), retour et menu du détail d'un message (TalkBack : « Bouton » seul). Composant de navigation : à traiter avec l'en-tête (`feat/navigation` a `HeaderActionButton`), parcours messagerie pour ceux de `mails` |
| Erreurs au démarrage | 2026-12-07 | LogBox : « Uncaught (in promise) TypeError: null / undefined is not a function » au lancement (Debug, `dev/default`), sans pile ; origine non établie (non rejouée sur la base sans les correctifs) |
| Remonter le protocole de test dans le toolkit | 2026-12-07 | [TEST.md](../TEST.md) devient une référence du skill `accessibilite-mobile`, et l'outillage qui marche une section du skill `simulator`, **après** un premier test joué |
