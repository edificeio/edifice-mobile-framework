# Correctif : bouton afficher / masquer du mot de passe

> Statut : **à faire** (n° 3) — mis à jour le 2026-12-07

## 1. Le composant

L'œil de l'écran de connexion est `TextInputCustomToggleIcon` (`src/framework/components/inputs/text/component.tsx`, ligne 50) : un `TouchableOpacity` qui contient un `Svg`, rendu par `TextInput` (`inputs/text`) quand `toggleIconOn` et `toggleIconOff` sont fournis. `PasswordInput` (`src/framework/components/inputs/password/`) le déclenche avec `ui-hide` / `ui-see`.

**Ce n'est pas `src/framework/components/passwordInput.tsx`**, cité par les premiers documents du PoC : celui-là n'est importé que par `src/ui/forms/TextInputLine.tsx` (ancien formulaire d'activation). Constat du 2026-12-07 ([later.md](../journal/later.md)).

Écart `dev/1.17.10` → `feat/navigation` : aucun sur `inputs/text` ni `inputs/password` (2026-12-07).

Appels de `PasswordInput` : connexion (`src/framework/modules/auth/templates/login-credentials/screen.tsx`, `testIDToggle="login-see-password"`), activation (`auth/templates/activation`), changement de mot de passe (`auth/templates/change-password`). Autre appel du bouton bascule : `src/framework/modules/user/screens/profile/edit-hobbies/screen.tsx` (visibilité d'un loisir).

## 2. Constats

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| PT-1 | le bouton bascule n'a ni nom ni rôle ; son état (affiché / masqué) n'est pas dit | 1.1.1, 4.1.2 | bloquant | relecture de `dev/1.17.10`, 2026-12-07 |
| PT-2 | `PasswordInput` force `autoComplete="off"` : le gestionnaire de mots de passe ne propose rien | 3.3.8 | majeur | idem ; à confirmer au parcours A4 |
| PT-3 | zone tactile : icône de 20 pt (`ICON_INPUT_SIZE`) dans le style `toggle`, à mesurer | 2.5.8 | à mesurer | idem |

## 3. Appels

| Appels | Passent un nom | Dans un module en bascule ou non basculé | Non vérifiables |
| ---: | ---: | ---: | ---: |
| `PasswordInput` : 3 ; bouton bascule hors mot de passe : 1 | 0 | les 4 (`auth` sur `dev/1.17.10`, `user`) | — |

Le correctif passe par les composants, pas par les écrans : les 3 écrans d'Auth n'ont pas à changer.

## 4. Le correctif

- `TextInput` (`inputs/text`) : props nouvelles `toggleAccessibilityLabelOn` et `toggleAccessibilityLabelOff` (noms à valider), posées sur le `TouchableOpacity` avec `accessibilityRole="button"` ; avertissement en `__DEV__` si le bouton bascule n'a pas de label.
- `PasswordInput` : « Afficher le mot de passe » / « Masquer le mot de passe » (clés à créer), et une prop `autoComplete` qui vaut `current-password` par défaut ; `change-password` et `activation` passent `new-password`, ce qui touche deux écrans d'Auth (question 1).
- `edit-hobbies` : laissé (avertissement en développement), module `user`.

## 5. Hors du correctif

- `src/framework/components/passwordInput.tsx` et `src/ui/forms/TextInputLine.tsx` : ancien chemin, usage à vérifier avant d'y toucher ([later.md](../journal/later.md)).
- Erreur d'identifiants non annoncée (parcours A3) : écran d'Auth, [connexion.md](../user-journey/connexion.md) §3.

## 6. Décisions

### Questions ouvertes

1. `new-password` pour le changement de mot de passe et l'activation : (1, recommandé) `PasswordInput` reste à `current-password` par défaut dans ce commit ; les deux écrans d'Auth passent `new-password` dans le parcours connexion ([connexion.md](../user-journey/connexion.md) §3), report à la main sur `feat/navigation` ; (2) les modifier dans ce commit, qui mêlerait composant et écrans.
2. État : (1, recommandé) label qui change (« Afficher… » / « Masquer… »), comme les apps de référence des plateformes ; (2) label fixe « Mot de passe visible » et `accessibilityState={{ checked }}`.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint | | |
| `testID` (`login-see-password` inchangé) | — | |
| Diff avec `feat/navigation` | aucun | |
| Parcours A2 (œil) et A4 (gestionnaire), Android | KO attendu | |
| Idem, iOS | KO attendu | |

## 8. Mesure

À remplir.
