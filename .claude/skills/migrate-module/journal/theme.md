# Chantier : thème 1D / 2D et design system

> Statut : écrit (lots 1 à 8, non commité, parcours à jouer dans l'app) — mis à jour le 2026-12-01

Étape 1 du portage de dev/comm (inventaire : [inventaire-dev-comm.md](inventaire-dev-comm.md) §5). Elle est faite à la main, avec sanitisation et code review. Ce n'est pas un `/migrate-module` : le code de dev/comm est réécrit sur le nouveau framework.

**Source** : `feat/rn86`, dont le thème est identique à `dev/comm`. **Cible** : `feat/navigation`.

## 1. Périmètre

**Dans le périmètre**

- **Le modèle de thème** :
  - plusieurs thèmes par marque, déclarés dans l'override ;
  - identité de chaque thème : `id`, niveau, nom, moods ;
  - tous les tokens de design de dev/comm (D10).
- **Le choix du thème** :
  - au démarrage (cache de l'appareil) ;
  - à l'ouverture d'une session (préférence du compte, sinon choix automatique selon `structuresLevels`) ;
  - par l'utilisateur, dans l'écran `user/theme`.
- **Le stockage**, compatible avec la config et les valeurs de dev/comm : le thème choisi est enregistré par son **index** (D1, révisée).
- **La navigation** (`src/app/navigation-new`), dont les options dépendent du thème : barres, ligne décorative, style de la status bar, onglet actif.
- **Les consommateurs des tokens**, dans le framework, les modules nouveaux **et les anciens modules** (D12).

**Hors du périmètre**

- Le module `home` et les widgets (étapes suivantes). Leurs tokens (`palette.cantine`…) sont pris, leurs consommateurs non.
- **L'onglet selon le niveau** (`homework` en 1D, `communities` en 2D) : fait le 2026-12-08, avant la bascule de `homework` (D9, révisée).
- **Le patch `@react-navigation/elements`** de dev/comm (`HeaderButton` via gesture-handler) : inutile désormais (D13).
- **Le patch `react-native-restart+0.0.28`** : la 0.0.29 relance le processus sous Android (`ProcessPhoenix`), à vérifier dans l'app.
- **La réorganisation de « Mon compte » en sections** (IMPULS-6275) : migration de `user`.

## 2. Existant

**dev/comm** (fichiers de référence, sur `feat/rn86`) :

- `src/app/theme.ts` (~700 lignes) contient :
  - les types (`IControlColors`, `IButtonColors`, `ISelectionColors`, `ICheckboxColors`, `THEME_LEVEL`, `MoodName`) ;
  - les valeurs par défaut des tokens ;
  - la construction des thèmes : `deepmerge(deepmerge(default, override).init(), override)` ;
  - le stockage : index en `Storage.global` sous `theme`, plus `@<userId>.user.theme` ;
  - `setTheme(index)`, `setThemeAfterLogin(structuresLevels)`.
- `src/framework/modules/user/screens/theme/` : écran (`DropdownPicker`, puis `Alert`, puis `setTheme`).
- `user/rights.ts` : `getSwitchThemeRight` (`UserBookController|userBookSwitchTheme`).
- `auth` : `structuresLevels` (userinfo, puis session) ; `performPostLoginAction` appelle `setThemeAfterLogin` en dernier.
- `src/framework/util/appConf.ts` : `level`, `is1d`, `is2d` supprimés.
- `src/app/navigation/layout.tsx`, `main-navigation.tsx`, `leaf-stack.tsx` (**ancienne navigation**) et `framework/components/navigation/bar-background/` : barres selon le thème.

**feat/navigation**

- `src/app/theme.ts` = base `773ac58c0`, plus `ThemeColorName`, `isThemeColorName`, `getThemeColorShades` et `profileTypes.External`.
- `src/app/navigation-new/theme.ts` (`navigationLightTheme`), `screen/options.tsx`, `navigators/tabs.tsx` : couleurs fixes (`primary`, `text.inverse`, `text.light`). **Aucune option de status bar** : volontairement ignorée en attendant ce chantier.
- L'ancienne navigation (`src/app/navigation/*`) n'est plus montée : seuls d'anciens modules l'importent encore.
- `src/framework/components/status-bar.tsx`, `screen/types.ts` (`statusBar`) et la prop `statusBar` de `PageView` existent encore.
- `src/modules/user` n'a qu'un accueil provisoire. La migration de `user` est reportée ([user.md](user.md)).
- `react-native-restart` 0.0.29, sans patch. L'edge-to-edge est intégré.
- `src/util/types.ts` (ex-`src/utils/types.ts`) a `DeepPartial`, pas `ValueOf`.

**Config des marques** (`edifice-mobile-config`) : `__overrides__` est sur `main` (ancien format, `level: "1d"` dans `one/*/appconf.ts`). Le format `{ themes: [...] }` est sur `origin/feat/rn86`, qui change aussi :

- les tokens des thèmes ;
- le retrait de `level` des `appconf.ts` ;
- le retrait de `android:statusBarColor` dans les `styles.xml` (edge-to-edge) ;
- `one/common/modules.ts`, sans effet sur le nouveau registre ([later.md](later.md), liste des modules par marque).

**Ce qui dépend du niveau sur dev/comm** (vérifié le 2026-12-01) :

- **Premier onglet** : home (2D) ou timeline (1D), par `hasRight`.
- **Onglets** : cahier de textes (1D), communautés (2D).
- **Hôte des écrans ouverts par une notification** (`getHomeTabRouteName`).
- **Ouverture depuis Mes applis et redirection après création** : dans l'onglet du module ou dans Mes applis.
- **Droit `presences2d`** (`!theme.is1D`, provisoire).
- **Images et libellés d'humeur**, place de l'humeur dans le profil.
- **Libellés et mise en page de Présences.**

Le contenu de Mes applis ne dépend pas du niveau. Le droit `userBookSwitchTheme` ne sert qu'au lien vers l'écran. **Le lien entre le niveau et ces fonctions est voulu** (2026-12-01).

## 3. Comportements à conserver

- **Choix automatique** : `'1D'` si `structuresLevels` n'est pas vide et ne contient aucun `2`, sinon `'2D'` ; puis le premier thème de ce niveau.
- **Changement de thème** : il redémarre l'app (le thème est figé au chargement du code).
- **Lien « Changer le thème »** : visible si la marque a plus d'un thème **et** si le compte a le droit `userBookSwitchTheme`.
- **Libellés des moods** : clés `user-profile-mood-<m>-<1d|2d>` et `timeline-notiftype-mood-<m>-<1d|2d>`, déjà dans `fr.json`.
- **Clés i18n de dev/comm** :
  - `user-theme-{title,toptitle,text,alerttitle,alerttext,displayname-1d,displayname-2d}` ;
  - `user-page-edittheme`.
- **Valeurs par défaut des tokens** : identiques à dev/comm (une marque sans override garde son rendu).
- **Config des marques** : format de dev/comm (`{ themes: [...] }`, sans `id`), inchangé (D1).
- **Thème choisi** : enregistré par son index dans `themes[]`, comme dev/comm. Celui d'une build `comm` est retrouvé après la mise à jour (D4).

## 4. Défauts de conception de dev/comm corrigés au passage

| # | Constat | Correction | Statut |
|---|---|---|---|
| 1 | Le thème est enregistré par sa position dans `themes[]` : si l'ordre change, l'app affiche un autre thème sans erreur | `id` déclaré par l'override | noté : **prochain chantier** (D1 révisée, compatibilité avec la config de dev/comm) |
| 2 | Le choix automatique est enregistré comme un choix de l'utilisateur, et pas toujours (`setTheme` ne fait rien si l'index est déjà actif) : le niveau de la première connexion devient définitif | Seul l'écran écrit la préférence ; sans préférence, choix recalculé à chaque session | à faire au portage |
| 3 | Thème appliqué tout à la fin de la connexion (après Mes applis, l'inscription aux push non attendue, `oneSessionId`) : le redémarrage coupe ou refait ce travail | Juste après l'enregistrement du compte, avant le démarrage des modules (D6) | à faire au portage |
| 4 | Clé `theme` à la racine du stockage, sans namespace | Clé namespacée | noté : **prochain chantier** (D15 : clé gardée telle quelle) |
| 5 | `theme.ts` importe `framework/modules/user/storage` : import circulaire, vers un module non migré | Stockage du thème dans `src/app/theme/` (D5) | à faire au portage |
| 6 | L'écran présélectionne le premier thème **du même niveau**, faux avec plusieurs thèmes par niveau | `getCurrentThemeIndex()` | à faire au portage |
| 7 | `setTheme` : `catch` vide marqué « ToDo » | Log de l'erreur | à faire au portage |
| 8 | Onglet selon le niveau par une fonction `displayAs` qui ignore ses arguments, réévaluée à chaque session | liste des onglets par niveau, `src/app/config/tabs.ts`, résolue au chargement (D9, révisée le 2026-12-08) | [later.md](later.md) |

## 5. Cible

### 5.1 `src/app/theme/` (même chemin d'import `~/app/theme`)

L'import par défaut reste le thème actif : les consommateurs ne changent pas.

- **Types** :
  - `ITheme` complet de dev/comm (tokens, `level`, `is1D`, `displayName`, `moods`) ;
  - `THEME_LEVEL`, `ThemeLevel`, `MoodName` ;
  - `CustomThemeOverride = DeepPartial<Pick<ITheme, 'color'|'palette'|'ui'|'legacy'>> & Pick<ITheme, 'displayName'|'level'>`, identique à dev/comm.
- **Construction** : comme dev/comm. Sans thèmes déclarés : un seul thème par défaut.
- **Lecture** :
  - `themes` ;
  - `getThemes(): { displayName, level }[]` ;
  - `getCurrentThemeIndex()`.
- **Règles pures, testées** :
  - `resolveThemeLevel(structuresLevels?)` ;
  - `pickTheme({ preferredIndex, structuresLevels })`, dans cet ordre : l'index préféré s'il est valide (D2) ; sinon le premier thème du niveau calculé (D3) ; sinon le premier.
- **Actions** :
  - `setTheme(index)` : choix explicite, appelé par l'écran seulement. Il écrit la préférence du compte et le cache de l'appareil, puis redémarre.
  - `applyAccountTheme(session)` : appelé par `auth`. Il appelle `pickTheme`, écrit le cache de l'appareil seulement, et redémarre si le thème change.
- **Stockage** : valeur = **index** (nombre), clés et format identiques à dev/comm (D1 révisée, D15).
  - Appareil, thème appliqué : `Storage.global`, clé brute `theme`. Elle est lue de façon synchrone au chargement, avant le provider des migrations.
  - Compte, thème choisi par l'utilisateur : `Storage.account({ namespace: 'user' })`, clé `theme`, qui donne `@<userId>.user.theme`. Un test unitaire vérifie cette clé. Le futur module `user` ne doit pas réutiliser la clé `theme` de son namespace.
  - Aucune migration.

### 5.2 Autres couches

| Couche | Changement |
|---|---|
| `auth` : `service/types.ts`, `model/index.ts`, `service/adapter.ts` | `structuresLevels` dans `IUserInfoBackend`, le modèle de session et l'adapter. Pas de persistance : la restauration relit `userinfo` |
| `auth` : `flows/set-active-account.ts` | `applyAccountTheme(nextSession)` au début de l'étape 4, après `setAccount`, sous `!requirement`, avant `runSetupCommits` / `startSession` (D6). Il est idempotent, donc il vaut aussi pour la fin d'un requirement |
| `src/modules/user` | Écran `user/theme` (`defineScreen`, titre par `options`). Règle `canSwitchTheme(authorizedActions)` dans `model/business.ts`, testée. Lien dans l'accueil provisoire (D7, D8) |
| `src/app/navigation-new` | Options selon le thème (§5.3) |
| `src/util/types.ts` | `ValueOf` ; `typedMemo` seulement si un consommateur le demande |
| `assets/i18n/fr.json` | Clés de §3 (D11) |
| `appConf` | `level`, `is1d` et `is2d` supprimés, leurs lectures passent au thème (D16) |

### 5.3 Navigation selon le thème (`src/app/navigation-new`)

dev/comm modifiait l'ancienne navigation, qui n'est plus montée : tout se refait ici.

- **`theme.ts`** (`navigationLightTheme`) : `card` = `ui.navigation.navBar.background`, `primary` / `text` = `navBar.tint`.
- **Barre du haut** :
  - si le thème a `ui.navigation.line` : `headerBackground` = composant `BarBackground` (fond + ligne SVG `preserveAspectRatio="none"`) et `headerShadowVisible: false` ;
  - `statusBarStyle: theme.ui.navigation.statusBarStyle` pour les piles ;
  - `transparentHeaderOptions` pour les écrans à en-tête transparent (carrousel de `media`…) ;
  - zone tactile minimale de 44 (`UI_SIZES.navigation.headerButtonSizeIOS`) pour les items de `header/`.
- **Tab bar** (`navigators/tabs.tsx`, où sont aussi ses options `tabsOptions`, `TabBarButton`, `TabBarBackground` et `tabBarStyles` depuis le 2026-12-02) :
  - `tabBarActiveTintColor` = `tabBar.tintFocus`, `tabBarInactiveTintColor` = `tabBar.tintBlur`, fond `tabBar.background` ;
  - si le thème a une ligne : `tabBarBackground` = `BarBackground`, plus la hauteur de dev/comm ;
  - si le thème a `tabBar.highlight` : pastille derrière l'icône de l'onglet actif ;
  - libellé en gras sur l'onglet actif.
- **Status bar** : `framework/components/status-bar.tsx` est supprimé, ainsi que `ScreenViewProps` / la prop `statusBar` de `PageView` et `ScreenView`. Mails passe en `dark` en mode sélection ou recherche (`setOptions`).

### 5.4 Consommateurs des tokens (relevé du 2026-12-01)

Relevé : 99 fichiers du diff net de dev/comm écrivent un token. 73 existent au même chemin sur `feat/navigation`, 26 ont changé de place ou n'existent pas.

**Framework (`src/framework/components`, `src/ui`, `src/framework/util`)**

| Sujet | Fichiers |
|---|---|
| Boutons | `button/{primary,secondary,terciary,styles}`, `buttons/{primary,secondary,tertiary,line}` |
| Contrôles | `checkbox.tsx`, `buttons/radio/*`, `toggle/*` |
| Alertes | `alert/component.tsx`, `toast/component.tsx` |
| `ui.dayPicker` | `pickers/day/*` |
| Tailles | `constants.ts` (`UI_SIZES.elements.{checkbox,radio,toggle}`, `UI_SIZES.navigation.headerButtonSizeIOS`, `segmentedControl.segmentWidth`, `UI_SHADOWS.card`, `CHEVRON_HIT_SLOP`), `segmented-control/styles.ts` |
| `accent` | `attachment`, `card`, `commentField`, `dateTimePicker`, `empty-screens/*`, `explorer/resource-picker`, `inputs/rich-text/{editor/editor.js,file-import/screen.tsx}`, `loading`, `modals/bottom-sheet/header`, `text/index.tsx`, `swipeableList`, `util/htmlParser/nuggetRenderer.tsx`, `src/ui/{Attachment,Loading}.tsx` |
| Barres | `components/navigation/{index,navbar-action/*}` |

`navigation/bar-background/*` est nouveau. `navbar-profile-button` appartient à `home`.

**Modules nouveaux ou basculés**

- `src/modules/auth` : équivalents de `discovery-class`, `account-selection`, `onboarding`, `requirement-terms`, `wayf`, `mfa`.
- `src/modules/myapps` : filtres et onboarding.
- `src/modules/media/screens/carousel/{screen,navbar}.tsx`.
- `framework/modules/blog` : `create-post`, `edit`.
- `framework/modules/support/screens/create-ticket`.

**Anciens modules (D12)**

| Module | Fichiers |
|---|---|
| `communities` | `community-info-bottom-sheet/styles`, `use-community-navbar`, `join-confirm` |
| `form` | `FormDistributionListModal`, `FormFileCard`, `distribution/styles` |
| `mails` | `modal-import`, `fields/contact`, `fields/styles`, `details/*`, `list/screen` (status bar) |
| `mediacentre` | `filter-button`, `resource-list`, `resource-section` |
| `news` | `details/screen` |
| `schoolbook` | `SchoolbookWordDetailsCard` |
| `presences` | `declare-absence`, plus pour D16 : `call-card`, `history-event-card`, `rights`, `call-list`, `event-list` |
| `edt` | `home/screen` (`dayPicker`) |
| `workspace` | `file-list/styles` |
| `user` (ancien) | `home` (`headerImage`), `lang/styles`, `legal-notice`, `profile/*`, `edit-moodmotto/*`, `PushNotifsTopicsListScreen` |
| `timeline` | `notification-top-info`, `notification/component` (moods) |

`widgets/screen-time/WeekPicker` et `home` sont hors du périmètre.

## 6. Plan par lots

Chaque lot compile, se relit et se valide seul. Chaque lot comprend sa sanitisation (conventions, règles d'écriture) et finit par une code review.

0. **Préalable (toi)** : dans `edifice-mobile-config`, la branche `feat/rn86` convient telle quelle (format de dev/comm). Une branche `feat/navigation` n'est utile que si la config doit évoluer pour ce chantier. **Ne jamais changer l'ordre des thèmes** : c'est l'index qui est enregistré sur les appareils.
1. **Noyau du thème** : `src/app/theme/` (types, tokens et valeurs par défaut, construction, règles pures et tests, stockage, actions), plus `ValueOf`. **C'est ici que `__overrides__` bascule sur la config de dev/comm** (§7, D14).
2. **Session** : `structuresLevels` dans `auth`, puis `applyAccountTheme` dans `setActiveAccount`.
3. **Écran** : `user/theme`, `canSwitchTheme`, lien, i18n.
4. **Navigation** : §5.3, dont la suppression du composant `StatusBar`.
5. **Composants du framework** : §5.4, framework.
6. **Modules nouveaux ou basculés** : §5.4.
7. **Anciens modules** : §5.4 (D12), et suppression de `appConf.level`, `is1d` et `is2d` (D16).
8. **Clôture** : relecture d'ensemble, parcours joués (iOS et Android) :
   - premier lancement après la mise à jour depuis une build `comm` ;
   - première connexion d'un compte 1D ;
   - changement de compte 1D ↔ 2D ;
   - choix dans l'écran ;
   - redémarrage.

   Puis ce journal, [STATUS.md](STATUS.md) et [JOURNAL.md](JOURNAL.md).

## 7. Décisions

Toutes prises le 2026-12-01.

| # | Décision | Raison |
|---|---|---|
| D1 | **Révisée le 2026-12-01** : pas d'`id`. Le thème choisi reste enregistré par son index, et la config garde le format de dev/comm. Le passage à un identifiant stable fera l'objet d'un prochain chantier | Compatibilité avec la config de dev/comm, malgré la fragilité connue (§4, n° 1) |
| D2 | Une préférence invalide (index hors de la liste) est ignorée : choix automatique | Ne pas faire passer un compte 1D sur un thème 2D |
| D3 | Choix automatique : le premier thème du niveau calculé, dans l'ordre de l'override | Pas de champ de config en plus tant qu'il n'y en a pas besoin |
| D4 | Les builds `comm` sont en production : leurs valeurs (index) sont reprises | Données de l'appareil conservées |
| D4 bis | Au chargement, le thème lit sa valeur avant les migrations, qui tournent dans un provider React | Le thème est figé au chargement du code (mécanisme : §8 Q1) |
| D5 | Dossier `src/app/theme/` ; le stockage est déclaré dans ce dossier, pas dans le module `user`. Clés : D15 | Règles testables ; l'app n'importe pas le module `user` |
| D6 | Thème appliqué juste après l'enregistrement du compte, avant le démarrage des modules | Pas de travail coupé par le redémarrage ; reste simple |
| D7 | Écran `user/theme` dans `src/modules/user`, lien dans l'accueil provisoire | Utilisable sans attendre la migration de `user` |
| D8 | Lien si plus d'un thème **et** droit `userBookSwitchTheme` | Comme dev/comm |
| D9 | Onglet selon le niveau (révisée le 2026-12-08, développeur, avec `homework`) : **une liste des onglets par niveau du thème** (`src/app/config/tabs.ts`, `Record<ThemeLevel, AllModulesNames[]>`), dans l'ordre d'affichage ; le module ne décrit que l'aspect de son onglet (`entries.tab`). Résolue une fois au chargement des modules (`getTabModules`, `useTabModules`) ; un nom sans `entries.tab` n'est pas affiché, avec un `console.warn`. `entries.tab.order` supprimé (il n'était pas lu). `useOpenModule` ne saute vers un onglet que si le module est chargé, a un `entries.tab`, est dans la liste du niveau, et si l'utilisateur peut l'utiliser. Remplace `entries.tab.levels` (première forme de D9) | Afficher un onglet est un choix de l'app, pas du module : la barre se lit en un seul endroit, l'ordre est celui de la liste ; prépare l'accueil 1D / 2D (`timeline` / `home`) et une liste par marque |
| D10 | Tous les tokens de dev/comm dans ce chantier, y compris ceux des éléments hors étape (`cantine`, `account.headerImage`, `dayPicker`) | Modèle de thème complet en une fois |
| D11 | Clés i18n de dev/comm copiées dans `fr.json` | Comme dev/comm |
| D12 | Les changements sont répercutés dans les anciens modules | Faciliter leurs futures bascules |
| D13 | Le patch `@react-navigation/elements` de dev/comm n'est pas repris ; les options de navigation dépendent du thème | Patch devenu inutile |
| D14 | La config des marques bascule sur le format de dev/comm au lot 1 | Voir ci-dessous |
| D16 | Comme dev/comm : les lectures d'`appConf.level` / `is1d` / `is2d` (presences, ancien `user`, `timeline`) passent à `theme.level`, `theme.is1D` et `theme.moods` ; ces trois propriétés sont supprimées d'`appConf` | Logique de D12 : faciliter les bascules futures ; une seule source du niveau |
| D17 | L'ancienne navigation (`src/app/navigation/{layout,main-navigation,leaf-stack}.tsx`, `framework/navigation/navBar.tsx`) n'est pas modifiée. Les anciens modules qui l'importent lisent les tokens du thème directement | Elle n'est plus affichée et partira au nettoyage final |
| D15 | Clés de dev/comm gardées. Appareil : `Storage.global`, clé brute `theme`. Compte : nouveau système, `Storage.account({ namespace: 'user' })` → `@<userId>.user.theme`. Aucune migration | Modèle de données du stockage inchangé. La clé brute de l'appareil est une exception à la convention, jusqu'au prochain chantier (`id`, clés) |

**Pourquoi la config bascule au lot 1, ni avant ni après.**

- Le code actuel ne lit que l'ancien format : avec la config de dev/comm, il ignorerait `themes` et perdrait les couleurs de la marque.
- Le code du lot 1 ne lit que `{ themes }` : avec la config `main`, toutes les marques auraient le seul thème par défaut, en 2D (`one` compris).

Les deux changent donc dans le même pas, au moment de tester le lot 1.

## 8. Questions ouvertes

1. ~~Clés du stockage du thème~~ : tranchée le 2026-12-01, voir D15.

2. ~~`appConf.level`, `is1d`, `is2d`~~ : tranchée le 2026-12-01, voir D16.
3. ~~Ancienne navigation~~ : tranchée le 2026-12-01, voir D17.

Aucune question ouverte.

## 9. Avancement

Préalable 0 : la branche `feat/rn86` de la config convient telle quelle ; `__overrides__` y bascule au moment de tester le lot 1.

**Lot 1 — écrit le 2026-12-01, non commité, pas joué dans l'app** (config des marques pas encore basculée).

Fichiers : `src/app/theme/` (remplace `src/app/theme.ts`).

| Fichier | Contenu |
|---|---|
| `types.ts` | Types |
| `default.ts` | Thème par défaut, moods |
| `build.ts` | `buildThemes`, `isLegacyThemeOverride` (pur : ses tests ne chargent pas `current.ts`) |
| `selection.ts` | Règles pures du choix : `THEME_LEVEL`, `resolveThemeLevel`, `isValidThemeIndex`, `pickThemeIndex` |
| `storage.ts` | Clés de D15 (fichier à part : remplacé pour toutes les suites Jest) |
| `current.ts` | `themes`, thème courant, `getThemes`, `getCurrentThemeIndex` ; valeurs dérivées (`isLegacyTheme`, `navBarActionColor`, `isThemeColorName`, `getThemeColorShades`) ; changement de thème (`setTheme(accountId, index)`, `applyAccountTheme(accountId, structuresLevels)`) |
| `index.ts` | Réexports |

Regroupé le 2026-12-03 : `level.ts` dans `selection.ts` (tests fusionnés dans `selection.test.ts`), `colors.ts` et `actions.ts` dans `current.ts`. L'API de `~/app/theme` ne change pas.

À côté :
- `ValueOf` dans `src/util/types.ts` ;
- Jest : faux `react-native-restart` (`jest/mocks/`, `moduleNameMapper`) et stockage du thème remplacé pour toutes les suites (`jest/setup.ts`, `src/app/theme/__mocks__/storage.ts`), décidé le 2026-12-01.

Écarts par rapport au §5.1 :
- **`pickThemeIndex` retombe sur le thème courant**, et non sur le premier, quand aucun thème n'a le niveau calculé. C'est le comportement de dev/comm, et cela évite un redémarrage inutile.
- **Les actions reçoivent l'id du compte**, et non la session, pour ne pas faire dépendre le thème du modèle d'`auth`.

Vérifications :
- `tsc` identique à HEAD, fichier par fichier ;
- `eslint` propre sur les fichiers touchés ;
- Jest : 545 tests passent ; seule la suite `media/source` reste en échec, comme sur HEAD. 25 tests ajoutés, dont celui de la clé `@<compte>.user.theme`.

Code review (2026-12-01), les 5 points sont corrigés :
1. **Override à l'ancien format** : `isLegacyThemeOverride` (testé). `console.error` au chargement, puis thème par défaut.
2. **Cycle de chargement** : vérifié en lisant le code, sans bundle (il faut un override appliqué, et le script d'override réinitialise le dépôt de config). Ce qui se charge avec le thème (stockage, `mmkv.tsx`, `app-info`, `string.ts`) n'importe pas le thème ; le tracker et `I18n` ne sont chargés qu'à l'appel (`inlineRequires`, activé par défaut). La contrainte est documentée dans `storage.ts`. **À confirmer au premier lancement de l'app.**
3. **`accent` partiel** : il est complété nuance par nuance depuis `primary` (testé).
4. **Docs** : `CLAUDE.md` §7 et `.claude/docs/OVERRIDES.md` (format `themes`, l'ordre compte) mis à jour.
5. **Faux stockage Jest** : `write` est un `jest.fn()`, et la façon de charger le vrai stockage est documentée.

Vérifications après corrections : `tsc` identique à HEAD ; `eslint` propre ; Jest à 548 tests passés (28 pour le thème), seule `media/source` échoue, comme sur HEAD.

**Lot 2 — écrit le 2026-12-01, non commité, pas joué dans l'app.**

- **`structuresLevels`** est ajouté dans `auth` : `API.IUserInfoBackend`, `AuthActiveUserInfoCommon`, `formatSession`. Il n'est pas persisté.
- **`createSetActiveAccount`** appelle `applyAccountTheme(user.id, user.structuresLevels)` en tête de l'étape 4 (sans requirement).
- **Les commits des `sessionSetup` sont écrits avant d'appliquer le thème** (décidé le 2026-12-01, après la revue). Ce sont des écritures synchrones : elles évitent d'afficher les écrans du compte connecté sans leurs données, en attendant le redémarrage.
- **Quand le thème impose un redémarrage, le flow s'arrête là** (décidé le 2026-12-01) : pas de `notifyLegacyAccountSet`, pas de `startSession`.
  - Le compte et le point de reprise sont déjà écrits de façon synchrone par `setAccount`, donc la session est restaurée au relancement.
  - Ce relancement relâche aussi le compte mis en veille (rattrapage de `startSession`).
- **Vérifications** : `tsc` sans nouvelle erreur (une de moins dans `appConf.ts`, effet de l'override appliqué entre-temps), `eslint` propre, Jest inchangé.
- **Revue** : entre `setAccount` et le redémarrage, des écrans pouvaient s'afficher sans les données des `sessionSetup`. Corrigé en écrivant les commits d'abord.

**Lot 3 — écrit le 2026-12-01, non commité, pas joué dans l'app.**

- **Règle** : `src/modules/user/model/business.ts`, `canSwitchTheme(authorizedActions, themeCount)` : plus d'un thème **et** le droit `UserBookController|userBookSwitchTheme`. 3 tests.
- **Écran `user/theme`** : `src/modules/user/screens/theme/` (`defineScreen`, `withSession`, titre `user-theme-title`).
  - Le `DropdownPicker` est présélectionné sur le thème actif (`getCurrentThemeIndex`), ce qui corrige le défaut n° 6.
  - L'alerte de confirmation (`user-theme-alert*`, Annuler / OK) appelle `setTheme(session.user.id, index)`, puis l'app redémarre. En cas d'échec, un toast `toast-error-text` s'affiche.
  - Le contenu est dans une `View`, et non dans une `ScrollView` comme sur dev/comm : il est court, et la liste du picker ne s'imbrique plus dans un défilement.
- **Lien** dans l'accueil provisoire de `user` (`LineButton`, icône `ui-image`, testID `account-change-theme` repris de dev/comm), visible selon `canSwitchTheme`. L'accueil passe sous `withSession`.
- **i18n** : 8 clés de dev/comm ajoutées à `fr.json` (`user-page-edittheme`, `user-theme-*`).
- **Vérifications** : `tsc` sans nouvelle erreur, `eslint` propre, Jest à 551 tests passés.
- **Relecture** : choisir le thème déjà affiché n'enregistre rien. On ne peut donc pas « figer » le choix automatique, comme sur dev/comm. Noté, non corrigé.

**Lot 4 — écrit le 2026-12-01, non commité, pas joué dans l'app.**

- **Assets** : 4 SVG `navigation-line*`, enregistrés `ui-navigation-line[-ent77|-lyceeconnecte|-openent]`. **Remplacé le 2026-12-02** (dev/comm `e010a1cb6`, ex-`b1b71c086`) : une seule image `ui-navigation-line` (`assets/images/navigation/navigation-line.svg`, surchargée par la marque), dessinée pour tous les thèmes 2D ; **logique inversée le 2026-12-02** : les options 2D sont les options normales de `navigation-new/screen/options.tsx` (navBar) et `navigators/tabs.tsx` (tabBar), et le thème 1D est l'exception `isLegacyTheme = currentTheme.is1D` (exporté par `~/app/theme`, `current.ts`) ; il ne concerne **que l'aspect visuel** et pourrait dépendre d'autres valeurs que le niveau : ce qui dépend du niveau lui-même (Présences, profil) lit `theme.level` / `theme.is1D`, jamais `isLegacyTheme` (surcharges en fin d'objet ou styles `legacy*`, marquées `@todo` pour la suppression des thèmes 1D ; aussi utilisé par le libellé gras de l'onglet actif dans `tabs.tsx`) ; token `ui.navigation.line` supprimé ; pastille de l'onglet actif seulement en 2D ([inventaire-dev-comm.md](inventaire-dev-comm.md), « Suivi de dev/comm »).
- **`BarBackground`** (`src/app/navigation-new/components/bar-background/`, déplacé le 2026-12-02 depuis `src/framework/components/navigation/bar-background/`, l'emplacement de dev/comm) : fond de la barre plus ligne du thème, en bas du navBar, en haut de la tabBar.
- **`navigation-new/theme.ts`** : `card` = `navBar.background`, `primary` / `text` = `navBar.tint`.
- **`screen/options.tsx`** :
  - quand le thème a une ligne, les écrans avec navBar (`visibleStackScreenOptions`) reçoivent `headerBackground` = `BarBackground` et `headerShadowVisible: false` ;
  - **`statusBarStyle` du thème, seulement sous un navBar visible**. C'est un écart avec dev/comm, qui l'imposait partout : sur les écrans sans en-tête (connexion), un style `light` aurait mis l'heure en blanc sur fond blanc ;
  - export de `transparentHeaderOptions` ;
  - tab bar : `tintFocus` / `tintBlur`, fond `tabBar.background` ; avec une ligne, `tabBarBackground` = `BarBackground`, la hauteur et les marges de dev/comm. **Déplacé le 2026-12-02** dans `navigators/tabs.tsx` ; `options.tsx` exporte `commonScreenOptions` pour cela.
- **`navigators/tabs.tsx`** : les couleurs viennent de la tab bar ; avec `tabBar.highlight`, une pastille derrière l'icône et un libellé en gras sur l'onglet actif. Styles dans `navigators/styles.ts`.
- **`screen/layout.tsx`** : loader du `Suspense` en `accent`.
- **Carrousel de `media`** : `transparentHeaderOptions`, et `headerTintColor` blanc (fond sombre, quelle que soit la couleur du navBar).
- **Status bar** : `framework/components/status-bar.tsx` et `screen/types.ts` supprimés, prop `statusBar` retirée de `ScreenView` et `PageView`. Aucun appelant.
- **Pas repris** :
  - le patch `@react-navigation/elements` (D13) ;
  - la taille tactile `navbarButtonTouchSize` des boutons du navBar. Dans `navigation-new`, iOS utilise des items natifs, et Android fixe déjà 48 dp ; seuls les items personnalisés sur iOS pourraient être petits. **À décider au lot 5.**
  - `file-import` du rich-text, qui est sur l'ancienne navigation (D17).
- **Vérifications** : `tsc` sans nouvelle erreur (2 de moins), `eslint` propre sur les fichiers touchés (`page.tsx` et `screen/index.tsx` gardent 2 erreurs qui existaient déjà), Jest inchangé.
- **À voir dans l'app** : le rendu de `headerBackground` avec les en-têtes Liquid Glass d'iOS 26 (`scrollEdgeEffects`), la hauteur de la tab bar avec ligne sur Android en edge-to-edge, et la status bar sombre sur les en-têtes blancs de neo 2D.

**Lot 5 — écrit le 2026-12-01, non commité, pas joué dans l'app.**

- **Méthode** : fusion à 3 voies (base `773ac58c0`, HEAD, dev/comm) des 35 fichiers du framework de §5.4.
  - 31 fichiers sans conflit ; 4 résolus à la main : `constants.ts`, `button/styles.ts`, `day-cell`, `commentField`. Côté HEAD, on garde les commentaires, `~/util/i18n` et les testID.
  - `eslint --fix` a remis l'ordre des imports, qui était déjà en erreur dans une douzaine de ces fichiers.
- **Contenu** :
  - **Tokens** de tailles : `checkbox`, `radio`, `toggle`, `segmentedControl.segmentWidth`, `UI_SHADOWS.card`, `CHEVRON_HIT_SLOP`.
  - **Boutons** sur `ui.button` (dont : plus de bordure sur un bouton plein désactivé).
  - **Contrôles de sélection** : Checkbox, Radio et Toggle (états, tailles, halo, prop `side`).
  - **Alertes** : `AlertCard` et Toast suivent `ui.alert`.
  - **Sélecteurs de date** : `DayPicker` (`ui.dayPicker`, `CHEVRON_HIT_SLOP`) et `DateTimePicker` (fermeture après le choix d'une date).
  - **`accent`** pour les titres, liens, actions et loaders.
- **Taille tactile** (décidé le 2026-12-01) : `UI_SIZES.navigation.headerButtonSizeIOS` (44, `navbarButtonTouchSize` sur dev/comm), à côté de `headerButtonSizeAndroid`, en hauteur minimale des boutons d'en-tête dessinés en React sur iOS (`navigation-new/header/components.tsx`). Les items natifs et Android ne changent pas.
- **Hors lot** : `matchParentWidth` du `segmented-control` et `Stepper` (propres aux widgets), `navbar-action`, `navBar.tsx` et `file-import` (ancienne navigation, D17).
- **Correctif au passage** : la ref `AppState` du DayPicker et de sa cellule était typée de travers ; son type est maintenant déduit. Cela retire 2 erreurs `tsc` qui existaient déjà.
- **Vérifications** : `tsc` sans nouvelle erreur (4 de moins), lint sans nouvelle erreur par fichier et par règle (des `import/order` en moins), Jest inchangé.
- **À voir dans l'app** :
  - **Checkbox** : la marge de 2 est remplacée par le padding du halo (4), avec `alignSelf: 'flex-start'`. Chaque case prend 4 px de plus, comme sur dev/comm. Appelants : `CheckboxButton`, mails (liste, aperçu), activation d'`auth`.
  - **Boutons et contrôles** sur neo 2D : halos et couleurs à l'appui.

**Lot 6 — écrit le 2026-12-01, non commité, pas joué dans l'app.**

Les changements de dev/comm sont reportés sur leurs équivalents basculés, clé de style par clé de style :

| Module | Fichier | Changement |
|---|---|---|
| `auth` | `requirements/templates/terms/styles.ts` | `newEULALabel` en `accent` |
| `auth` | `sign-in/screens/discovery-class/styles.ts` | `title` en `accent` |
| `auth` | `sign-in/screens/welcome/styles.ts` | `title` en `accent` (ex-`onboarding`) |
| `auth` | `sign-in/templates/wayf/screen.tsx` | Loader en `accent` |
| `auth` | `templates/accounts/screen.tsx`, `styles.ts` | `ui-plus`, `addAccountText` en `accent` (ex-`account-selection`) |
| `auth` | `templates/mfa/screen.tsx` | Loader en `accent` |
| `myapps` | `my-apps-filter-cell/styles.ts` | `selected` / `unselected` sur `ui.button.background`, `textSelected` sur `contentOnFill` |
| `myapps` | `my-apps-filters/styles.ts` | `cancelTextStyle` sur `ui.button.content` |
| `myapps` | `screens/onboarding/{screen.tsx,styles.ts}` | Chevron, `activeDot`, `navButtonText` sur `ui.button.content` |
| `support` | `create-ticket` | Icône `ui-attachment` en `accent` |

Ce qui reste en `primary` dans ces modules (pastilles de comptes, swiper d'accueil, bordures du wayf, recherche des favoris…) l'était aussi sur dev/comm.

Non repris :
- **Loader de l'en-tête de `blog`** (`create-post`, `edit`). dev/comm le mettait en `navBar.tint`, mais la bascule de `blog` l'a mis en `grey.black`, sur le modèle de `myapps/favorites`, car sur iOS il est dans une bulle Liquid Glass claire ([blog.md](blog.md)). La décision de la bascule est gardée. **Question** : sur Android, sur un navBar foncé (thème 1D), un loader noir se voit mal. Il faudrait la teinte du header (`tintColor` des props de `headerCustom`), à vérifier dans l'app.
- **Marge basse de l'introduction d'`auth`** en edge-to-edge (`paddingBottom: insets.bottom`, IMPULS-6500). Ce n'est pas du thème : c'est à vérifier sur `src/modules/auth/sign-in/templates/introduction`.

Vérifications : `eslint` propre sur les 12 fichiers, `tsc` sans nouvelle erreur, Jest des modules inchangé.

**Lot 7 — écrit le 2026-12-01, non commité, pas joué dans l'app** (ces modules ne sont pas chargés sur `feat/navigation`).

- **Méthode** : fusion à 3 voies de 37 fichiers d'anciens modules.
  - 32 sont appliqués tels que fusionnés. Les conflits n'étaient que des imports : on garde `~/util/i18n` de HEAD, et les imports dupliqués par la fusion sont retirés.
  - 3 sont faits à la main pour ne garder que le thème :
    - `user/screens/PushNotifsTopicsListScreen.tsx` : `accent`, sans les imports du module `home` ;
    - `mails/components/fields/contact` : `accent`, sans la refonte de la recherche de destinataires (IMPULS-6101) ;
    - `user/screens/home` : `theme.ui.account.headerImage`, sans les sections de Mon compte ni le lien vers le thème.
  - 2 ne sont pas repris (D17) : `communities/screens/join-confirm/screen.tsx` et `hooks/use-community-navbar`, qui n'utilisent que `transparentHeaderOptions` de l'ancienne navigation.
- **D12, tokens dans les anciens modules** :
  - `accent` dans communities, form, mails, mediacentre, schoolbook, presences (`declare-absence`), user (`lang`, `legal-notice`, `profile`, `PushNotifs*`) et workspace ;
  - teinte du navBar (`navBar.tint`) dans `mails/modal-import`, le détail d'un mail et le détail d'une actualité ;
  - `ui.dayPicker` dans l'EDT ;
  - status bar `dark` en mode sélection ou recherche dans la liste des mails.
- **D16, niveau et moods par le thème** :
  - `appConf.level`, `is1d` et `is2d` sont supprimés. Plus aucune lecture n'en reste dans `src`.
  - Présences (`call-card`, `history-event-card`, `rights` avec `presences2d: !theme.is1D`, `call-list`, `event-list`) utilise `theme.is1D`.
  - Profil, humeur et devise, et timeline utilisent `theme.level` et `theme.moods`, avec `renderMoodPicture` indexé par `THEME_LEVEL`.
  - Comme dev/comm : une humeur inconnue retombe sur `default` (et non plus `none`), et la boîte d'humeur fait 125 de large dans les deux niveaux (elle faisait 115 en 2D).
- **Asset** : `userpage-header-2d.svg`, enregistré dans le registre SVG. Il est déclaré par l'override neo 2D (`ui.account.headerImage`).
- **Vérifications** : `tsc` sans nouvelle erreur (5 de moins en tout depuis le début du chantier), lint sans nouvelle erreur par fichier et par règle, Jest inchangé (551).

**Lot 8 — clôture, 2026-12-01.**

Code review d'ensemble, 5 points :
1. **Taille de la pastille de l'onglet actif écrite en dur** : corrigé, token `UI_SIZES.elements.tabBarHighlight`.
2. **Loader de l'en-tête de `blog` noir sur un navBar foncé (Android, 1D)** : il existait déjà. Piste : le `tintColor` des props de `headerCustom`. À voir dans l'app.
3. **`headerBackground` et `statusBarStyle` du thème appliqués aussi aux modales** (`visibleStackScreenOptions`), y compris aux `formSheet` avec en-tête. À voir sur iOS.
4. **Checkbox plus grande de 4 px**, comme sur dev/comm. À voir dans l'app.
5. **Clés i18n du thème seulement en `fr`** (repli sur `en`), comme sur dev/comm. À ajouter dans Phrase avant la livraison.

Vérification finale : `tsc` sans nouvelle erreur (5 de moins que HEAD), `eslint` propre sur les dossiers touchés, Jest à 551 tests passés (seule `media/source` échoue, comme sur HEAD).

**Parcours à jouer dans l'app** (override `neo/test`, config des marques sur `feat/navigation`) :
1. **Démarrage** : pas d'écran rouge, pas d'erreur `[Theme]`, couleurs du thème 2D de neo.
2. **Compte de collège ou lycée** : pas de redémarrage.
   - navBar blanc avec la ligne ;
   - status bar sombre ;
   - tab bar avec la ligne, la pastille jaune et le libellé en gras sur l'onglet actif.
3. **Compte de primaire (niveaux `1` seulement)** : un redémarrage après la connexion, puis le thème 1D (orange, sans ligne).
4. **Changement de compte 1D ↔ 2D** : un redémarrage à chaque bascule, retour connecté sur le bon compte, pas de boucle.
5. **Mon compte, avec le droit `userBookSwitchTheme`** : le lien est présent, l'écran présélectionne le thème actif, OK redémarre dans le thème choisi. Le choix tient après une déconnexion et une reconnexion. Sans le droit, pas de lien.
6. **Reprise d'une build dev/comm** (si disponible) : le thème choisi est retrouvé (clés `theme` et `@<id>.user.theme`).
7. **Visuel** :
   - boutons, cases à cocher et interrupteurs (halo, désactivé) ;
   - `DateTimePicker` iOS, fermé après le choix d'une date ;
   - carrousel de médias, transparent avec des boutons blancs ;
   - sheets avec en-tête ;
   - Android en edge-to-edge (hauteur de la tab bar).
