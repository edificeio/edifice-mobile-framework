# Correctif : `DefaultButton`

> Statut : **à faire** (n° 2) — mis à jour le 2026-12-07

## 1. Le composant

`src/framework/components/buttons/default/` : bouton à texte et icône, `TouchableOpacity` quand `action` ou `url` est fourni, `View` sinon. Base de `PrimaryButton`, `SecondaryButton`, `TertiaryButton`, `GhostButton` : le correctif les couvre tous.

Écart `dev/1.17.10` → `feat/navigation` : 3 fichiers, 4 lignes ajoutées, 5 retirées (imports et ouverture d'URL), rendu identique (2026-12-07). Le report sur `feat/navigation` touchera des lignes voisines : à vérifier à la PR.

## 2. Constats

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| DB-1 | bouton sans `text` (icône seule) : aucun nom | 1.1.1, 4.1.2 | bloquant | audit des boutons, 2026-12-07 |
| DB-2 | aucun `accessibilityRole` : le texte est lu comme du texte, pas comme un bouton ; un lien (`url`) n'est pas dit lien | 4.1.2 | majeur | idem |
| DB-3 | en chargement, le texte est remplacé par un indicateur : le bouton perd son nom, « occupé » n'est pas dit | 4.1.2, 4.1.3 | majeur | idem |
| DB-4 | libellé sur une ligne (`numberOfLines={1}`) : coupé en grande taille de texte | 1.4.4 | majeur | idem |
| DB-5 | couleur de texte par défaut `grey.graphite` sur blanc à 3,19:1 (« Mot de passe oublié », « Identifiant oublié ») | 1.4.3 | majeur | idem |
| DB-6 | ouverture hors de l'app non dite (icône seule) | 1.1.1 | mineur | idem |
| DB-7 | zones tactiles entre 28 et 42 pt | 2.5.8 | mineur | idem |

## 3. Appels

Famille : 101 occurrences dans 69 fichiers (relevé sur `feat/navigation`, 2026-12-07). Appels cliquables sans `text` ni label :

- barre d'actions de la messagerie en mode sélection : 8 `TertiaryButton`, `src/framework/modules/mails/screens/list/screen.tsx`, lignes 826, 841, 848, 861, 876, 885, 898, 918 (`dev/1.17.10`) ;
- envoi d'un commentaire : `src/framework/components/commentField.tsx` (`testID="button-comment-send"`).

Les 8 appels de la messagerie ne sont pas touchés par ce commit : ils sont complétés dans le commit de l'écran de liste de la messagerie (décision du 2026-12-07, [STATUS.md](../journal/STATUS.md), Q7).

## 4. Le correctif

- `accessibilityRole={url ? 'link' : 'button'}` quand le bouton est cliquable.
- `accessibilityLabel={props.accessibilityLabel ?? text}` sur le bouton : le nom reste pendant le chargement.
- `accessibilityState={{ disabled, busy: loading || loadingButton }}`.
- Sans `text` et sans `accessibilityLabel` : avertissement en `__DEV__`.
- `commentField.tsx` complété dans le commit (`common-send`).

## 5. Hors du correctif

- DB-4 (une ligne), DB-5 (couleur), DB-7 (taille) : changent ce qu'on voit, décision de maquette et de thème ; thème réécrit sur `feat/navigation` ([later.md](../journal/later.md)).
- DB-6 : un `accessibilityHint` « Ouvre dans le navigateur » ; texte lu nouveau, à valider (question 1).

## 6. Décisions

- 2026-12-07 : les 8 boutons de la barre d'actions de la messagerie se complètent dans le commit de l'écran de liste de la messagerie, reporté sur `feat/navigation` avant la bascule de `mails` (on n'attend plus la migration). Clés existantes candidates : `mails-details-move`, `mails-details-markunread`, `mails-details-restore`, `mails-details-removefromfolder`, `common-delete` (Q5 bis de [STATUS.md](../journal/STATUS.md) : clé visible existante réutilisée).

### Questions ouvertes

1. Lien externe : (1, recommandé) rôle `link` et indice « Ouvre dans le navigateur » ; (2) rôle `link` seul.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint | | |
| Appels cliquables sans nom | 9 | |
| `testID` (seulement des ajouts) | — | |
| Diff avec `feat/navigation` | imports, ouverture d'URL | |
| Parcours A2 (« Se connecter, bouton »), A5, iOS | KO attendu | |
| Idem, Android | KO attendu | |

## 8. Mesure

À remplir.
