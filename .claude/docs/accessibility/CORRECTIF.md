# Patron d'un correctif de composant partagé

> L'activité « Corriger » d'[INTENT.md](INTENT.md) : rendre un composant partagé audible, en une PR, sans conflit avec la migration. Les gestes génériques (avant / après par ligne de la grille WCAG) sont dans le skill `accessibilite-mobile` (`/accessibilite-mobile corriger <chemin>`, `references/exemples-correctifs.md`) ; les conventions du dépôt dans `.claude/docs/ACCESSIBILITY.md`. Ce patron dit ce qui est propre au PoC. Écrit le 2026-12-07, à corriger après la première PR.

## Avant de commencer

1. Lire [INTENT.md](INTENT.md), [journal/STATUS.md](journal/STATUS.md), [journal/later.md](journal/later.md), les 3 dernières entrées de [journal/JOURNAL.md](journal/JOURNAL.md), la fiche du composant (`journal/<composant>.md`, sinon la créer depuis [journal/\_template-composant.md](journal/_template-composant.md)).
2. **Vérifier que le composant ne fera pas conflit** avec la migration :

   ```bash
   git fetch origin
   git diff --stat origin/dev/1.17.10 origin/feat/navigation -- <dossier du composant>
   ```

   Vide : on continue. Imports seulement : on continue, et on le note dans la fiche. Rendu ou logique différents : condition d'arrêt.
3. **Mesurer la base**, dans le scratchpad de la session (jamais dans le dépôt) :

   ```bash
   yarn ts-all 2>&1 | grep "error TS" | sed -E 's/^([^(]+)\([0-9]+,[0-9]+\): error (TS[0-9]+).*/\1 \2/' | sort | uniq -c > "$SCRATCHPAD/tsc-avant.txt"
   npx eslint <dossier du composant>
   ```

   Et les appels du composant : fichiers qui l'importent par son chemin, occurrences JSX, combien passent un nom (`accessibilityLabel` ou texte visible). Commande dans la fiche, pour la rejouer après.
4. **Parcours de la fiche joué avant** (ou repris de la fiche du test) : KO attendu.

## Les gestes

| Défaut | Geste | Modèle |
| --- | --- | --- |
| cliquable sans rôle | `accessibilityRole="button"` posé seulement quand il est cliquable ; `link` quand il ouvre une URL | `HeaderActionButton`, `src/app/navigation-new/header/components.tsx` (`feat/navigation`) |
| cliquable sans nom (icône seule) | `accessibilityLabel` traduit, qui dit l'action. **Pendant la migration** : la prop reste optionnelle, un `console.warn` en `__DEV__` signale l'oubli une fois par icône ; elle devient obligatoire dans le type à la fin des bascules ([journal/later.md](journal/later.md)) | esquisse dans `.claude/docs/ACCESSIBILITY.md` (« Label requis mais différé ») |
| nom qui suit un état (afficher / masquer) | le label change avec l'état, ou label fixe et `accessibilityState` | `week-nav.tsx` (`dev/inte`, module `edificepronote`) |
| chargement | label conservé, `accessibilityState={{ busy: true }}` | skill, `references/exemples-correctifs.md` |
| erreur ou retour qui apparaît | `AccessibilityInfo.announceForAccessibility(texte)` | skill, `references/exemples-correctifs.md` |
| zone tactile < 44 pt | `hitSlop` par défaut dans le composant (`genericHitSlop`, `CHEVRON_HIT_SLOP` de `src/framework/components/constants.ts`), sans changer la maquette | `src/framework/components/pickers/day/component.tsx` |
| champ d'identifiant ou de mot de passe | `autoComplete` exact (`username`, `current-password`, `new-password`), jamais `off` | `.claude/rules/ACCESSIBILITY.md` |

Les appels du composant **hors des modules en bascule** qui doivent passer une prop sont complétés dans la même PR. Les appels dans `auth`, `media`, `explorer` (en bascule sur `feat/navigation`) et dans les modules pas encore basculés comme `mails` ne sont pas touchés : l'avertissement en développement les signale, la fiche les liste.

Textes lus : `I18n.get('<clé>')` (`~/app/i18n` sur `dev/1.17.10`). Réutiliser une clé existante quand le texte est le même (`common-close`, `common-send`, `mails-details-move`…) ; une clé nouvelle est proposée au développeur avec son texte, puis créée dans Phrase.

## Conditions d'arrêt

S'arrêter et demander (`AskUserQuestion`, recommandation en premier) quand :

- le composant diffère entre `dev/1.17.10` et `feat/navigation` au-delà des imports ;
- le correctif exige de modifier un écran : un écran se corrige après la bascule de son module ;
- il change ce qu'on voit : couleur, taille, nombre de lignes, maquette ;
- un label différent du texte visible remplacerait un texte qu'un flow Maestro sélectionne (`.maestro/flows/` sur `feat/navigation`) ;
- il faut une dépendance nouvelle (rule `PACKAGE`) ;
- le comportement d'un appel change (ce qu'il fait quand on le touche).

## Vérifier

Comparer à la base :

- `tsc` fichier par fichier : aucune erreur nouvelle ;
- `npx eslint <dossier du composant>` et les fichiers d'appels touchés ;
- `git diff | grep testID` ne montre que des ajouts ;
- appels qui passent un nom : avant → après ; les avertissements restants listés dans la fiche ;
- `git diff --stat origin/feat/navigation -- <dossier du composant>` : seulement le correctif, le report sur `feat/navigation` sera sans conflit ;
- le parcours de la fiche rejoué sur un build de la branche, au lecteur d'écran : KO → OK, qui, quel téléphone. Sans lui : « pas joué ».

Ne jamais dire « ça passe » sans l'avoir lancé.

## La PR

- Un composant, depuis `poc/accessibility`, jamais avec autre chose.
- Description : défauts corrigés (constats de la fiche), appels complétés, appels laissés et pourquoi, clés de traduction nouvelles, parcours à jouer.
- Fiche, [journal/STATUS.md](journal/STATUS.md) et une entrée de [journal/JOURNAL.md](journal/JOURNAL.md) à jour, dans le même commit. Commit seulement sur demande.
