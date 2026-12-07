# Prompt : vague 1 du chantier accessibilité (composants partagés)

> Lancé par Guillaume dans Claude Code, à la racine de `edifice-mobile-framework`, sur la branche `poc/accessibility`, avec son environnement de dev configuré (dépendances installées, émulateur Android, `adb`, et un Mac si iOS). Commande : `Lis .claude/docs/accessibility/prompts/vague-1.md et exécute-le.` Écrit le 2026-12-07.

---

Tu mènes la **vague 1** du chantier accessibilité de l'app mobile : rendre audibles au lecteur d'écran les composants partagés les plus utilisés, un commit par composant, sur la branche `poc/accessibility`. Le développeur qui t'a lancé (Guillaume) relit, tranche et joue les parcours au téléphone. Tu travailles avec lui, en français.

## Pourquoi

Une utilisatrice malvoyante (ticket SUPPORT-5716) utilise l'app sur iPhone, exclusivement avec VoiceOver. Elle ne peut pas utiliser la messagerie, ni ouvrir les pièces jointes et les liens (messagerie, blog, carnet de liaison). Rien n'a encore été fait côté mobile. La vague 1 corrige les composants partagés d'abord, parce qu'un correctif de composant rend audibles des dizaines d'appels sans toucher aux écrans. Les écrans viendront ensuite, parcours par parcours.

## À lire avant d'écrire une ligne

Dans cet ordre, en entier :

1. `.claude/docs/accessibility/INTENT.md` : pourquoi, périmètre, deux temps (vague 1, puis parcours), règles de conduite (§5).
2. `.claude/docs/accessibility/CORRECTIF.md` : patron d'un correctif (base, gestes, conditions d'arrêt, vérification, commit, report).
3. `.claude/docs/accessibility/journal/STATUS.md` : état, décisions Q1 à Q11, statut de chaque composant.
4. `.claude/docs/accessibility/journal/later.md` (ce qu'il ne faut pas démarrer) et les 3 dernières entrées de `.claude/docs/accessibility/journal/JOURNAL.md`.
5. La fiche du composant que tu traites, dans `.claude/docs/accessibility/components/`.
6. Si le skill `accessibilite-mobile` est installé : son `references/pieges-react-native.md` et `references/exemples-correctifs.md`. Sinon, le dossier ci-dessus suffit.

**Ce qui fait foi.** Les décisions de `.claude/docs/accessibility/` priment sur `.claude/docs/ACCESSIBILITY.md` et sur le skill, écrits avant elles : en particulier, on n'attend plus la migration (`feat/navigation`), on corrige sur `poc/accessibility` et on reporte ensuite ; l'œil du mot de passe est dans `src/framework/components/inputs/text/`, pas dans `passwordInput.tsx`. Le code de la branche fait foi sur tout document : vérifie chaque chemin, symbole et clé de traduction avant de t'en servir.

## État de départ

Lis la colonne « Statut » de `journal/STATUS.md`, section « Vague 1 ». `à faire` : à traiter. `commité` : ne pas le refaire ; relire le diff, le vérifier sur l'émulateur (section « Vérifier sur un appareil »), compléter sa fiche. Au 2026-12-07, les cinq sont `à faire`.

## Décisions déjà prises : ne pas les reposer

| Sujet | Décision |
| --- | --- |
| Branche | Tout sur `poc/accessibility`, un commit par composant ; pas de push, pas de PR, pas de report sur `feat/navigation` sans demande de Guillaume |
| Périmètre de la vague 1 | Le composant et ses appels **dans le framework** (`src/framework/components/`, `src/ui/`). Aucun écran de module : les appels de `mails`, `auth` et des autres modules sont laissés, signalés par l'avertissement en développement, et listés dans la fiche |
| Label manquant | `accessibilityLabel` reste optionnel pendant la migration ; `console.warn` en `__DEV__`, une fois par composant et par cas, quand un cliquable n'a ni texte ni label |
| Clés de traduction | Réutiliser une clé visible au texte identique (`common-close`, `common-send`, `common-delete`…). Sinon clé nouvelle : préfixe du composant ou du module, suffixe `-a11y` pour un nom, `-a11yhint` pour une indication. Ajout dans `assets/i18n/fr.json` seulement (Phrase propage les autres langues), inséré près des clés de même préfixe (le fichier n'est pas trié : ne pas le re-trier). Import : `import { I18n } from '~/app/i18n';` |
| Zone tactile | 44 pt au moins, par `hitSlop` calculé, sans changer la maquette ; un `hitSlop` passé par l'appel garde la main |
| `DefaultButton` avec `url` | Rôle `link` et indication « Ouvre dans le navigateur. » (clé nouvelle `common-openinbrowser-a11yhint`) |
| Œil du mot de passe | Label qui change avec l'état : « Afficher le mot de passe » puis « Masquer le mot de passe » |
| `toast` | Tous les toasts sont annoncés (succès, info, erreur) |
| Rôle et état | Props `accessibility*` (`accessibilityRole`, `accessibilityLabel`, `accessibilityState`, `accessibilityHint`), jamais `role` ni `aria-*`. Rôle posé seulement quand l'élément est cliquable. Rôle et valeurs par défaut posés **avant** `{...props}`, pour qu'un appel puisse les remplacer |
| `testID` | Jamais renommés, jamais traduits ; on peut en ajouter |

## Le travail, composant par composant

Pour chacun, dans l'ordre : suis `CORRECTIF.md` (« Avant de commencer », « Les gestes », « Vérifier », « Le commit, la PR »), puis complète la fiche du composant (§4 correctif, §5 hors du correctif, §6 décisions, §7 vérification, §8 mesure avec le temps passé) et la ligne de `journal/STATUS.md`. Les documents du composant entrent dans son commit (`git add -f .claude/docs/accessibility`, le dossier est ignoré par `.gitignore`).

1. **n° 1 `IconButton`** (`src/framework/components/buttons/icon/`), fiche `components/icon-button.md`. Un premier essai du 2026-12-07 (non gardé) a établi :
   - `accessibilityRole="button"` quand `action` est fourni ; sans `action` mais avec un label, l'icône est une image lue (`accessible`, `accessibilityRole="image"`) : c'est le cas des pictogrammes d'état (`ui-success` de `inputs/rich-text/file-import`) ;
   - `hitSlop` par défaut calculé : `Math.ceil((44 − taille de l'icône) / 2)` de chaque côté (12 pt pour une icône de 20) ;
   - appels du framework à nommer (11 cliquables, 1 pictogramme) : `components/toast` (fermer), `components/alert` (fermer), `components/pages/web-resource-viewer` (fermer ; plein écran, label selon l'état), `components/search-bar` (effacer), `components/pickers/day` (semaine précédente, suivante ; il passe déjà `genericHitSlop`, laissé), `components/inputs/rich-text/file-import` (réessayer avec la clé existante `attachment-tryagain`, retirer un fichier avec interpolation du nom, pictogramme « importé »), `components/list/account/item` (supprimer l'identifiant), `src/ui/AttachmentGroupImages.tsx` (retirer la photo) ;
   - **`common-close` n'existe pas dans `assets/i18n/fr.json` de `dev/1.17.10`** (elle existe sur `feat/navigation`, « Fermer ») : l'ajouter, même texte ;
   - 19 appels de modules restent sans nom (`mediacentre` 6, `debug` 3, `widgets/screen-time` 3, `mails` 3, `homework-assistance`, `timeline`, `user`, `viescolaire`) : les lister dans la fiche, ne pas les toucher ;
   - cliquables imbriqués à noter, pas à corriger ici (section « Vérifier sur un appareil »).
2. **n° 2 `DefaultButton`** (`src/framework/components/buttons/default/`, base de `Primary`, `Secondary`, `Tertiary`, `Ghost`), fiche `components/default-button.md` :
   - `accessibilityRole={url ? 'link' : 'button'}` quand le bouton est cliquable ; indication `common-openinbrowser-a11yhint` quand `url` ;
   - `accessibilityLabel={props.accessibilityLabel ?? text}` : le nom reste pendant le chargement, quand le texte est remplacé par l'indicateur ;
   - `accessibilityState={{ disabled, busy: loading || loadingButton }}` (vérifie les noms réels des props) ;
   - avertissement en développement sans `text` ni `accessibilityLabel` ;
   - appel du framework à compléter : `src/framework/components/commentField.tsx` (`common-send`). Les 8 boutons de la messagerie (`mails/screens/list/screen.tsx`) ne se touchent pas : parcours `user-journey/messagerie-trier.md`.
   - Ne pas toucher : `numberOfLines={1}`, couleurs, tailles (DB-4, DB-5, DB-7 de la fiche).
3. **n° 3 Œil du mot de passe** (`src/framework/components/inputs/text/component.tsx`, `TextInputCustomToggleIcon` ; `src/framework/components/inputs/password/`), fiche `components/password-toggle.md` :
   - `TextInput` : deux props nouvelles pour les labels de la bascule (noms à proposer à Guillaume, par exemple `toggleAccessibilityLabelOn` / `toggleAccessibilityLabelOff`), posées sur le `TouchableOpacity` avec `accessibilityRole="button"` et une zone de 44 pt ; avertissement en développement si la bascule n'a pas de label ;
   - `PasswordInput` : les deux labels (clés nouvelles, par exemple `passwordinput-show-a11y`, `passwordinput-hide-a11y`) et une prop `autoComplete` qui vaut `current-password` par défaut au lieu de `off` ;
   - les écrans d'Auth (`new-password` sur l'activation et le changement de mot de passe) et `user/screens/profile/edit-hobbies` ne se touchent pas : parcours `user-journey/connexion.md`.
4. **n° 4 `toast`** (`src/framework/components/toast/`), fiche `components/toast.md` :
   - annoncer le texte de chaque toast à son affichage, dans le composant, pour tous ses appels (72 rien que pour `Toast.showError`) ; sur iOS `AccessibilityInfo.announceForAccessibilityWithOptions(texte, { queue: true })`, pour ne pas être coupé ; sur Android, une région live (`accessibilityLiveRegion="polite"`) sur le texte du toast si elle est lue au TalkBack, sinon l'annonce simple : à trancher en le jouant sur l'émulateur ;
   - la croix est nommée par le n° 1 (`common-close`) ;
   - ne pas changer la durée d'affichage : la mesurer au téléphone d'abord (TO-3 de la fiche).
5. **n° 5 `rich-text-viewer`** (`src/framework/components/rich-text-viewer/` : corps des messages, billets de blog, et 4 autres modules ; liens et aperçus de pièces jointes) : **pas de fiche encore**.
   - D'abord, en lecture seule : audit du dossier (avec le skill, `/accessibilite-mobile audit src/framework/components/rich-text-viewer`, sinon à la main avec la grille), puis fiche `components/rich-text-viewer.md` depuis `components/_template.md`. Rendus à couvrir : un lien (rôle `link`, nom = texte du lien), une pièce jointe (un seul arrêt : nom, type, taille, action), une image.
   - Mesure l'écart avec `feat/navigation`, où le dossier est déplacé : `git diff -M --stat origin/dev/1.17.10 origin/feat/navigation -- src/framework/components/rich-text-viewer`.
   - **Arrête-toi** et présente le plan à Guillaume (`AskUserQuestion`, recommandation en premier) avant d'écrire le code : c'est le composant le moins connu de la vague.

## Mesurer, sans jamais conclure « ça passe » sans l'avoir lancé

Le dépôt a de la dette : on compare à la base, pas à zéro (*Clean as You Code*). Fichiers de mesure dans un dossier temporaire, jamais dans le dépôt.

```bash
# base tsc avant le composant (899 erreurs dans 454 fichiers au 2026-12-07)
yarn ts-all 2>&1 | grep "error TS" | sed -E 's/^([^(]+)\([0-9]+,[0-9]+\): error (TS[0-9]+).*/\1 \2/' | sort | uniq -c > "$TMP/tsc-avant.txt"
# après : même commande vers tsc-apres.txt, puis diff ; aucune ligne nouvelle
# ESLint des fichiers touchés, avant (git stash) et après, comparés de la même façon
git diff | grep -i "^[-+].*testID"   # seulement des ajouts
```

`yarn install` peut ajouter un retour à la ligne final à `package.json` : ne pas le commiter.

## Vérifier sur un appareil

Ce que le code déclare n'est pas ce que le lecteur d'écran dit. Pour chaque composant, vérifie au moins sur l'émulateur Android, puis demande à Guillaume de jouer sur iPhone avec VoiceOver ce que la fiche liste (§7).

- **Compte** : le compte de test de la plateforme de recette fourni par Guillaume. **Jamais un compte réel** : l'app contient des données de mineurs, et ce que tu lis (captures, arbre d'accessibilité) part chez le fournisseur du modèle. Une capture ou un arbre qui montre des données réelles : supprime-le sans le lire et préviens.
- **Arbre d'accessibilité** : `adb shell uiautomator dump /sdcard/ui.xml && adb pull /sdcard/ui.xml "$TMP/"`, puis cherche l'élément par son `content-desc` (le label) ; regarde `clickable`, `class` (un rôle `button` devrait donner `android.widget.Button`, à vérifier) et `bounds` (zone tactile). Un élément cliquable sans `content-desc` ni texte est un défaut.
- **Texte agrandi** : `adb shell settings put system font_scale 2.0`, puis remettre `1.0`.
- **TalkBack par `adb`**, à essayer une heure au plus, résultat noté dans `journal/JOURNAL.md` et dans `TEST.md` (« L'outillage ») : TalkBack installé depuis le Play Store de l'émulateur, activé par `adb shell settings put secure enabled_accessibility_services com.google.android.marvin.talkback/com.google.android.marvin.talkback.TalkBackService`, et ce qu'il prononce lu dans `adb logcat` (journalisation verbeuse dans les paramètres développeur de TalkBack). Si ça ne marche pas au bout d'une heure, continue sans et note ce qui a manqué.
- **iOS**, si un Mac est disponible : simulateur et Accessibility Inspector (ou `idb ui describe-all`). VoiceOver n'existe pas dans le simulateur : seul l'iPhone de Guillaume le dit.
- Cherche à chaque appel complété si un **ancêtre** est un `TouchableOpacity` ou un `Pressable` : le lecteur lit le parent d'un bloc, et le bouton nommé devient inatteignable. Déjà repérés : `components/search-bar` (un `TouchableOpacity` qui contient le champ et la croix d'effacement) et `components/list/account/item` (un `TouchableOpacity` qui contient le bouton supprimer) ; correctif probable : `accessible={false}` sur le parent, à jouer d'abord. Note-le dans la fiche, ne le corrige pas dans le commit d'un autre composant.

Ce qui n'a pas été joué au lecteur d'écran s'écrit « pas joué ». N'écris jamais « accessible » ni « conforme ».

## Conditions d'arrêt : demande à Guillaume (`AskUserQuestion`, recommandation en premier)

- le correctif change ce qu'on voit (couleur, taille, nombre de lignes, maquette) ou ce que fait un appel quand on le touche ;
- il faut modifier un écran de module ;
- un label différent du texte visible remplacerait un texte qu'un test e2e sélectionne ;
- il faut une dépendance nouvelle ;
- `tsc` ou ESLint montre une erreur nouvelle que tu ne sais pas corriger dans le périmètre ;
- seul un compte réel permet d'atteindre un écran ;
- avant le code du n° 5.

## Fin de session, même interrompue

1. Fiches et `journal/STATUS.md` à jour ; une entrée en tête de `journal/JOURNAL.md` (fait, décidé, vérifié, en suspens, temps passé, prochaine étape).
2. Les quinze minutes d'`INTENT.md` §8 : ce que le skill `accessibilite-mobile` ou les conventions doivent apprendre de cette session, écrit dans le journal.
3. Ton dernier message, qui se suffit à lui-même : par composant, le commit, ce qui a été vérifié et comment, ce qui reste « pas joué » et ce que Guillaume doit jouer sur l'iPhone ; puis trois lignes *Fait / En cours / Reste* et la prochaine action.
