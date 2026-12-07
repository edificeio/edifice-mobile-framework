# Correctif : `toast`

> Statut : **à faire** (n° 4) — mis à jour le 2026-12-07

## 1. Le composant

`src/framework/components/toast/` : messages de retour (succès, info, erreur) par `react-native-toast-message`, avec une croix de fermeture (`IconButton`, `component.tsx:134`). 72 appels à `Toast.showError` dans `src/` (2026-12-07).

Écart `dev/1.17.10` → `feat/navigation` : 2 fichiers, 3 lignes (2026-12-07), à relire avant le commit.

## 2. Constats

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| TO-1 | un toast n'est pas annoncé : aucun `announceForAccessibility` ni `accessibilityLiveRegion` dans `src/` | 4.1.3 | majeur | audit des boutons, 2026-12-07 |
| TO-2 | croix de fermeture sans nom | 1.1.1, 4.1.2 | bloquant | IB-1, [icon-button.md](icon-button.md) |
| TO-3 | un toast qui disparaît seul peut partir avant d'être atteint au lecteur ; une action ne doit pas vivre que dans un toast | 2.2.1 | à vérifier au téléphone | grille du skill |

**Limite** : l'erreur d'identifiants de l'écran de connexion n'est pas un toast mais un texte sur place (`testID="login-error"`) : ce correctif ne la rend pas audible (parcours A3, [connexion.md](../user-journey/connexion.md) §3). Elle couvre les erreurs en toast, dont celles des écrans de changement de mot de passe, de CGU et de double authentification (parcours A7).

## 3. Appels

Aucun appel à modifier : l'annonce se fait dans le composant, pour les 72 appels.

## 4. Le correctif

- Annoncer le texte du toast à son affichage (`AccessibilityInfo.announceForAccessibility`), dans le composant.
- Croix nommée (`common-close`) : faite par le commit 1 si `toast` y est complété, sinon ici.
- Durée : la mesurer au téléphone (TO-3) avant de changer quoi que ce soit.

## 5. Hors du correctif

- Erreur de connexion sur place : écran d'Auth, [connexion.md](../user-journey/connexion.md) §3.

## 6. Décisions

### Questions ouvertes

1. Annoncer tous les toasts ou les erreurs seulement : (1, recommandé) tous, un succès non dit est aussi une information perdue ; (2) erreurs seulement.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint | | |
| Diff avec `feat/navigation` | 3 lignes | |
| Parcours A7 ou un toast d'erreur provoqué, Android | KO attendu | |
| Idem, iOS | KO attendu | |

## 8. Mesure

À remplir.
