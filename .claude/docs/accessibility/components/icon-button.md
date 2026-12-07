# Correctif : `IconButton`

> Statut : **à faire** (n° 1) — mis à jour le 2026-12-07

## 1. Le composant

`src/framework/components/buttons/icon/` : un bouton qui n'affiche qu'une icône (`Svg`), `TouchableOpacity` quand `action` est fourni, `View` sinon. Utilisé pour les croix de fermeture (toasts, alertes, modales), l'effacement de la recherche, les flèches des sélecteurs de date.

Écart `dev/1.17.10` → `feat/navigation` : aucun (`git diff --stat`, 2026-12-07).

## 2. Constats

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| IB-1 | aucun nom : le bouton ne contient qu'une icône, `accessibilityLabel` n'est pas exigé et aucun appel ne le passe | 1.1.1, 4.1.2 | bloquant | audit des boutons, 2026-12-07 |
| IB-2 | aucun `accessibilityRole` | 4.1.2 | majeur | idem |
| IB-3 | zone tactile = taille de l'icône (20 pt par défaut), sans `hitSlop` ; 2 appels sur 33 en passent un | 2.5.8 | majeur | idem |

## 3. Appels

```bash
F=$(grep -rlE "from '~/framework/components/buttons/icon'" src)
echo "$F" | wc -l                                   # fichiers
grep -c "<IconButton" $F | awk -F: '{s+=$2} END {print s}'   # occurrences
grep -n "accessibilityLabel" $F                     # appels qui passent un nom
```

| Appels | Passent un nom | Dans un module en bascule ou non basculé | Non vérifiables |
| ---: | ---: | ---: | ---: |
| 33 occurrences dans 19 fichiers (`dev/1.17.10`, 2026-12-07) | 0 | à compter au commit : `mails` (`components/modal-content-container`, `components/attachments/modal-import`), `mediacentre`, `viescolaire`, `user`, `timeline`… | — |

Dans le périmètre du test : `src/framework/components/toast/component.tsx:134` (croix du toast), `src/framework/components/search-bar/component.tsx` (effacement), `src/framework/modules/mails/components/attachments/modal-import/screen.tsx` (2 appels). Liste complète des 30 appels cliquables (relevée sur `feat/navigation`) : audit des boutons du 2026-12-07, annexe « IB-1 ».

## 4. Le correctif

- `accessibilityRole="button"` quand `action` est fourni.
- `hitSlop` par défaut pour atteindre 44 pt autour d'une icône de 20 (modèle : `CHEVRON_HIT_SLOP`, `src/framework/components/constants.ts`) ; un `hitSlop` passé par l'appel garde la main.
- `accessibilityLabel` optionnel pendant la migration, avertissement en `__DEV__` une fois par icône (esquisse dans `.claude/docs/ACCESSIBILITY.md`).
- Appels complétés dans le commit : ceux du framework (`toast`, `alert`, `search-bar`, `pickers/day`, `pages/web-resource-viewer`, `inputs/rich-text/file-import`), avec `common-close` quand c'est une fermeture. Les appels de la messagerie (`modal-import`, `modal-content-container`) : commit de l'écran de la messagerie concerné. Les appels des autres modules : la fiche du module, à sa bascule ou son assainissement.

## 5. Hors du correctif

- `IconButton` sans `action` utilisé comme pictogramme d'état (`ui-success` dans `mails/components/attachments/modal-import/screen.tsx`) : image porteuse d'information non lue, défaut d'appel.
- Le label obligatoire dans le type : à la fin des bascules ([later.md](../journal/later.md)).

## 6. Décisions

- 2026-12-07 (proposé, à valider à la relecture du commit) : prop optionnelle et avertissement en développement pendant la migration ; un label obligatoire casserait la compilation d'appels dans `auth` et `media` sur `feat/navigation`.

### Questions ouvertes

1. Valeur du `hitSlop` par défaut : (1, recommandé) 12 pt de chaque côté (20 + 24 = 44) ; (2) `genericHitSlop`, à mesurer.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint | | |
| Appels qui passent un nom | 0 / 33 | |
| `testID` (seulement des ajouts) | — | |
| Diff avec `feat/navigation` | aucun | |
| Parcours M6 et croix d'un toast, iOS | KO attendu | |
| Idem, Android | KO attendu | |

## 8. Mesure

À remplir.
