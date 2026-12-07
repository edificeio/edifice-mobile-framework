# Correctif : `toast`

> Statut : **commité** (n° 4), pas joué sur téléphone ; choix Android à confirmer à l'émulateur — mis à jour le 2026-12-07

## 1. Le composant

`src/framework/components/toast/` : messages de retour (succès, info, erreur) par `react-native-toast-message`, avec une croix de fermeture (`IconButton`) affichée seulement pour un toast permanent (sans durée) ; un toast à durée affiche une barre de progression à la place. Durée par défaut : 6 s (`TOAST_DURATION`) + 0,4 s d'animation ; toucher le toast met le décompte en pause. 116 appels `Toast.show*` dans `src/`, dont 72 `Toast.showError` (2026-12-07).

Écart `dev/1.17.10` → `feat/navigation` : 2 fichiers, 3 lignes (imports, 2026-12-07), hors des lignes du correctif : report direct.

## 2. Constats

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| TO-1 | un toast n'est pas annoncé : aucun `announceForAccessibility` ni `accessibilityLiveRegion` dans `src/` | 4.1.3 | majeur | audit des boutons, 2026-12-07 |
| TO-2 | croix de fermeture sans nom | 1.1.1, 4.1.2 | bloquant | IB-1, [icon-button.md](icon-button.md) |
| TO-3 | un toast qui disparaît seul peut partir avant d'être atteint au lecteur ; une action ne doit pas vivre que dans un toast | 2.2.1 | à vérifier au téléphone | grille du skill |

**Limite** : l'erreur d'identifiants de l'écran de connexion n'est pas un toast mais un texte sur place (`testID="login-error"`) : ce correctif ne la rend pas audible (parcours A3, [connexion.md](../user-journey/connexion.md) §3). Elle couvre les erreurs en toast, dont celles des écrans de changement de mot de passe, de CGU et de double authentification (parcours A7).

## 3. Appels

```bash
grep -rn "Toast.show" src | wc -l        # 116
grep -rn "Toast.showError" src | wc -l   # 72
```

Aucun appel à modifier : l'annonce se fait dans le composant, pour les 116 appels.

## 4. Le correctif

- `ToastCard` annonce `text1` (le message) à chaque nouveau toast (`toastId` renouvelé), quel que soit son type :
  - iOS : `AccessibilityInfo.announceForAccessibilityWithOptions(texte, { queue: true })`, pour ne pas être coupé par la lecture de l'élément sous le focus ;
  - Android : `AccessibilityInfo.announceForAccessibility(texte)` (annonce simple) **en attendant l'essai à l'émulateur** de la région live (`accessibilityLiveRegion="polite"` sur le texte), que le prompt demande de préférer si TalkBack la lit. Pas d'émulateur dans la session : l'annonce simple est le choix sûr, la région live reste à jouer (question ouverte 1).
- Le libellé d'action (`text2`, bouton tertiaire de la carte) n'est pas annoncé : c'est un bouton, atteignable au balayage tant que le toast est affiché.
- Croix nommée (`common-close`) : faite par le commit 1.
- Durée inchangée (TO-3) : à mesurer au téléphone.

## 5. Hors du correctif

- Erreur de connexion sur place : écran d'Auth, [connexion.md](../user-journey/connexion.md) §3.
- TO-3 : 6,4 s pour atteindre un bouton d'action du toast au balayage, c'est court ; pause seulement au toucher (`onTouchStart`), pas au focus du lecteur. À mesurer au téléphone avant toute décision.
- `View.announceForAccessibility` est déprécié depuis Android 16 (API 36) au profit des régions live et des titres de volets : raison de plus de jouer la région live.

## 6. Décisions

- 2026-12-07 (prompt de la vague 1) : tous les toasts sont annoncés (succès, info, erreur) ; question ouverte 1 de la version précédente, tranchée.

### Questions ouvertes

1. Android : (1, recommandé si TalkBack la lit) région live `polite` sur le texte du toast, à la place de l'annonce ; (2) garder l'annonce simple, dépréciée depuis Android 16. À trancher en jouant un toast d'erreur sous TalkBack (émulateur ou téléphone).

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | 898 erreurs | identique |
| ESLint (`toast/component.tsx`, JSON comparé) | 1 message (`useHeaderHeight` non utilisé) | identique |
| Diff avec `feat/navigation` | 3 lignes (imports) | report direct |
| Toast d'erreur provoqué, Android (TalkBack) | KO attendu | pas joué (aucun toast provoqué pendant la passe du 2026-12-07 ; la question ouverte 1 reste ouverte) |
| Parcours A7 ou toast d'erreur provoqué, iOS (VoiceOver) | KO attendu | pas joué |

À jouer sur l'iPhone (VoiceOver) : provoquer un toast d'erreur (mode avion puis une action réseau, ex. rafraîchir la messagerie) et un toast de succès (ex. enregistrer un brouillon) : le texte est dit une fois, après la phrase en cours ; un toast permanent : sa croix dit « Fermer, bouton » ; noter le temps pour atteindre l'action d'un toast au balayage (TO-3).

## 8. Mesure

Temps passé (agent) : ~15 min (lecture 5, code 3, mesure 4, fiche 3). Questions posées : aucune. À apprendre : sans émulateur, le choix « région live ou annonce » ne se tranche pas ; l'annonce simple est le repli sûr, à remplacer si la région live est lue.
