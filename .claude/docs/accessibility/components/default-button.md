# Correctif : `DefaultButton`

> Statut : **commité** (n° 2), pas joué sur téléphone — mis à jour le 2026-12-07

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

Comptage (script Python, `poc/accessibility`, 2026-12-07) : fichiers qui importent `buttons/default|primary|secondary|tertiary|ghost` ou `components/buttons`, occurrences JSX de la famille, puis appels sans `text=` ni `accessibilityLabel` entre la balise et sa fermeture.

| Appels | Passent un nom | Dans un module | Non vérifiables (`{...props}`) |
| ---: | ---: | ---: | ---: |
| 102 occurrences dans 75 fichiers | avant 85 / 95 vérifiables ; après 86 / 95 | 9 sans nom, tous dans des modules | 7 |

Appels cliquables sans nom restants (avertissement en développement) :

- barre d'actions de la messagerie en mode sélection : 8 `TertiaryButton`, `src/framework/modules/mails/screens/list/screen.tsx`, lignes 826, 841, 848, 861, 876, 885, 898, 918 : commit de l'écran de liste, parcours [messagerie-trier.md](../user-journey/messagerie-trier.md) (Q7) ;
- `src/framework/modules/media/components/grid/item.tsx:116` (module `media`, hors PoC), relevé à ce commit.

## 4. Le correctif

- `accessibilityRole={url ? 'link' : 'button'}` et, avec `url`, `accessibilityHint` « Ouvre dans le navigateur. » (clé nouvelle `common-openinbrowser-a11yhint`), seulement quand le bouton est cliquable, posés avant `{...props}` : un appel peut les remplacer.
- `accessibilityLabel = props.accessibilityLabel ?? text` après `{...props}` : le nom reste pendant le chargement (le texte est remplacé par l'indicateur).
- `accessibilityState = { busy: loading || loadingButton, disabled: loading || disabled, ...props.accessibilityState }` : mêmes conditions que la désactivation existante du `TouchableOpacity`.
- Cliquable sans `text` ni `accessibilityLabel` : `console.warn` en `__DEV__`, une fois par icône (ou URL).
- `src/framework/components/commentField.tsx` : bouton rond d'envoi nommé `common-send` (« Envoyer »), ou `common-save` (« Enregistrer ») en modification d'un commentaire, comme l'icône (`pictos-send` / `pictos-save`). Clés existantes.

## 5. Hors du correctif

- DB-4 (une ligne), DB-5 (couleur), DB-7 (taille) : changent ce qu'on voit, décision de maquette et de thème ; thème réécrit sur `feat/navigation` ([later.md](../journal/later.md)).
- `media/components/grid/item.tsx:116` : appel sans nom, module hors PoC.
- Un `DefaultButton` non cliquable (`View`) n'a ni rôle ni nom ajoutés : son texte est lu comme du texte, ce qui est correct.

## 6. Décisions

- 2026-12-07 : les 8 boutons de la barre d'actions de la messagerie se complètent dans le commit de l'écran de liste de la messagerie, reporté sur `feat/navigation` avant la bascule de `mails`. Clés existantes candidates : `mails-details-move`, `mails-details-markunread`, `mails-details-restore`, `mails-details-removefromfolder`, `common-delete` (Q5 bis).
- 2026-12-07 (prompt de la vague 1) : lien externe, rôle `link` et indication « Ouvre dans le navigateur. » (question ouverte 1 de la version précédente, tranchée).

### Questions ouvertes

Aucune.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | 898 erreurs | identique |
| ESLint (`buttons/default/component.tsx`, `commentField.tsx`, JSON comparé) | 9 messages | identique |
| Appels cliquables sans nom | 10 | 9 (modules) |
| `testID` (seulement des ajouts) | — | aucun touché |
| Diff avec `feat/navigation` | imports, ouverture d'URL (3 fichiers, 9 lignes) | correctif dans des lignes non modifiées sur `feat/navigation` ; à vérifier au `cherry-pick` |
| Android (émulateur Pixel 10 Pro, Android 17, 2026-12-07) | — | arbre : « Se connecter », « Mot de passe oublié », « Identifiant oublié », « Répondre », « Transférer » en `android.widget.Button` nommés ; police à 200 % : libellés entiers. TalkBack (journal verbeux) : « Répondre. Bouton », puis « Appuyer deux fois pour activer ». Chargement, désactivé et lien : pas joués. Les 3 boutons de l'accueil non connecté sont nommés mais restent `ViewGroup` : composant à identifier |
| Parcours A2 (« Se connecter, bouton »), A5, iOS | KO attendu | pas joué |

À jouer sur l'iPhone (VoiceOver) : bouton « Se connecter » (« Se connecter, bouton »), puis pendant le chargement (le nom reste, « occupé » est dit) ; un bouton désactivé (« estompé ») ; un bouton à URL, par ex. sur l'écran de connexion ou un bouton « lien » (« …, lien », puis l'indication) ; envoi d'un commentaire (blog ou actualités : « Envoyer, bouton »).

## 8. Mesure

Temps passé (agent) : ~25 min (lecture 5, code 10, comptage et mesure 5, fiche 5). Questions posées : aucune. À apprendre : le comptage par `grep` ne voit pas les appels sans texte sur plusieurs lignes ; un petit script qui lit chaque balise jusqu'à sa fermeture le fait (heuristique : une flèche `=>` dans les props trompe un regex `.*?>`).
