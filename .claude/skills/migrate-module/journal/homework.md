# Bascule : `homework`

> Statut : basculé — mis à jour le 2026-12-08
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.

## 1. Ce que fait le module

Le Cahier de textes (app ENT `Cahier de texte`, scope `homeworks`). L'enseignant crée des devoirs dans un cahier ; l'élève et le parent les consultent et les cochent « fait ».

- **Entrée** : « Mes applis » ; en 1D, un onglet en plus (décision 4). L'ancien `module-config.ts` n'a plus de `displayAs` depuis COCO-5514 : sur cette branche, pas d'onglet aujourd'hui ; l'onglet en 1D vient de dev/comm.
- **Accueil** (`HomeworkInitialScreen`) : charge la liste des cahiers. Un seul cahier : il affiche **dans le même écran** la liste des devoirs de ce cahier. Plusieurs : il affiche **dans le même écran** l'explorateur des cahiers (template d'`explorer`).
- Aussi : le bouton « créer » de l'accueil de `timeline` (workflow) et les notifications `HOMEWORKS`.

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) le 2026-12-07.

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 36 | 2614 | 5 | 1 (`create`, `fullScreenModal`) | 4 | oui |

- **Modules anciens importés** :
  - `timeline` (**code seul**) : `registerTimelineWorkflow` (`rights.ts`) ; `module-config` et `computeTabRouteName` (`notif-handler.ts`, qui part avec le geste 19). Permis, `ToDo(homework-migration)`.
- **Modules nouveaux importés** : `explorer` (template, `explorerScreenHeader` ; aujourd'hui la façade `@deprecated` `createResourceExplorerNavBar` et les fabriques de store retirées), `workspace` (`uploadWorkspaceFiles`, API publique), `myapps` (`useModuleAppDisplay`), `auth` (anciens chemins, geste 14).
- **Importeurs** (relevé du 2026-12-07) :
  - `src/app/override/modules.ts` (ancien registre, `require`) : comme les autres modules basculés (`blog`…), non touché.
  - `src/framework/components/dayselector/component.tsx` importe `homework/components/day-cell` : chemin inchangé, rien à faire. `dayselector` n'est importé nulle part (§5, [later.md](later.md)).
  - Personne n'importe `module-config.ts`, `navigation/`, le reducer ni les actions, et personne ne navigue vers une route du module : **aucune façade**.
  - `explorer/templates/resource-explorer/deprecated.ts` cite `homework` dans son `ToDo(explorer-migration)` ; la façade reste pour `scrapbook` (et `wiki` selon le commentaire).

## 3. Comportements à conserver

Comptes : un enseignant avec un ou plusieurs cahiers (droit de modifier), un élève ou un parent. Aucun flow Maestro aujourd'hui ; seul `testID` du module avant la bascule : `homework-create-save` (et `tabbar-homework`, onglet, non affiché sur cette branche). Ajoutés par la bascule (les boutons d'en-tête en demandent un) : `homework-tasklist-create` (« + »), `homework-taskdetails-options` (menu « … ») et `homework-taskdetails-delete`.

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | « Mes applis » → Cahier de textes : un seul cahier → ses devoirs, titre = titre du cahier ; plusieurs → la liste des cahiers (dossiers ouvrables, titre du dossier), un cahier → ses devoirs | `homework-01-open.yaml` (proposé) ; sinon recette avec un compte à 1 cahier et un à 2+ | non joué (module non chargé sur la branche) | |
| 2 | Liste des devoirs : jours à venir, bouton « afficher les jours passés » (par semaine), pied « pas de devoir à venir », tirer pour rafraîchir ; enseignant avec droit : « + » dans l'en-tête et bouton de l'écran vide | recette manuelle (dates dépendantes des données) | | |
| 3 | Détail d'un devoir : bandeau à la couleur du jour, contenu riche ; élève / parent : « fait » coché / décoché (confettis) ; propriétaire ou droit de suppression : menu « … » → Supprimer → confirmation → retour, liste rechargée | `homework-02-details.yaml` (proposé, compte élève) + recette suppression (enseignant) | | |
| 4 | Créer (modale plein écran) : date (aujourd'hui, ou lundi si dimanche), matière, description riche ; envoi désactivé tant que matière ou description est vide ; indicateur pendant l'envoi ; confirmation si on quitte après une saisie ; toast de succès, retour à la liste rechargée | `homework-03-create.yaml` (proposé, enseignant, `homework-create-save`) | | |
| 5 | Écran vide de l'explorateur : bouton « créer un cahier » (web `/homeworks`) seulement avec le droit de créer | recette manuelle | | |
| 6 | Notification `HOMEWORKS` (`SHARE`, `ENTRIES.MODIFIED`) → devoirs du cahier (`diaryId` en param) | pas jouable : `intents.notification` pas encore lus | — | — |
| 7 | Bouton « créer » de `timeline` → choix du cahier (`select`) ou création directe | pas jouable : `timeline` non chargé, workflow débranché (§4) | — | — |
| 8 | Thème 1D : un onglet Cahier de textes (à la place de `cmodule` dans la liste `'1D'`), libellé = nom de l'app du serveur, icônes `diary-*` ; thème 2D : pas d'onglet, « Mes applis » seulement | recette manuelle (changer de thème relance l'app) | nouveau sur la branche (dev/comm) | |

## 4. Dans la bascule

**Config** (`index.ts`, gestes 1 à 3, 17) : `export default new EntModule({ name: 'homework', scope: ['homeworks'], matchEntcoreApp: 'Cahier de texte', entTrackingName: 'Homeworks', fileManager: { attachments: … }, redux: { reducer }, intents, screens, modals, entries: { myApps: { route: 'homework' }, tab: { route: 'homework', iconInactive: 'diary-outline', iconActive: 'diary-fill', testId: 'tabbar-homework' } } })`, et `'homework'` à la place de `'cmodule'` dans la liste `'1D'` de `src/app/config/tabs.ts` (décision 5). Onglet sans `labelI18n` : son libellé est le nom de l'app reçu de `GET /api/me/applications` (décision 4). `module-config.ts` supprimé ; partent `displayPictureBlur/Focus` (devenus les icônes de l'onglet), `storageName` (aucun storage dans le module), `testID` (devenu le `testId` de l'onglet). Pas de `hasRight` (aucun dans l'ancienne config). Ligne dans `src/app/config/modules.ts`.

**Routes** (gestes 4, 5) :

| Ancienne | Nouvelle | Écran | Télémétrie |
| --- | --- | --- | --- |
| `homework` | `homework` (décision 1) | `HomeworkInitialScreen` | inchangée |
| `homework/explorer` | `homework/explorer` (décision 2) | `explorer.tsx` | inchangée |
| `homework/select` | `homework/select` | `HomeworkSelectScreen` | inchangée |
| `homework/tasks` | `homework/task-list`, params `{ diaryId }` (décision 3) | `HomeworkTaskListScreen` | `tasks` → `task-list` |
| `homework/details` | `homework/task-details` | `HomeworkTaskDetailsScreen` | `details` → `task-details` |
| `homework/create` (`fullScreenModal`) | `homework/create`, dans `modals` (`defineModal`, `presentation: 'fullScreenModal'`) | `create.tsx` | inchangée |

`navigation/` supprimé en entier (comme `blog`, décision 4), routes écrites en clair.

**Écrans** (gestes 6 à 8, 18) :

- `HomeworkInitialScreen` : `defineScreen`, options de l'explorateur (`explorerScreenHeader(homeworkExplorerContext, 'homework-explorer-homeworks')`) ; affiche toujours la liste des devoirs ou l'explorateur dans le même écran. Un seul cahier : le template de liste avec `diaryId` = ce cahier (décisions 3 et 6). Plusieurs : le composant `HomeworkExplorer` (exporté par `explorer.tsx`) avec `onOpenFolder`, qui empile `homework/explorer` avec `folderId` (décision 2). Classe et `connect` gardés ; l'écran est un petit composant fonction sous `withSession`, qui lit `useNavigation()`, fabrique `onOpenFolder` et rend la classe connectée avec `session` (geste 7).
- `explorer.tsx` : `defineScreen` (`homework/explorer`, options `explorerScreenHeader`) ; son contenu devient le composant exporté `HomeworkExplorer` (`session`, `onOpenFolder?`), rendu par l'écran et par l'accueil ; `sessionScreen` → `withSession` (`~/modules/auth/hoc`) ; plus de `navigation`, `route`, `moduleConfig`, `selectors` passés au template (il lit sa route par `useRoute`, comme `blog/screens/explorer.tsx`) ; le `setOptions` « hack » part (options de l'écran d'accueil) ; ouverture d'un cahier : `navigate('homework/task-list', { diaryId: r.resourceId })`, sans sélection dans le store (décision 3).
- `HomeworkSelectScreen` : `defineScreen({ options: () => ({ title: I18n.get('homework-select-title') }) })` ; `withSession(connect(…))`, la session en second argument de `mapStateToProps` au lieu de `getSession()` ; navigation par `useNavigation()` ; `navigate('homework/create', { diaryId, navActionOnSuccess: StackActions.popToTop() })` ; `onSelect` (sélection dans le store) part (décision 3).
- `components/HomeworkTaskListScreen.tsx` → **template** `templates/task-list/` (décision 6) : `component.tsx` (la classe, déplacée), `types.ts` (namespace `HomeworkTaskListTemplate` : `Props { diaryId, session }`, `NavParams { createdEntryId? }`), `index.ts` (comme `resource-explorer`). Utilisé par l'accueil (un seul cahier) et par l'écran `homework/task-list` (`screens/HomeworkTaskListScreen.tsx`, un fichier : `withSession`, params `{ diaryId } & NavParams`, options `headerTitle: () => ''`).
  - **Chargement** : le template charge les devoirs de son cahier (`fetchHomeworkTasks`, qui ramène aussi le cahier : titre, droits) au montage et quand `diaryId` change. C'est ce qui remplit l'exigence « l'écran charge les données du cahier » de la décision 6, pour l'écran comme pour l'accueil ; avant, c'était la sélection du cahier (`homeworkDiarySelected`) qui les chargeait.
  - La classe reste, avec `connect` : `mapStateToProps(state, { diaryId })` lit les devoirs et le cahier de ce `diaryId` (plus `selectedDiary`) ; sans devoirs chargés, l'état « chargement » (le cas « liste des cahiers invalidée » de l'ancien `mapStateToProps` part avec `selectedDiary`). La session vient des props du template.
  - Le wrapper fonction du template lit `useRoute()` (`createdEntryId`, mort : backlog 5), `useNavigation<RootNavigation>()` (la classe ouvre un écran et une modale : `StackNavigation` ne connaît pas les modales) et `useIsFocused()`, et les passe à la classe (geste 7).
  - `setOptions` gardé (titre lu dans le store, bouton selon les droits), avec les nouveaux items : `setOptions({ headerTitle: undefined, title, ...headerRightActions(...(canCreate ? [headerAction({ icon: 'ui-plus', label: 'homework-tasklist-createactivity', testID: 'homework-tasklist-create' })] : [])) })`. `navBarOptions`, `computeNavBar`, `NavBarAction` partent.
  - Navigation : `navigate('homework/create', { diaryId, navActionOnSuccess: StackActions.pop() })` (la modale est dans la pile racine : `pop` la ferme, comme avant) et `navigate('homework/task-details', { diaryId, task })`.
- `HomeworkTaskDetailsScreen` : `withSession` de `~/modules/auth/hoc` autour du `connect` ; `mapStateToProps` lit le cahier de `route.params.diaryId` (déjà dans ses params) au lieu de `selectedDiary` (décision 3) ; options `title: I18n.get('homework')` ; menu « … » par `setOptions(headerRightActions(...(hasDeletionRight ? [headerMenu(…)] : [])))`, avec un `menuAction` destructif (icônes de `deleteAction`, comme `blog/blog-post-details` ; libellé du menu `common-edit` et `ToDo`, comme `blog`) ; params en `type` `HomeworkTaskDetailsScreenNavParams` (dans le composant) ; `navigation` passé par un écran fonction (geste 7). `screenOptions` de `~/app/navigation/util` part.
- `create.tsx` : `defineModal` (`fullScreenModal`, titre `homework-create-title`) ; `withSession` du nouveau chemin ; envoi par `setOptions(headerRightActions(saving ? indicateur : headerAction({ …, label: 'homework-create-addhomework', testID: 'homework-create-save' })))` dans un `useLayoutEffect` (modèle : `blog/screens/create-post`, `headerCustom`) ; `RichEditorForm` sans `route` / `navigation` (il les lit lui-même, comme `blog`), d'où plus d'import de `~/framework/navigation/modals` ; `StackNavigationAction` (`~/framework/navigation/types`) → `StackActionType` de `@react-navigation/native`. `useConfirmRemove` déjà en place.
- `setModalModeForRoutes` (`hideTabBarAndroid`), `createModuleNavigator`, `computeNavBar` : partent (geste 9).

**Store** : `reducers/index.ts` perd le sous-reducer `explorer` (store unique d'`explorer` rangé par app, [explorer.md](explorer.md)) et ses `selectors` / `actions`, et `selectedDiary` (décision 3) : `reducers/selectedDiary.ts` et `actions/selectedDiary.ts` supprimés ; `fetchHomeworkDiaryList` ne sélectionne plus le cahier quand il est seul. `homeworkConfig.namespaceActionType` et `homeworkConfig.getState` (actions) deviennent un préfixe `HOMEWORK_` et `state.homework` locaux au module (comme `workspace`) : types d'actions inchangés. `combineReducers` gardé (les sous-reducers se vident déjà en fin de session). Préfixe et accès au state dans `actions/namespace.ts` (`homeworkActionType`, `getHomeworkState`). `homeworkTasksAdapter` ne s'arrête plus quand le cahier n'a pas de jour : `diaryInfo` est toujours rempli (décision 6).

**Imports d'`auth`** (geste 14) : `~/framework/modules/auth/model` → `~/modules/auth/model` ; `getSession` de `auth/redux/reducer` disparaît avec `withSession`.

**Notifications** (geste 19) : `intents.ts` avec un `notificationIntent({ type: 'HOMEWORKS', eventType: ['SHARE', 'ENTRIES.MODIFIED'] })` : id du cahier lu dans l'URI de la ressource, puis `navigation.navigate('homework/task-list', { diaryId })`, sans passer par le store (décision 3). `notif-handler.ts` supprimé.

**Workflow de `timeline`** (bouton « créer ») : débranché, comme `blog` (décisions 3 et 12 de [blog.md](blog.md)) : l'appel part avec l'ancien `index.ts` ; le code reste dans `rights.ts`, avec un `ToDo(homework-migration)` et les routes nouvelles. Avec un seul cahier, il passe `diaryId` en param de `homework/create` au lieu de le sélectionner dans le store (décision 3), avec `navActionOnSuccess: StackActions.pop()` : les params sont typés, il fallait en donner un (backlog 8). Avec plusieurs, `navigate('homework/select')`.

**Façades** : aucune (§2).

## 5. Hors de la bascule

### Backlog

| # | Point | Sujet |
| --- | --- | --- |
| 1 | 4 `connect(` (`screens/HomeworkInitialScreen`, `HomeworkSelectScreen`, `HomeworkTaskListScreen`, `HomeworkTaskDetailsScreen`) | `connect` |
| 2 | Classes : les 4 conteneurs `screens/*` (simples `PureComponent` qui rendent le composant), `HomeworkTaskListScreen` et `HomeworkTaskDetailsScreen` de `components/` | `classes` |
| 3 | Structure : les vrais écrans sont dans `components/*Screen.tsx`, les conteneurs dans `screens/` ; `actions/` et `reducers/` au lieu de `actions.ts`, `store/`, `service/`, `model/` ; appels par `sessionFetch` / `asyncGetJson` (`~/infra/redux/async`) au lieu de `getModuleTransport` ; `rights.ts` mêle règles pures (`getHomeworkWorkflowInformation`, `hasPermissionManager`) et workflow de `timeline` | `structure` |
| 4 | L'accueil rend deux écrans dans le sien (liste des devoirs ou explorateur), avec un état `isPristine` pour afficher le chargement | `structure` / `ui` |
| 5 | `createdEntryId` (params de la liste) n'est plus jamais donné : le défilement vers le devoir créé (`componentDidUpdate`, `setTimeout` d'une seconde) est mort | `dette` |
| 6 | Code mort : `uploadHomeworkDiaryEntryImages` et le paramètre `uploadedImages` de `createHomeworkDiaryEntry` (jamais passés), `fetchHomeworkDiaryListIfNeeded` ; `components/homework-card/` a un `index.ts` **et** un `index.tsx` identiques | `dette` |
| 7 | Params non sérialisables : `task.date` (`Moment`) dans les params de `task-details` ; `navActionOnSuccess` (action de navigation) dans ceux de `create` : revenir par `goBack` / `popToTop` décidé par l'appelant | `structure` |
| 8 | ~~**Bug** : le workflow de `timeline` (`rights.ts`) navigue vers `create` sans `navActionOnSuccess`~~ : `StackActions.pop()` donné dans la bascule (params typés). À vérifier à la reprise du workflow | `dette` |
| 9 | ~~Sélection du cahier par le store~~ : fait dans la bascule (décision 3). ~~Depuis une notification, le titre et les droits viennent de la liste des cahiers~~ : le template les charge avec les devoirs (décision 6) | — |
| 10 | `StyleSheet.create` dans `create.tsx`, `templates/task-list/component.tsx`, `components/HomeworkTaskDetailsScreen.tsx` ; styles en ligne (`iconStyle` tourné, couleur du bandeau, `contentContainerStyle` calculé) | `styles` |
| 11 | `moment` (actions `tasks` / `deleteEntry`, reducers, cartes, `HomeworkDayCheckpoint`, liste) alors que `create` est déjà en `Temporal` | `temporal` |
| 12 | `PageView`, `pageGutterSize` (liste des devoirs) | `dette` |
| 13 | `updateNavBarTitle` appelé à chaque `componentDidUpdate` ; `getDerivedStateFromProps` et `componentDidUpdate` recopient tous deux `isFetching` dans le state ; listes recalculées à chaque rendu (`getDataInfo` plusieurs fois par rendu) | `performance` |
| 14 | `create` : `saving={true}` passé à `RichEditorForm` pour gérer soi-même la confirmation de sortie ; `ToDo` d'origine « confirmer une date passée » | `dette` |
| 15 | `buttonAction` vides avec un appel à `Trackers` commenté (écrans vides de l'explorateur et du choix) | `dette` |
| 16 | Les droits : `check` = élève ou parent (`Todo` d'origine : à lire dans les droits de ressource) ; enseignant requis pour créer en plus du droit sur le cahier | `droits` (à valider) |
| 17 | Erreurs `tsc` restantes (7) : `SectionList` du template (×4 : sections, `item` `unknown`, `null` pour les composants d'en-tête / vide), `HomeworkSelectScreen` (`diaryList: undefined`), `homework-card` (nom d'icône `string`), `actions/tasks` (`fetchHomeworkTasksIfNeeded`). ESLint : 6 (3 `getState` inutilisés, `homework-card` : ordre d'imports ×2 et `index.tsx` hors du projet) | `erreurs` |
| 18 | ~~`selectedDiary` pas gardé entre deux lancements~~ : sans objet, le state disparaît (décision 3) | — |
| 19 | `homework/select` → `create` avec `navActionOnSuccess: StackActions.popToTop()` : la modale est dans la pile racine, où `popToTop` la ferme mais laisse l'écran de choix ouvert (avant : retour à la racine de la pile du module). Écran atteint seulement par le workflow de `timeline`, débranché : `ToDo(homework-migration)` dans `components/HomeworkSelectScreen.tsx`, à reprendre avec lui (et backlog 7) | `dette` |
| 20 | Composants d'interface qui naviguent : `components/HomeworkSelectScreen.tsx` (`useNavigation`), `components/HomeworkTaskDetailsScreen.tsx` (prop `navigation`) ; le template reçoit `diaryId` mais aussi `session` en prop | `structure` |
| 21 | L'accueil avec un cahier : le template remplace le titre des options (explorateur) par celui du cahier, par `setOptions` ; si la liste des cahiers passe de 1 à plusieurs (rafraîchissement), le titre du cahier reste | `ui` |

### Noté, non traité

- **dev/comm** modifie le module (onglet en 1D, `navigation/actions.ts` et `goToHomeworkTasksAction` après création, `notif-handler` vers l'onglet d'accueil du thème, `HomeworkSelectScreen`, `HomeworkTaskListScreen`, icône native `ic_homework`) : rien de cela n'est sur `feat/navigation`, c'est le report de dev/comm ([inventaire-dev-comm.md](inventaire-dev-comm.md) §5.1, §6), pas la bascule.
- `src/framework/components/dayselector/` : importé nulle part, il importe `homework/components/day-cell` (le framework dépend d'un module) ; un équivalent existe dans `pickers/day/day-cell/`. Ligne dans [later.md](later.md).
- `intents.notification` : à jouer quand `notifications` les lira (ouverture par-dessus les onglets, à la place de l'onglet de `timeline`).

## 6. Décisions

1. **Route d'accueil `homework`, sans suffixe** (2026-12-07, développeur) : télémétrie inchangée, comme `workspace`. Options écartées : `homework/home`, `homework/initial`.
2. **Faire évoluer le template d'`explorer` avant la bascule** (2026-12-07, développeur) : l'accueil affiche l'explorateur dans son propre écran, et le template empile la route de l'écran qui l'affiche (`useRoute`) : sans évolution, un dossier aurait empilé l'accueil. Prop facultative `onOpenFolder(folder)`, appelée seulement si l'écran a le focus (la garde `isFocused` reste dans le template) ; sans elle, comportement inchangé ([explorer.md](explorer.md) décision 15). **Fait le 2026-12-07**, commité (`dd9922d3b`). Conséquence : `homework/explorer` reste déclarée (options `explorerScreenHeader`). Options écartées : une prop du nom de la route à empiler (`string`, ou union des routes qui rend les types circulaires) ; empiler l'accueil avec `folderId` ; déclarer `homework/explorer` et y remplacer l'accueil.
3. **Le cahier passe par les params, plus par Redux** (2026-12-08, développeur ; exception à « porter tel quel ») : `diaryId` en param de `homework/task-list` (et en prop quand l'accueil affiche la liste), lu aussi dans les params de `task-details` et `create` ; plus de `selectedDiary` dans le store, ni de sélection automatique par `fetchHomeworkDiaryList`. Changements dans les écrans (accueil, explorateur, choix, liste, détail), l'intent de notification et le workflow de `timeline` (§4). Remplace la question 4 (sélection par `getStore().dispatch` dans l'intent).
4. **Onglet en 1D, libellé du serveur** (2026-12-08, développeur) : un onglet en 1D seulement (choix du mobile, selon le niveau du thème choisi par l'utilisateur ; forme : décision 5) et sans `labelI18n` : le libellé est le nom de l'app reçu de `GET /api/me/applications`, qui doit être le bon ; le mobile n'en a plus la responsabilité. `entries.myApps` gardé.
5. **Onglets par niveau : une liste de l'app** (2026-12-08, développeur) : `src/app/config/tabs.ts` donne, par niveau du thème, les modules de la barre d'onglets et leur ordre ; `entries.tab` ne décrit que l'aspect de l'onglet ; `entries.tab.order` supprimé ; un nom sans `entries.tab` n'est pas affiché (`console.warn`) ; `useOpenModule` vérifie que l'onglet existe vraiment (module chargé, `entries.tab`, dans la liste du niveau, droits de l'utilisateur). Fait à part, avant la bascule ([theme.md](theme.md) D9, révisée). Pour `homework` : `entries.tab` sans `levels` ni `order`, et `'homework'` à la place de `'cmodule'` dans la liste `'1D'`, pendant la bascule (décidé le 2026-12-08 ; le nom ne compile pas tant que le module n'est pas chargé). Option écartée : `entries.tab.levels` dans chaque module (forme d'origine de D9).
6. **La liste des devoirs devient un template** (2026-12-08, développeur ; exception à « porter tel quel ») : `templates/task-list/`, avec le cahier en prop (`diaryId`). L'accueil l'utilise quand il n'y a qu'un cahier ; avec plusieurs, l'explorateur mène directement à l'écran `homework/task-list` (params `{ diaryId }`), qui l'utilise aussi. Cet écran charge les données du cahier (titre, droits), pour les avoir aussi quand on vient d'une notification. Constat : `/homeworks/get/{id}` (déjà appelé pour les devoirs) renvoie le cahier (`title`, `owner`, `shared`), que le reducer `diaryList` range ; sauf pour un cahier sans devoir (`homeworkTasksAdapter` s'arrête avant de remplir `diaryInfo` quand `data` est vide) : à corriger dans la bascule pour que l'écran ait ses droits.

### Questions ouvertes

Aucune.


## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` du dépôt (comparé fichier par fichier) | 677 erreurs ; module : 17 (TS2613 `module-config`, TS2614 ×2 / TS2724 `reducers`, TS2322 / TS2345 / TS2694 ×3 `explorer`, `HomeworkSelectScreen` ×3, `HomeworkTaskListScreen` ×6, `homework-card`, `rights`, `actions/tasks`) | 663 erreurs ; module : 7 (backlog 17). Aucune erreur nouvelle : le seul fichier « nouveau » est `templates/task-list/component.tsx`, avec les erreurs de `SectionList` déplacées de `components/HomeworkTaskListScreen.tsx` |
| ESLint sur le dossier | 15 problèmes (15 erreurs) | 6 (6 erreurs, déjà présentes) |
| `yarn lint-all` | 1 889 problèmes | 1 880 problèmes |
| Jest | 601 / 601 (suite `media/source.test.ts` en échec, déjà) | 601 / 601 (même suite en échec) |
| Compteurs de [SUIVI.md](SUIVI.md) | `à faire`, 6 écrans anciens, 7 fichiers sur l'ancienne navigation, 4 `connect(` | `basculé, sans test`, 0 écran ancien, 6 nouveaux, 0 fichier sur l'ancienne navigation, 4 `connect(` ; `migration-status --check` : « Legacy counters did not go up » |
| `testID` | `homework-create-save`, `tabbar-homework` | inchangés ; 3 ajoutés (§3) |
| Bundle de dev iOS (`react-native bundle --dev`) | — | construit sans erreur |
| Flows Maestro ou recette manuelle | aucun flow | aucun flow |
| Parcours joué dans l'app (iOS, Android) | — | pas testé dans l'app |

Ce qui ne peut pas encore être joué dans l'app : comportements 6 (notifications, lecture des intents) et 7 (`timeline`).

## 8. Mesure

Questions posées par l'agent : 4 (décisions 1 à 5). Le développeur a remplacé deux recommandations : `explorer` évolue (au lieu d'empiler l'accueil), le cahier passe par les params (au lieu de `getStore().dispatch`) ; il a aussi décidé la liste des devoirs en template et les onglets par niveau (décisions 5, 6).

Ce que `tsc` a attrapé pendant la bascule : un import par défaut du template qui perdait le namespace de types (TS2503) rendait les params de `homework/task-list` `any`, et **relâchait le typage de toutes les routes** (une erreur de `timeline` et un `@ts-expect-error` de `blog` disparaissaient). À retenir : une erreur disparue ailleurs dans la comparaison `tsc` est un signal. Et `StackNavigation` ne connaît pas les modales : `RootNavigation` pour une classe qui ouvre les deux.

## 9. Assainissement

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
