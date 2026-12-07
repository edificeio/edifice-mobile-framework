# Correctif : `DefaultButton`

> Statut : **à faire** (PR 2) — mis à jour le 2026-12-07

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

`mails` n'est pas basculé : ses 8 appels ne sont pas touchés par la PR (avertissement en développement), ils se complètent à la bascule ou à l'assainissement de `mails`. ❓ Question 1.

## 4. Le correctif

- `accessibilityRole={url ? 'link' : 'button'}` quand le bouton est cliquable.
- `accessibilityLabel={props.accessibilityLabel ?? text}` sur le bouton : le nom reste pendant le chargement.
- `accessibilityState={{ disabled, busy: loading || loadingButton }}`.
- Sans `text` et sans `accessibilityLabel` : avertissement en `__DEV__`.
- `commentField.tsx` complété dans la PR (`common-send`).

## 5. Hors du correctif

- DB-4 (une ligne), DB-5 (couleur), DB-7 (taille) : changent ce qu'on voit, décision de maquette et de thème ; thème réécrit sur `feat/navigation` ([later.md](later.md)).
- DB-6 : un `accessibilityHint` « Ouvre dans le navigateur » ; texte lu nouveau, à valider (question 2).

## 6. Décisions

### Questions ouvertes

1. Les 8 boutons de la messagerie : (1, recommandé) attendre la bascule de `mails`, comme le veut la règle de la migration, et le noter dans sa fiche de migration ; (2) les compléter dans la PR sur `dev/1.17.10` (8 lignes, clés existantes `mails-details-move`, `mails-details-markunread`, `mails-details-restore`, `mails-details-removefromfolder`, `common-delete`), au prix d'un conflit probable à la bascule. Le parcours M5 reste KO avec (1).
2. Lien externe : (1, recommandé) rôle `link` et indice « Ouvre dans le navigateur » ; (2) rôle `link` seul.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint | | |
| Appels cliquables sans nom | 9 | |
| `testID` (seulement des ajouts) | — | |
| Diff avec `feat/navigation` | imports, ouverture d'URL | |
| Parcours A2 (« Se connecter, bouton »), A5, M5, Android | KO attendu | |
| Idem, iOS | KO attendu | |

## 8. Mesure

À remplir.
