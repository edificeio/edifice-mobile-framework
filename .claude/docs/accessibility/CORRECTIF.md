# Patron d'un correctif de composant partagé

> L'activité « Corriger » d'[INTENT.md](INTENT.md) : rendre un composant partagé, puis un écran d'un parcours, audible, en un commit sur `poc/accessibility`, reporté sur `feat/navigation`. Les gestes génériques (avant / après par ligne de la grille WCAG) sont dans le skill `accessibilite-mobile` (`/accessibilite-mobile corriger <chemin>`, `references/exemples-correctifs.md`) ; les conventions du dépôt dans `.claude/docs/ACCESSIBILITY.md`. Ce patron dit ce qui est propre au PoC. Écrit le 2026-12-07, révisé le même jour (correctifs sur `poc/accessibility` pour la version qui suit 1.17.10, report au fil de l'eau), à corriger après la première PR.

## Avant de commencer

1. Lire [INTENT.md](INTENT.md), [journal/STATUS.md](journal/STATUS.md), [journal/later.md](journal/later.md), les 3 dernières entrées de [journal/JOURNAL.md](journal/JOURNAL.md), la fiche du composant (`components/<composant>.md`, sinon la créer depuis [components/\_template.md](components/_template.md)) ou, pour un écran, celle du parcours (`user-journey/<parcours>.md`, §3).
2. **Mesurer l'écart avec `feat/navigation`**, qui dit le coût du report :

   ```bash
   git fetch origin
   git diff -M --stat origin/dev/1.17.10 origin/feat/navigation -- <dossier>
   ```

   Vide, imports ou fichier déplacé : on continue, et on note l'écart dans la fiche. Fichier réécrit (rendu ou logique différents) : condition d'arrêt, sauf les écrans d'Auth, décidés (report à la main).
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
| lien dans un contenu (message, billet) | rôle `link`, nom = texte du lien ; un lien sans texte reçoit l'URL lisible ou le titre de la cible | à écrire au premier correctif de `rich-text-viewer` |
| pièce jointe | un seul arrêt : nom du fichier, type, taille, action (« ouvrir », « télécharger ») ; l'ouverture et le retour se font au lecteur | à écrire au premier correctif de pièce jointe |
| élément de liste (un message) | un seul arrêt qui dit l'essentiel (expéditeur, objet, date, non lu) ; les actions de l'élément en actions personnalisées (`accessibilityActions`) plutôt qu'en appui long seul | skill, `references/exemples-correctifs.md` |

Dans le commit d'un composant partagé, les appels du framework qui doivent passer une prop sont complétés. Les appels des écrans d'un parcours le sont dans le commit de l'écran, au moment du parcours. Les appels des autres modules ne sont pas touchés : l'avertissement en développement les signale, la fiche les liste.

Textes lus : `I18n.get('<clé>')` (`~/app/i18n` sur `dev/1.17.10`). Une clé visible existante au texte identique est réutilisée (`common-close`, `mails-details-move`…). Sinon, clé nouvelle : préfixe du module ou du composant, suffixe `-a11y` pour un nom lu, `-a11yhint` pour une indication (`mails-list-select-a11y`) ; proposée au développeur avec son texte, puis créée dans Phrase.

## Conditions d'arrêt

S'arrêter et demander (`AskUserQuestion`, recommandation en premier) quand :

- le fichier est réécrit sur `feat/navigation` (rendu ou logique différents, au-delà d'imports ou d'un déplacement), hors écrans d'Auth ;
- le correctif exige de modifier un écran hors des parcours de [user-journey/](user-journey/) ;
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
- le parcours rejoué sur un build de la branche (pour la vague 1 : au premier parcours qui passe par le composant), au lecteur d'écran, iPhone d'abord : KO → OK, qui, quel téléphone. Sans lui : « pas joué ».

Ne jamais dire « ça passe » sans l'avoir lancé.

## Le commit, la PR

- Tout le chantier vit sur `poc/accessibility` (décision du 2026-12-07, [journal/STATUS.md](journal/STATUS.md), Q10), fusionnée en une fois dans la branche de dev de la version qui suit 1.17.10. Pour que la relecture et le report restent possibles : **un commit par sujet** (un composant partagé, ou un écran d'un parcours), jamais deux sujets dans un commit, documents du sujet (fiche, [journal/STATUS.md](journal/STATUS.md), entrée de [journal/JOURNAL.md](journal/JOURNAL.md)) dans le même commit. Commit seulement sur demande.
- Message de commit : défauts corrigés (constats de la fiche), appels complétés, appels laissés et pourquoi, clés de traduction nouvelles, parcours à jouer. La description de la PR finale les reprend, sujet par sujet.
- Documents du chantier : `.claude/` est ignoré, ils s'ajoutent par `git add -f` ([journal/README.md](journal/README.md)).

## Reporter sur `feat/navigation`

Dès qu'un commit de correctif est relu, sans attendre la fusion de `poc/accessibility` : plus on attend, plus la migration avance et plus le report coûte. Le même changement arrivera ensuite par la branche de dev ; identique, il ne fait pas conflit.

```bash
git switch -c fix/a11y/<sujet>-nav origin/feat/navigation
git cherry-pick -x <commit de poc/accessibility>   # -x garde la trace du commit d'origine
```

- Fichier déplacé sur `feat/navigation` (`rich-text-viewer` → `inputs/rich-text/native-viewer`) : `cherry-pick` suit les renommages simples ; vérifier que le diff est arrivé dans le bon fichier.
- Imports différents (`~/app/i18n`…) : garder ceux de `feat/navigation`.
- Écran d'Auth : réécrit dans `src/modules/auth/` sur `feat/navigation`. Ne pas forcer le `cherry-pick` : réappliquer le même geste à la main sur l'écran réécrit (même rôle, même nom, mêmes clés, `testID` inchangés), dans un commit qui cite le commit d'origine, et noter la correspondance dans [user-journey/connexion.md](user-journey/connexion.md) §3.
- Messagerie : tant que `mails` n'est pas basculé, le report va dans `src/framework/modules/mails/` sur `feat/navigation`, et la bascule l'emportera. Si la bascule de `mails` est en cours sur une autre branche, prévenir son auteur avant de reporter.
- Vérifier sur `feat/navigation` : `tsc` et ESLint des fichiers touchés, `testID` inchangés. Rejouer le parcours seulement si le module tourne dans l'app sur cette branche.
- Noter le report dans la fiche (commit, PR) et dans [journal/STATUS.md](journal/STATUS.md).
