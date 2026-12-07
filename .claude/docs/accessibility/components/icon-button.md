# Correctif : `IconButton`

> Statut : **commité** (n° 1), pas joué sur téléphone — mis à jour le 2026-12-07

## 1. Le composant

`src/framework/components/buttons/icon/` : un bouton qui n'affiche qu'une icône (`Svg`), `TouchableOpacity` quand `action` est fourni, `View` sinon. Utilisé pour les croix de fermeture (toasts, alertes, modales), l'effacement de la recherche, les flèches des sélecteurs de date, et comme pictogramme d'état.

Écart `dev/1.17.10` → `feat/navigation` : aucun (`git diff -M --stat origin/dev/1.17.10 origin/feat/navigation -- src/framework/components/buttons/icon`, vide le 2026-12-07). Report direct.

## 2. Constats

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| IB-1 | aucun nom : le bouton ne contient qu'une icône, `accessibilityLabel` n'est pas exigé et aucun appel ne le passe | 1.1.1, 4.1.2 | bloquant | audit des boutons, 2026-12-07 |
| IB-2 | aucun `accessibilityRole` | 4.1.2 | majeur | idem |
| IB-3 | zone tactile = taille de l'icône (20 pt par défaut), sans `hitSlop` ; 2 appels sur 33 en passent un | 2.5.8 | majeur | idem |
| IB-4 | pictogramme d'état sans `action` (`ui-success`) : image porteuse d'information non lue | 1.1.1 | majeur | relecture des appels, 2026-12-07 |

## 3. Appels

```bash
F=$(grep -rlE "from '~/framework/components/buttons/icon'" src)
echo "$F" | wc -l
for f in $(echo "$F"); do echo "$(grep -c '<IconButton' $f) $(grep -c accessibilityLabel $f) $f"; done
```

| Appels | Passent un nom | Dans un module | Non vérifiables |
| ---: | ---: | ---: | ---: |
| 33 occurrences dans 19 fichiers (`poc/accessibility`, 2026-12-07) | avant 0 ; après 12 (tout le framework sauf 1 icône décorative) | 20 occurrences, aucune nommée | — |

Framework (13 occurrences) : 11 cliquables nommés, 1 pictogramme nommé, 1 icône décorative sans `action` dans un `Pressable` (`inputs/rich-text/toolbar`, croix de `closeUnderMenuCross`) laissée sans nom, ce qui est correct.

Modules laissés (avertissement en développement, 20 occurrences, 19 cliquables) : `mediacentre/components/resource-card` (6), `debug/screens/log` (3), `widgets/screen-time` (`components/WeekPicker` 2, `screens/home` 1), `mails` (`components/attachments/modal-import` 3, dont le pictogramme `ui-success` ; `components/modal-content-container` 1), `homework-assistance/components/feedback-menu`, `timeline/components/timeline-flash-message`, `user/screens/profile/edit-description`, `viescolaire/presences/components/absence-dates-selector` (1 chacun). Ceux de `mails` se complètent dans le commit de l'écran, au moment de son parcours (Q7).

## 4. Le correctif

- `accessibilityRole="button"` quand `action` est fourni, posé avant `{...props}` (un appel peut le remplacer). `disabled` est déjà rendu en état par `TouchableOpacity`.
- Sans `action`, avec `accessibilityLabel` : `accessible` et `accessibilityRole="image"` (pictogramme lu) ; sans label : décoratif, comme avant.
- `hitSlop` par défaut : `Math.ceil((UI_SIZES.elements.minTouchTarget − taille) / 2)` de chaque côté (12 pour une icône de 20), avant `{...props}` : un `hitSlop` passé par l'appel garde la main (`pickers/day` garde `genericHitSlop`). Constante nouvelle `UI_SIZES.elements.minTouchTarget = 44`, non mise à l'échelle (`src/framework/components/constants.ts`).
- `console.warn` en `__DEV__`, une fois par nom d'icône, pour un cliquable sans `accessibilityLabel`.
- Appels complétés (framework) et textes lus :

| Appel | Clé | Texte | |
| --- | --- | --- | --- |
| `toast` (croix), `alert` (croix), `pages/web-resource-viewer` (croix) | `common-close` | Fermer | nouvelle (absente de `dev/1.17.10`, même texte que sur `feat/navigation`) |
| `pages/web-resource-viewer` (plein écran, selon l'orientation) | `webresourceviewer-fullscreen-a11y` / `webresourceviewer-exitfullscreen-a11y` | Afficher en plein écran / Quitter le plein écran | nouvelles |
| `search-bar` (effacer) | `searchbar-clear-a11y` | Effacer la recherche | nouvelle |
| `pickers/day` (flèches) | `date-week-previous-a11y` / `date-week-next-a11y` | Semaine précédente / Semaine suivante | nouvelles |
| `inputs/rich-text/file-import` (réessayer) | `attachment-tryagain` | Réessayer | existante |
| `inputs/rich-text/file-import` (retirer) | `import-removefile-a11y` | Retirer {{name}} (nom du fichier) | nouvelle |
| `inputs/rich-text/file-import` (pictogramme) | `import-uploaded-a11y` | Importé | nouvelle |
| `list/account/item` (supprimer) | `accountlistitem-remove-a11y` | Supprimer l'identifiant | nouvelle |
| `src/ui/AttachmentGroupImages.tsx` (retirer) | `photospicker-remove-a11y` | Retirer la photo | nouvelle |

Clés ajoutées dans `assets/i18n/fr.json` seulement, près des clés de même préfixe ; à créer dans Phrase.

## 5. Hors du correctif

- **Cliquables imbriqués** (lecteur d'écran : le parent est lu en bloc, le bouton nommé peut devenir inatteignable) : `components/search-bar` (le `TouchableOpacity` conteneur contient le champ et la croix) ; `components/list/account/item` (le `TouchableOpacity` de la ligne contient le bouton supprimer). Correctif probable : `accessible={false}` sur le parent, à jouer au lecteur avant de l'écrire.
- `src/ui/AttachmentGroupImages.tsx` : la photo est un `TouchableOpacity` sans nom (ouvre le carrousel).
- Le label obligatoire dans le type : à la fin des bascules ([later.md](../journal/later.md)).

## 6. Décisions

- 2026-12-07 (Guillaume) : prop optionnelle et avertissement en développement pendant la migration (décision du prompt de la vague 1).
- 2026-12-07 (Guillaume) : cible minimale dans `UI_SIZES.elements.minTouchTarget` (44, non mise à l'échelle), réutilisable par l'œil du mot de passe ; `hitSlop` calculé depuis la taille de l'icône (question ouverte 1 de la version précédente, tranchée).

### Questions ouvertes

Aucune.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | 898 erreurs, 317 fichiers | identique (aucune ligne nouvelle) |
| ESLint (10 fichiers touchés, sortie JSON comparée) | 16 messages | 16 messages, aucun nouveau (2 `import/order` disparus avec l'import de `I18n`) |
| Appels qui passent un nom | 0 / 33 | 12 / 33 (framework complet) |
| `testID` (seulement des ajouts) | — | aucun `testID` touché |
| Diff avec `feat/navigation` | aucun | report direct |
| Android (arbre d'accessibilité, émulateur Pixel 10 Pro, Android 17) | — | pas joué : émulateur lancé le 2026-12-07, mais aucun `IconButton` du framework atteint pendant la passe (toast, recherche, sélecteur de semaine non ouverts) |
| Parcours M6 et croix d'un toast, iOS VoiceOver | KO attendu | pas joué |

À jouer sur l'iPhone (VoiceOver) : croix d'un toast (« Fermer, bouton »), effacement de la recherche, flèches d'un sélecteur de semaine (« Semaine précédente, bouton », état grisé dit « estompé »), retrait d'un fichier dans l'import de pièce jointe (« Retirer <nom>, bouton ») et pictogramme « Importé » ; vérifier que la croix de la recherche et la poubelle d'un compte sont atteignables séparément de leur parent.

## 8. Mesure

Temps passé (agent) : ~40 min (lecture et relevé des appels 10, code et clés 15, mesure tsc/ESLint 10, fiche 5). Questions posées : 1 (où poser la constante 44, règle DESIGN-SYSTEM). À apprendre : la cible 44 manquait dans `constants.ts` — la rule DESIGN-SYSTEM la mentionnera ; zsh ne découpe pas `$FILES` (utiliser un tableau) et ESLint 9 n'a plus le format `unix` (comparer en JSON).
