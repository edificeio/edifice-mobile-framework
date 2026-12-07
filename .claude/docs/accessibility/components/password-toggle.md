# Correctif : bouton afficher / masquer du mot de passe

> Statut : **commité** (n° 3), pas joué sur téléphone — mis à jour le 2026-12-07

## 1. Le composant

L'œil de l'écran de connexion est `TextInputCustomToggleIcon` (`src/framework/components/inputs/text/component.tsx`) : un `TouchableOpacity` qui contient un `Svg`, rendu par `TextInput` (`inputs/text`) quand `toggleIconOn` et `toggleIconOff` sont fournis. `PasswordInput` (`src/framework/components/inputs/password/`) le déclenche avec `ui-hide` / `ui-see`.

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

```bash
grep -rn "inputs/password'" src | grep import          # écrans qui importent PasswordInput
grep -rn "toggleIconOn" src | grep -v "inputs/text\|inputs/password"   # autres bascules
```

| Appels | Passent un nom | Dans un module | Non vérifiables |
| ---: | ---: | ---: | ---: |
| `PasswordInput` : 6 occurrences dans 3 écrans d'Auth (connexion 1, activation 2, changement 3) ; bascule hors mot de passe : 1 (`user/screens/profile/edit-hobbies`) | avant 0 / 7 ; après 6 / 7 (par `PasswordInput`, sans toucher les écrans) | `edit-hobbies` laissé (avertissement en développement) | — |

## 4. Le correctif

- `TextInput` (`inputs/text`) : props nouvelles `toggleAccessibilityLabelOn` (lu quand `toggleIconOn` est affiché) et `toggleAccessibilityLabelOff`, posées sur le `TouchableOpacity` de la bascule avec `accessibilityRole="button"` ; `console.warn` en `__DEV__` une fois par paire d'icônes si l'un des labels manque.
- Zone tactile : la bascule fait toute la hauteur du champ et `2 × spacing.small + 20` de large (44 sur l'écran de référence, moins sur un petit écran mis à l'échelle) ; `hitSlop` horizontal calculé pour atteindre `UI_SIZES.elements.minTouchTarget` (0 sur l'écran de référence), sans changer la maquette.
- `PasswordInput` : labels « Afficher le mot de passe » (masqué) / « Masquer le mot de passe » (affiché), clés nouvelles `passwordinput-show-a11y`, `passwordinput-hide-a11y` ; prop `autoComplete` qui vaut `current-password` par défaut au lieu de `off` forcé (un appel peut désormais passer `new-password`). Les deux props de label sont retirées du type de `PasswordInput` (il les fixe).
- Écrans d'Auth et `edit-hobbies` non touchés.

## 5. Hors du correctif

- **Activation et changement de mot de passe** : faute d'`autoComplete` passé par l'écran, leurs champs de nouveau mot de passe reçoivent `current-password` (avant : `off`). Le gestionnaire de mots de passe peut y proposer le mot de passe actuel. À corriger dans le parcours connexion ([connexion.md](../user-journey/connexion.md) §3) : `new-password` sur ces champs, report à la main sur `feat/navigation`.
- `edit-hobbies` (module `user`) : bascule de visibilité sans label, avertissement en développement.
- `src/framework/components/passwordInput.tsx` et `src/ui/forms/TextInputLine.tsx` : ancien chemin, usage à vérifier avant d'y toucher ([later.md](../journal/later.md)).
- Erreur d'identifiants non annoncée (parcours A3) : écran d'Auth, [connexion.md](../user-journey/connexion.md) §3.
- `TextInput` transmet aussi ses props au `TextInput` natif (`{...props}`), dont les nouvelles : sans effet, comme `toggleIconOn` aujourd'hui.

## 6. Décisions

- 2026-12-07 (Guillaume) : noms `toggleAccessibilityLabelOn` / `toggleAccessibilityLabelOff`, calqués sur `toggleIconOn` / `toggleIconOff`.
- 2026-12-07 (prompt de la vague 1) : label qui change avec l'état (question 2 de la version précédente) ; `current-password` par défaut, les écrans d'Auth passent `new-password` dans le parcours connexion (question 1).

### Questions ouvertes

Aucune.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | 898 erreurs | identique |
| ESLint (`inputs/text`, `inputs/password`, JSON comparé) | 2 messages | identique |
| `testID` (`login-see-password` inchangé) | — | inchangé (ligne remise en forme seulement) |
| Diff avec `feat/navigation` | aucun | report direct |
| Android (émulateur Pixel 10 Pro, Android 17, 2026-12-07) | — | arbre : `login-see-password` en `android.widget.Button`, « Afficher le mot de passe », puis « Masquer le mot de passe » après un toucher (champ démasqué) ; zone 52 × 57 dp, 52 × 73 dp à 200 %. TalkBack sur l'œil : pas joué. À 200 %, le texte indicatif du champ est coupé (« Saisir le mot de ») : défaut existant de `TextInput`, hors correctif |
| Parcours A2 (œil) et A4 (gestionnaire), iOS | KO attendu | pas joué |

À jouer sur l'iPhone (VoiceOver) : sur l'écran de connexion, l'œil dit « Afficher le mot de passe, bouton », puis après double-tap « Masquer le mot de passe » ; le trousseau iCloud propose l'identifiant enregistré au champ mot de passe (A4) ; sur l'activation, vérifier ce que propose le trousseau (attendu : mot de passe actuel proposé, défaut connu, voir §5).

## 8. Mesure

Temps passé (agent) : ~20 min (lecture 5, code 8, mesure 5, fiche 2). Questions posées : 1, au plan (noms des props). À apprendre : changer un défaut d'un composant (`autoComplete`) se répercute sur des écrans hors du commit ; le noter dans la fiche plutôt que d'élargir le commit.
