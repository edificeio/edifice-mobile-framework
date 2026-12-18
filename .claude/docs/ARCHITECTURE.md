# ARCHITECTURE.md

Architecture du code de l'application, à destination des agents IA (et des développeurs). Fusion, le 2026-11-19, de `docs/ARCHITECTURE.md` (les deux générations) et de l'ancienne version de ce fichier (système historique seul).

> Important : deux générations de code cohabitent (modules et navigation). **Avant de modifier un module, identifie sa génération** (§2) et suis ses conventions. Ne mélange pas les deux dans un même module. L'objectif à court terme est de migrer l'ancienne génération vers la nouvelle : voir le skill `migrate-module` ([INTENT.md](../skills/migrate-module/INTENT.md)).

## 1. Arborescence

```
/
├── src/                        Code de l'app
│   ├── app/                    Bootstrap, navigation, registre des modules
│   │   ├── navigation/         Navigation ANCIENNE (dynamique)
│   │   ├── navigation-new/     Navigation NOUVELLE (statique)
│   │   ├── module-toolkit/     Classes CoreModule / EntModule, loader, hooks (nouveau système)
│   │   └── config/modules.ts   Liste des modules chargés (nouveau système)
│   ├── framework/              Cœur historique
│   │   ├── components/         UI partagée (button, card, modals, …)
│   │   ├── hooks/              Hooks communs
│   │   ├── navigation/         Helpers de navigation de l'ancien système (helper.ts, tabModules.tsx)
│   │   ├── util/               Transport, oauth2, storage, notifications, …
│   │   └── modules/            Modules ANCIENS (+ communities, voir §2)
│   ├── modules/                Modules NOUVEAUX réécrits (auth, media, myapps, user, audience, editor, notifications)
│   ├── infra/, ui/, util/      Legacy (non vérifié)
│   └── specs, test-utils, types/
├── __overrides__/              Marque blanche (common, dev, neo, one, ent77, openent, …)
├── ios/  android/             Natif
├── assets/                     i18n, icônes, images, animations
├── .claude/                    Doc pour les agents : docs/ (ce fichier, CONVENTIONS, OVERRIDES, TICKET-WORKFLOW), rules/, skills/ (dont migrate-module : règles et suivi de la migration)
└── cli, gen, jest, patches, vendor, svgs-backup/   Outillage
```

## 2. Les deux générations de modules

Un module est une fonctionnalité isolée (blog, mails, auth, …) avec son dossier. Son `name` doit être identique au nom du dossier.

|                | Ancien                                               | Nouveau                                                                      |
| -------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------- |
| Emplacement    | `src/framework/modules/<module>/`                    | `src/modules/<module>/`                                                      |
| Déclaration    | `module-config.ts` + `index.ts` (`NavigableModule`)  | `index.ts` seul : `new CoreModule({...})` ou `new EntModule({...})`          |
| Enregistrement | par le framework à la connexion                      | `src/app/config/modules.ts`                                                  |
| Écrans         | `navigation/navigator.tsx` (`createModuleNavigator`) | déclarés dans `screens` / `modals` du module (`defineScreen`, `defineModal`) |
| Redux          | `reducer.ts` / `store.ts` + `Reducers.register`      | `redux: { reducer }` dans la config du module                                |
| Notifications  | `notif-handler.ts`                                   | `intents.notification`, lu à l'ouverture d'une notification push ; pas encore depuis le fil (timeline / home, voir §6) |
| Exemples       | `blog`, `timeline`, `wiki`, …                        | `auth` (le plus complet), `media`                                            |

**Pourquoi deux emplacements ?** Le dossier `src/modules/` n'existe que pour éviter les confusions. Il accueille les premiers modules convertis, **techniques**, qui centralisent la plupart des fonctionnalités du framework : ils sont **entièrement recodés**, d'où un emplacement distinct. Les modules **fonctionnels** (blog, wiki, timeline, …) seront migrés **sur place**, dans `src/framework/modules/`. Raison : d'autres équipes les modifient pendant la migration, et rester au même endroit garde les conflits git faciles à gérer.

Conséquence : l'emplacement ne dit pas la génération. Un module de `framework/modules/` peut être ancien ou déjà migré : regarde son `index.ts` (`NavigableModule` = ancien, `CoreModule` / `EntModule` = nouveau). **Ne déplace pas un module migré sur place vers `src/modules/`.**

> `communities` est dans `framework/modules/` avec l'ancienne structure (`NavigableModule`). `CLAUDE.md` §5 le cite comme référence récente, mais il ne sert pas de modèle de migration.

Les modules du nouveau système sont de deux types (`src/app/module-toolkit/types.ts`) :

- `CoreModule` : module technique (auth, media, notifications, …), disponible sans droits ENT.
- `EntModule` : module lié à une app ENT. Sa seule particularité est d'être **soumis aux droits d'accès** (`matchEntcoreApp`, `matchEntcoreWidget`, `hasRight`).

**Droits** : `isModuleAvailableForUser(module, session)` (`src/app/module-toolkit/rights.ts`) dit si l'utilisateur peut utiliser un module, d'après les droits de la session. Chaque condition **déclarée** doit être remplie : `matchEntcoreApp` dans `session.rights.apps`, `matchEntcoreWidget` dans `session.rights.widgets`, `hasRight(session)` vrai. Un module qui n'en déclare aucune (tout `CoreModule`) est toujours disponible. Dans un composant : `useUserAvailableModules()`. Un module par son nom : `useModule(name)`, ou l'objet `useModulesRecord()` (typé `AllModulesRecord`, construit une fois avec le tableau dans le contexte de `ModuleLoader`) avec `getModuleByName` pour un nom venu des données. Les onglets des modules indisponibles sont masqués.

Un onglet (`entries.home.tab`) n'est pas propre à `EntModule` : un `CoreModule` peut aussi en déclarer un.

### 2.1 Structure d'un module ancien

```
<module>/
├── index.ts               Enregistrement (NavigableModule)
├── module-config.ts       Configuration (voir §2.2)
├── navigation/            index.ts (types + route names) et navigator.tsx (écrans)
├── screens/               Écrans, un dossier par écran
├── components/            Composants non transverses
├── model/                 index.ts, rights.ts, business.ts
├── service/               Appels API
├── reducer.ts | reducer/  State Redux (+ actions/)
├── storage/               Accès au storage
└── notif-handler.ts       Ouverture de notifications / push
```

Un écran suit le gabarit en 4 fichiers : `index.ts` (API publique), `screen.tsx`, `styles.ts`, `types.ts`. Son nom est de la forme `<NomModule><NomEcran>Screen` (ex. `MonModuleHomeScreen`).

### 2.2 Configuration d'un module ancien (`module-config.ts`)

```ts
export default new NavigableModuleConfig<'monModule', IMonModuleReduxState>({
  name: 'monModule',                // = nom du dossier
  entcoreScope: ['monmodule'],      // scopes OAuth2 requis par la couche service
  matchEntcoreApp: '/monmodule',    // correspondance app ENT ⇔ module (droits)
  storageName: 'monModule',         // préfixe des clés de storage
  displayI18n: 'monModule.tabName', // clé i18n du nom
  displayAs: 'tabModule',           // 'tabModule' (tab bar) ou 'myAppsModule' (menu Mes applis)
  displayOrder: 0,                  // ordre dans l'emplacement (facultatif)
  displayColor: theme.palette.complementary.blue,
  displayPicture: { type: 'Icon', name: 'monmodule-off' },
  displayPictureFocus: { type: 'Icon', name: 'monmodule-on' }, // tabModule uniquement (facultatif)
  displayBadges: { MONMODULE: { color: … } },                  // facultatif (la clé vient du backend, voir plus bas)
});
```

- Les autres clés sont listées dans `~/framework/util/moduleTool.ts` ; leur valeur par défaut est calculée.
- Les champs `display*` acceptent une fonction `(matchingApps, matchingWidgets) => valeur` pour dépendre des droits. `displayPicture*` prennent les props du composant `Picture` (sans taille).
- **Droits** : `matchEntcoreApp` est une string (champ `address` de l'app ENT) ou une fonction `(app, allApps) => boolean`. Par défaut, le module s'affiche si au moins une app ENT correspond ; `hasRight(matchingApps, matchingWidgets)` remplace cette condition.
- `displayBadges` : la clé en majuscules (`MONMODULE`) **n'est pas déduite du code du repo** : elle correspond à une donnée du backend (le type de badge d'app). En pratique on la fait coïncider avec le nom du module, mais ce n'est pas garanti. Vérifie la valeur côté backend. Ne précise que les valeurs qui changent (icône ou couleur), sans recopier les originales.
- Pour changer le badge d'une app qui n'existe pas dans l'app mobile, modifier la config du module `timeline`.

### 2.3 Structure d'un module nouveau

```ts
export default new CoreModule({
  // ou EntModule
  name: 'media', // = nom du dossier
  scope: ['workspace'], // scopes OAuth2
  screens: { 'media/…': Screen }, // écrans (clés préfixées par le nom du module)
  modals: { 'media/carousel': Screen }, // modales
  redux: { reducer }, // facultatif
  storages: [mediaStorage], // storages avec migrations (obligatoire de les déclarer)
  fileManager: { avatar: { allow: ['image'], multiple: false, sources: ['camera', 'gallery'] } }, // facultatif : `FileManager.pick({ module, usecase })`
  entries: {
    // facultatif, chaque clé aussi ; chaque entrée a une `route` obligatoire : un écran du module sans params obligatoires (`EntryRoute`) ;
    // un lien de `userMenu` peut aussi ouvrir une modale sans params obligatoires
    // accueil du module : « Mes applis » l'ouvre pour l'app du module (`matchEntcoreApp`), son onglet l'affiche, `getModuleTarget` /
    // `useOpenModule` empilent les écrans du module au-dessus (sans elle, le module ne s'ouvre pas depuis ailleurs). Params facultatifs permis.
    home: {
      route: 'media/…',
      tab: { iconActive, iconInactive, testId, labelI18n }, // facultatif : onglet de la tab bar ; affiché s'il est dans la liste du niveau du thème (`src/app/config/tabs.ts`), dans son ordre
      //   libellé : `labelI18n` (clé i18n) s'il est donné, sinon l'`appName` de l'app du module (`myapps`), sinon `name` (`getTabLabel`)
    },
    userMenu: [{ route: 'media/…', labelI18n, icon, testID, section: 'configuration', order, if: session => … }], // liens dans l'accueil de `user`
  },
  intents, // facultatif ; déclaré dans `intents.ts` à la racine du module (voir plus bas)
  entTrackingName: 'MyAccount', // facultatif : nom du module dans les rapports du tracker ENT (accès au module)
  // EntModule : matchEntcoreApp, matchEntcoreWidget, hasRight
  // Hooks de session : sessionSetup, sessionEffect, sessionTeardown
});
```

- Les noms de route doivent être préfixés par le nom du module (`<module>` ou `<module>/<suffixe>`), sinon le type résout en `never`.
- Un préfixe `$` (ex. `auth/$load-account`) signale un écran qui héberge un conteneur de navigation indépendant et délègue sa télémétrie.
- `scope` : scopes OAuth2 dont les API du module ont besoin (le jeton demande ceux de tous les modules). Leur type littéral est gardé dans celui du module : `getModuleTransport('<module>')` (`~/framework/util/transport`) donne les fonctions signées du transport (`accountFetch`, `sessionFetch`, `tokenFetch`, `accountApi`, `sessionApi`), typées pour n'accepter que les chemins sous ces scopes (`/timeline/…`). Types seulement, opt-in : voir `module-transport.ts`.
- Route d'une entrée (`EntryRoute`) : une entrée ouvre l'écran **sans aucun params** (`route.params` vaut `undefined`, pas `{}`), donc `undefined` doit faire partie des params de l'écran. `StaticScreenProps<undefined>` convient ; des params facultatifs aussi, déclarés `StaticScreenProps<{ a?: string } | undefined>` et lus par `route.params?.a`. `StaticScreenProps<{ a?: string }>` (sans `| undefined`) est refusé.
- `entries.userMenu` : `user` lit les liens des modules disponibles avec `useUserMenuEntries(section)` (triés par `order`, liens de `user` compris, puis ceux sans `order` dans l'ordre des modules) ; le module qui déclare un lien ne dépend pas de `user`. Un lien ouvre un écran **ou une modale** du module, **sans params** : l'accueil l'ouvre par `navigation.navigate(link.route)`. Ce qu'il montre se lit dans l'écran ouvert (la session, un store, un stockage). `if?: (session) => boolean` dit si le lien s'affiche : **synchrone**, appelé à chaque rendu de l'accueil (`useUserMenuEntries` n'est pas mémoïsé ; c'est l'accueil qui se rend à nouveau quand il reprend le focus, `useIsFocused` : un lien montré par ce qui s'est passé sur un autre écran apparaît au retour). Il lit ce qui est déjà su : ce qui dépend d'une requête est écrit avant (par un `sessionEffect`, dans un store zustand ou un stockage) et lu par le `if`. Modèle : l'annonce du jour de `splashads` (`src/modules/splashads/index.ts`, `hasTodaySplashads`). Une entrée `create` est prévue, ajoutée avec son premier consommateur.
- `intents` : ce que le module ouvre quand on le lui demande d'ailleurs, en **tableaux** de `{ …, getRoutes }` (à la différence d'`entries`, des objets avec une `route`). Leur méthode `getRoutes(data, mode)` **renvoie une liste de routes** (`IntentRoutes` : jamais vide, des objets `{ name, params }`, les routes que prennent `redirect` et `getModuleTarget` ; seule la dernière peut être une modale ; la première peut être l'accueil du module, `{ name: Module.HomeRoute, params? }`, voir plus bas) ou `undefined` ; elle ne navigue pas et n'a pas d'effet de bord. La première liste obtenue arrête la recherche ; `undefined` (ou une exception, loguée) passe à l'intent compatible suivant (modules dans leur ordre, puis tableaux). `runResourceIntents`, `runNotificationIntents`, `runUrlIntents(modules, data, mode)` et `runUserIntents(modules, session, action, users, mode)` (`src/app/module-toolkit/intents.ts`) rendent `{ module, routes }`, le module étant celui qui déclare l'intent. C'est **l'appelant qui ouvre les routes**, selon le `mode` qu'il a demandé (`IntentMode`) :
  - `'redirect'` : les routes sont empilées **après l'accueil du module**, dans son onglet (`navigation.redirect(...getModuleTarget(module, routes))`). L'intent donne les écrans sur lesquels l'utilisateur revient (un billet : la liste de son blog, puis le billet). Pour une notification push, une URL de la plateforme, après une création ;
  - `'navigate'` : les routes sont **poussées au-dessus de l'écran courant**, dans l'ordre. L'intent ne donne en général que l'écran à montrer. Pour une ressource dans un contenu, et plus tard le fil de notifications.

  **L'accueil du module** : `Module.HomeRoute` (static de `Module`, `~/app/module-toolkit`) tient lieu du nom de l'écran d'accueil (`entries.home.route`), en **première route seulement**, avec des params facultatifs typés comme ceux de l'accueil : `[{ name: Module.HomeRoute }]` (ouvrir l'accueil, ex. `news`, `nabook`, `schoolbook`), `[{ name: Module.HomeRoute, params: { from } }, …]` (lui donner des params). En mode `'redirect'`, `getModuleTarget` le remplace par l'accueil, avec ces params ; sans lui, il ajoute l'accueil sans params. En mode `'navigate'`, les `run…Intents` le remplacent avant de rendre les routes (un module sans accueil : pas de route, avertissement en développement). Une route qui porte le nom de l'accueil est un autre écran, empilé au-dessus (un dossier de `workspace`) : avant le 2026-12-16, une telle route sans params était fusionnée avec l'accueil (`repeatsPrevious`, retiré). Décidé avec `mails` ([mails.md](../skills/migrate-module/journal/mails.md) décision 10).

  Synchrone : ce qui demande des requêtes pour choisir l'écran (ex. `form`) se fait dans l'écran ouvert. Ils s'écrivent dans **`intents.ts`** à la racine du module, jamais en ligne dans la config (modèle : `src/framework/modules/blog/intents.ts`). Les listes de routes partagées s'y exportent (`blogPostRoutes({ blogId, postId }, mode)`) : elles servent à l'intent et aux écrans qui redirigent après une création :

  ```ts
  // intents.ts
  export const blogPostRoutes = ({ blogId, postId }: { blogId: string; postId: string }, mode: IntentMode = 'redirect'): IntentRoutes => {
    const post = { name: 'blog/blog-post-details', params: { blogId, postId } } as const;
    return mode === 'redirect' ? [{ name: 'blog/list', params: { blogId } }, post] : [post];
  };

  export const intents: ConfigForIntents = {
    resource: [{ resourceType: 'blog', getRoutes: resource => [{ name: 'blog/list', params: { blogId: resource.resourceId } }] }],
    notification: [notificationIntent({ type: 'BLOG', eventType: ['PUBLISH-POST'], getRoutes: (notification, mode) => (ids ? blogPostRoutes(ids, mode) : undefined) })],
  };
  ```

  Le type `ConfigForIntents` suffit à typer les `getRoutes` (même typage qu'en ligne). Quatre sortes :
  - `intents.resource` : `{ resourceType, getRoutes(resource: ResourceMedia, mode) }`. `useOpenMedia` (`openResource`, `openMedia(s)`) demande les routes à ceux dont le `resourceType` est égal à `ResourceMedia.resourceType` (nom technique de l'app : `'blog'`, `'wiki'`…), parmi les modules disponibles pour l'utilisateur (`runResourceIntents`, mode `'navigate'`), et les **pousse dans l'onglet courant** (`navigation.pushInTab`) : les modales sont fermées d'abord (avec leurs confirmations), l'utilisateur reste dans son onglet, même depuis une modale ; sans route, la ressource s'ouvre dans le navigateur. Remplace les anciens intents (`registerIntent`).
  - `intents.notification` : `{ type, eventType: string | string[], getRoutes(notification, mode) }`, déclaré par `notificationIntent({ … })` pour que la notification (`IAbstractNotification`) ait le `type` et l'`event-type` de l'intent. À l'ouverture d'une **notification push** (module `notifications` : écoutées par `PushNotificationsProvider`, déclaré dans `src/app/providers.ts` ; ouvertes par `push-opening.ts` dans la session en cours, sinon au prochain `sessionEffect`), `runNotificationIntents(…, 'redirect')` puis `createModuleTarget` donnent la cible, ouverte par une **redirection** (`redirect` : modales fermées, confirmations de `useConfirmRemove`, changement d'onglet) ; sans cible, la notification s'ouvre par `openUrl` si elle a une ressource. Pas encore lu depuis le fil de notifications (timeline / home) : les routes y seront poussées en mode `'navigate'`, dans l'onglet courant (§6).
  - `intents.url` : `{ getRoutes(url: URL, mode) }`. Ouvre dans l'app une URL de la **plateforme du compte connecté** au lieu du navigateur (cas de Nabook, à sa bascule ; base des futurs liens profonds). L'URL est déjà absolue et toujours de la plateforme ; il n'y a pas de filtre déclaratif : l'intent la lit et rend `undefined` si elle ne le concerne pas. Lu par `openUrl` à travers le gestionnaire d'URL de la session (voir « Ouvrir une URL », §3.2).
  - `intents.user` : `{ action, getRoutes(users: readonly IntentUser[], mode) }`, `IntentUser` étant `{ id, displayName, type }`, et `isAvailable?(session)` facultatif : un intent que la session ne peut pas utiliser est ignoré (la messagerie Carbonio, sans écrans dans l'app). Fait une action connue (`UserIntentAction` : `'message'`, écrire aux utilisateurs) pour un module qui ne connaît pas celui qui la fait (le profil de `user` ne connaît pas `mails`). `useUserIntent(action)` (`src/modules/user/hooks.ts`, comme `useOpenMedia` dans `media` : le module qui possède le type d'objet donne le hook qui l'ouvre) rend la fonction qui fait l'action avec les utilisateurs donnés (`runUserIntents`, mode `'navigate'`, routes **poussées dans l'onglet courant** par `pushInTab` ; un toast d'erreur si aucun intent ne donne de routes), ou `undefined` si aucun module disponible ne déclare l'action pour la session (`hasUserIntent(modules, session, action)`) : l'appelant n'affiche alors rien. Une action nouvelle s'ajoute à `UserIntentAction` avec son premier module.
  - **Typage** : `RedirectScreenRoute` et `RedirectModalRoute` (`~/app/navigation-new`) sont les unions, sur tous les écrans et toutes les modales des modules, des `{ name, params }` (`params` facultatif seulement si l'écran accepte `undefined`). `IntentRoutes` est `RedirectRoutes` : des écrans, la dernière route pouvant être une modale (une modale n'a pas sa place dans la pile d'un onglet ; ailleurs, elle ne compile pas), ou ces routes précédées de `Module.HomeRoute` (params de l'accueil d'un module quelconque : les intents ne sont pas typés par leur module ; dans `getTarget(name, routes)`, ceux de l'accueil du module nommé). `intents` n'est pas un générique du module. `getRoutes` est une méthode (paramètres bivariants), pour qu'un intent restreint entre dans le tableau ; un intent qui n'a pas besoin du `mode` l'omet.
- `fileManager` : enregistré au chargement des modules (`ModuleLoader`) dans le registre que lit `FileManager.pick`.
- Les modules peuvent se brancher sur le cycle de session (`sessionSetup`, `sessionEffect`, `sessionTeardown`). Voir les commentaires de `src/app/module-toolkit/types.ts`.
  - `sessionSetup` / `sessionTeardown` mettent en place et démontent ce dont la session a **besoin pour fonctionner** ; `sessionEffect` et son cleanup sont ses **effets de bord**. Exception : ce qui est durable mais a besoin des écrans de l'utilisateur (une permission demandée, comme celle des notifications push) se met en place dans `sessionEffect`, et reste défait par `sessionTeardown` (dans `sessionSetup`, la demande s'afficherait par-dessus l'écran de connexion). `sessionSetup` ne doit rien écrire : il rend un `onSuccess` (synchrone) qui écrit ce qu'il a chargé, appelé une fois que les setups de tous les modules ont réussi et que la session existe (avant `sessionEffect`).
  - `sessionEffect` peut rendre un **cleanup** (comme `useEffect`), appelé à la fin de la session : c'est là que s'arrête ce qu'il a lancé pour la durée de la session (abonnements, timers). `signal` annule le travail encore en cours (requêtes). `sessionTeardown(account)` défait ce que les sessions d'un compte ont mis en place de **durable** (enregistrement sur un serveur) : appelé à la fin de la session, mais aussi pour les autres comptes au démarrage d'une session (rattrapage, éventuellement d'un lancement précédent), et avant la suppression d'un compte. Ce n'est donc pas un appel par session : il doit ne rien faire quand il n'y a rien à défaire.
  - `sessionEffect(session, { signal, navigation, modules, tabModules })` n'est appelé qu'une fois que la navigation **affiche la session** : ses onglets sont montés, avec la pile de leur onglet. Les onglets se donnent à chaque session (`useUserScreensReady` dans `navigators/tabs.tsx` appelle `onUserScreensReady` d'`AppNavigation`, auquel `AppStartupHandler` passe `attachNavigation` des flows) ; au lancement, ils attendent que le conteneur soit prêt (événement `ready`). Ils sont remontés à chaque connexion (`reset` vers les onglets avec une nouvelle clé), et le cycle de vie oublie la navigation à la fin de chaque session : une session qui démarre avant que React ait rendu ses onglets (connexion, changement de compte) attend. Elle n'est jamais démarrée si elle finit avant. `navigation` (`SessionNavigation`) est le conteneur de navigation, pas celui d'un écran : `navigate`, `dispatch`, `reset`, `goBack`, `canGoBack`, `getState`, `getRootState`, `addListener`, sur les routes de la pile racine. `getState` ne donne que l'état que le conteneur a stocké : un navigateur imbriqué qui n'a pas encore changé (les onglets et la pile de leur onglet, au démarrage d'une session) n'y est pas ; `getRootState` les a tous. `modules` : les modules disponibles pour l'utilisateur, pour lire leur config hors de React (`intents`…). `tabModules` : les modules de la tab bar (liste du niveau du thème), pour `createModuleTarget`. Il sert à ce que la session affiche d'elle-même, sans écran (une modale après la connexion). `sessionSetup` et `sessionTeardown` ne la reçoivent pas.
- Structure attendue d'un module : `model/` (domaine agnostique, règles par objectif), `actions.ts` (actions de l'utilisateur), `util.ts`, `service/`, `store/`, `storage.ts`. Voir « Structure d'un module » dans `.claude/skills/migrate-module/CONVENTIONS.md` (exemple : `src/modules/myapps`).
- Dossiers observés dans `modules/auth` (le plus complet) : `screens/`, `navigation/`, `components/`, `hooks/`, `service/`, `model/`, `store/`, `storage.ts`, `tracking.ts`, tests `*.test.ts` à côté du code.

## 3. Navigation

### 3.1 Ancien système (`src/app/navigation/`)

Navigation **dynamique** : chaque module fournit son navigator, branché par le framework selon les droits de l'utilisateur à la connexion.

```
navigation/
├── index.tsx              NavigationContainer, RootStack, `navigationRef` global
├── root-navigation.tsx    Écrans des modules core
├── main-navigation.tsx    Tab bar principale
├── leaf-stack.tsx         Layout des stacks de modules
├── layout.tsx, util.tsx, types.ts (types `@deprecated`, `any`)
```

Arbre : `RootStack` (NativeStack : modales globales + écrans d'auth) → `Tabs` (BottomTabs) → un `TabStack` par onglet, contenant **tous les écrans de tous les modules**. On peut ainsi faire `navigate()` d'un module à l'autre sans changer d'onglet. Au changement d'onglet, l'utilisateur arrive toujours sur l'accueil de l'onglet.

**Limite majeure : les modales des modules sont mélangées aux écrans, dans le `TabStack`** (via `Stack.Group` + `presentation`). Cela pose parfois des problèmes (la modale vit dans l'onglet courant). Seules les modales globales (Pdf, Carousel, …) sont dans le `RootStack`.

**Le typage de la navigation est faible** : `types.ts` est `@deprecated` et typé `any`. Ne t'appuie pas dessus pour valider une navigation.

Deux emplacements de modules (`displayAs`) : `tabModule` (tab bar) et `myAppsModule` (menu Mes applis). Les onglets passent par `src/framework/navigation/tabModules.tsx`, transitoire d'après le code.

Conventions :

- Dans `<module>/navigation/index.ts` : `routeNames` (la route d'accueil du module vaut `moduleConfig.routeName`) et l'interface des params (`extends ParamListBase`).
- Dans `<module>/navigation/navigator.tsx` : `createModuleNavigator(...)` avec les `Stack.Screen`. Toujours déclarer `name`, `component`, `options` et `initialParams`, même vides.
- Naviguer : utiliser la prop `navigation` de l'écran (`props.navigation.navigate(...)`, `CommonActions`, `StackActions`). À défaut, `navigate<Params, typeof routeNames.X>(...)` de `~/framework/navigation/helper`, typé selon l'écran cible.
- Navbar : implémenter `computeNavBar` (cf. gabarit d'écran) et l'appeler dans la config de l'écran du `navigator.tsx`.
- Modale globale (Pdf, Carousel, …) : `open*Modal({...props}, navigation)`. Modale de module : `Stack.Group` avec `presentation` (ex. `formSheet`) dans `screenOptions`.
- Ne pas importer `navigationRef` pour naviguer (le code le déconseille) : utiliser les hooks / la prop `navigation`.

### 3.2 Nouveau système (`src/app/navigation-new/`)

Navigation **statique** (`createStaticNavigation`) : les modules déclarent leurs écrans, l'app construit les stacks.

```
navigation-new/
├── index.tsx              Conteneur, reset vers l'accueil à chaque nouvelle connexion ; point d'entrée (réexporte tout, sauf `navigators/` et `theme`)
├── types.ts               Types déduits (`StackNavigation`, `RootNavigation`, `TabNavigation`)
├── theme.ts               Thème du conteneur
├── components/            Composants publics de la navigation (`index.ts`)
│   ├── bar-background/    `BarBackground` : fond du navBar / de la tabBar, avec la ligne du thème
│   ├── native-modal/      `NativeModal` : le `Modal` de React Native, fermé quand son écran perd le focus
│   └── tab-bar-replacement/ `useTabBarReplacement` et `TabBarReplacement` : une barre de l'écran à la place de la barre d'onglets
│                          (exception : le hook est ici, pas dans `hooks/`, pour garder la fonctionnalité en un seul endroit)
│                          (`index.ts` réexporte aussi `SheetView`, dont le code reste dans `screen/sheet.tsx`)
├── navigators/             (`index.ts`)
│   ├── names.tsx          Noms de routes calculés et leurs constantes (`getTabScreenName`, `GUEST_START_SCREEN`) ; sans import à l'exécution
│   ├── root-stack.tsx     Stack racine : modales + écrans selon l'état d'auth
│   ├── tabs.tsx           Onglets, masqués si le module n'est pas disponible ; leur layout appelle `useUserScreensReady` et `useUrlOpening`
│   └── tab-stack.tsx      Un stack par onglet, avec tous les écrans non modaux
├── screen/                Code commun aux écrans (`index.ts`)
│   ├── screen.ts          `defineScreen`
│   ├── modal.tsx          Modales : `defineModal`, `modalOptions`, `modalCloseButtonOptions`, `useIsModal`
│   ├── sheet.tsx          Sheets : `SheetView`, `useSheetMaxHeight`, `sheetSpacingStyles`
│   ├── options.tsx        Options des écrans des stacks et des onglets
│   └── layout.tsx         `BaseStackScreenLayout` (enveloppe de chaque écran)
├── hooks/                 Hooks des écrans (`index.ts`)
│   ├── navigation.ts      `useNavigation` (avec `navigateAsync` et `redirect`), `useIsFocused`…
│   ├── promise.ts         `navigateAsync` / `useScreenPromise`
│   ├── confirm-remove.tsx `useConfirmRemove`
│   └── open-module.ts     Ouvrir un module : `getModuleTarget` (la seule partie de la redirection qui connaît les modules), `useModuleTarget`, `createModuleTarget`, `useOpenModule`, `useUrlOpening` (exception à `hooks/` : les fonctions sans React n'existent que pour ces hooks et la push)
├── util/                  Outils de la navigation elle-même, pas des écrans (`index.ts`)
│   ├── pending.ts         `usePendingNavigationStore` : file des navigations qui attendent la confirmation de l'utilisateur, partagée par `useConfirmRemove` et la redirection (`continueAfterConfirmation` : une étape exécutée si l'utilisateur quitte, abandonnée — et prévenue — s'il reste)
│   ├── redirect.ts        Redirection (`createRedirect`, `leaveScreens`), utilisable sans écran, sans rien savoir des modules : quitter les modales, puis revenir à l'écran visé s'il est ouvert (même nom et mêmes params) ou l'ouvrir au-dessus du premier écran de l'onglet ; forme onglet (`'$tab/x'`, `{ state: { routes } }`) : garder le début commun de la pile de l'onglet courant (un `reset` ; le premier écran comparé par son nom seul, qui prend les params donnés), ou montrer l'autre onglet avec cette pile, puis ouvrir la modale qui termine les routes, s'il y en a une. Confirmations de `useConfirmRemove` à chaque étape
│   ├── change-tab.ts      `useConfirmChangeTab` : listeners des onglets, qui quittent les écrans de l'onglet courant avant d'en changer (si `popToTopOnBlur`)
│   ├── user-screens-ready.tsx `useUserScreensReady` : appelle `onUserScreensReady` d'`AppNavigation` chaque fois que les écrans de l'utilisateur (les onglets, groupe `UserScreens`) sont prêts, à chaque connexion et changement de compte, avec le conteneur (l'app le donne à la session)
│   └── telemetry.ts       `useScreenTelemetry`, donné à chaque conteneur de navigation
└── header/                Items du header : `headerLeftActions` / `headerRightActions`, helpers `headerAction`, `headerMenu`… (`index.tsx`)
```

**Les modules importent de `~/app/navigation-new`**, jamais d'un fichier du dossier. `index.tsx` réexporte tout (`export *`) : `types.ts` et l'index de chaque sous-dossier (`components/`, `header/`, `hooks/`, `screen/`, `util/`), qui exporte lui-même tout son dossier ; `navigators/` et `theme.ts` ne sont pas réexportés. **`navigators/` ne doit pas l'être** : un `export *` est évalué dès que l'index l'est (contrairement à un import utilisé seulement dans une fonction, que les inline requires de Metro diffèrent) ; `root-stack.tsx` importe le module `~/modules/auth/requirements`, dont les écrans appellent `defineScreen` de l'index au chargement : réexporté avant `./screen`, il fait planter l'app au démarrage (« undefined is not a function », 2026-11-27). Le code de l'app qui construit une navigation importe aussi de l'index ; seuls `navigators/` et `theme.ts`, non réexportés, s'importent directement (`getTabLabel` dans l'ancienne `main-navigation.tsx`, `navigationLightTheme` dans le conteneur de `auth`). Dans le dossier, les fichiers s'importent directement entre eux (pas par un index), pour que les index ne créent pas de cycle d'imports. Un fichier de `components/`, `header/`, `hooks/`, `screen/` ou `util/` (réexportés par l'index) n'importe rien de `navigators/` à part `names.tsx`, qui ne charge rien (2026-11-27).

**Raison d'être de la migration : le typage automatique de la navigation.** Les noms de route et leurs params sont déduits des composants d'écran déclarés par les modules (`StaticParamList`, `StackNavigation`, `RootNavigation`, `TabNavigation`). **Favorise toujours ce typage**, pas de types de params écrits à la main, pas de `any`, pas de casts.

**Différence clé avec l'ancien système : les modales sont séparées des écrans.** Chaque module déclare ses `screens` (placés dans les `TabStack`) et ses `modals` (placées dans le `RootStack`), contrairement à l'ancien où tout était dans le `TabStack`.

Arbre : `RootStack` (modales de tous les modules + écrans selon l'auth) → `Tabs` → `TabStack` (écrans non modaux de tous les modules). Le `RootStack` dépend de l'état d'auth (`useAuthStage`) :

- `signedOut` : écrans des modules core (dont la connexion) ;
- `requirement` : requirements à remplir (CGU, mot de passe, …) ;
- `signedIn` : les onglets.

Les modales des modules core sont disponibles à tous les états, celles des modules ent uniquement connecté.

Règles :

- Déclarer chaque écran avec `defineScreen` ou `defineModal` dans son propre fichier. `options` est **toujours une fonction** (évite des valeurs non initialisées à l'import : i18n, thème).
- Un écran ne reçoit que `route`. Naviguer par hooks, pas par la prop `navigation`. Les params sont déduits des props du composant.
- Hooks de navigation (`useNavigation`, `useFocusEffect`, `useIsFocused`, `useScrollToTop`) : les importer de `~/app/navigation-new` (`hooks/navigation.ts`), qui les transmet depuis react-navigation. Son `useNavigation` ajoute `navigateAsync` (implémentée avec `useScreenPromise` dans `hooks/promise.ts`).
- Écran (modale ou non) qui rend un résultat : `const result = await navigation.navigateAsync('module/screen', params)` (pas de callback dans les params, ils doivent rester sérialisables). L'écran déclare ses params `StaticScreenProps<ScreenPromiseParams<Params, Result>>` : `result` est typé `Result | undefined`, et seuls ces écrans sont acceptés. Dans l'écran : `const { resolve, reject } = useScreenPromise(route)` ; l'un comme l'autre quitte l'écran (`goBack`). La promesse est réglée au démontage de l'écran, avec la dernière issue donnée, ou `undefined` si l'utilisateur l'a quitté lui-même. Un écran d'onglet reste monté quand l'utilisateur change d'onglet : la promesse attend jusque-là.
- Écran qui a besoin de fonctions de l'écran qui l'ouvre (un envoi de fichier…) : il les déclare en troisième paramètre, `ScreenPromiseParams<Params, Result, Handlers>`, et les lit par `useScreenPromise(route).handlers`. L'appelant les donne à part : `navigateAsync('module/screen', params, handlers)`, argument obligatoire dès qu'un handler l'est, et un handler de mauvaise signature ne compile pas. Elles sont gardées hors des params, avec la promesse. Un tel écran ne s'ouvre que par `navigateAsync` : un simple `navigate` ne compile pas (`screenPromiseId` obligatoire). Modèle : `src/modules/media/screens/file-import/` (ajouté le 2026-12-07).
- Rediriger : `navigation.redirect(name, params)` (`useNavigation`) ouvre un écran après avoir quitté ceux qui gênent : les modales, puis les écrans de l'onglet courant au-dessus de l'écran visé. Un écran déjà ouvert dans l'onglet avec les mêmes params (comparés un par un, `===`) est retrouvé ; sinon l'écran est ouvert au-dessus du premier écran de l'onglet (par `navigate` : un écran n'est jamais deux fois à la racine d'un onglet). Une modale est ouverte au-dessus du premier écran de l'onglet courant. Forme onglet, `redirect('$tab/x', { state: { routes } })` (construite par `getModuleTarget`, rarement à la main) : l'onglet courant garde le début commun de sa pile (un seul `reset`). Le premier écran est le même par son nom seul : il reste monté et prend les params donnés (l'accueil d'un module, `Module.HomeRoute`) ; les suivants sont comparés avec leurs params (`matchesRoute`) ; un autre onglet est montré avec cette pile (l'onglet quitté revient à son premier écran). Si la dernière route est une modale, elle n'entre pas dans la pile : elle est ouverte ensuite, au-dessus de l'onglet, dans la pile racine (la fermer ramène sur la pile de l'onglet). Chaque étape passe par les confirmations de `useConfirmRemove` : la redirection continue si l'utilisateur quitte, s'arrête s'il reste. `redirect` (et `pushInTab`) rend une promesse de l'issue : `true` une fois l'écran ouvert, `false` si la redirection est abandonnée (l'utilisateur reste) ; typée sur la forme onglet seulement (`RedirectToTab`), celle des intents. Pour une notification push, une URL de la plateforme, après une création. Hors d'un écran : `createRedirect(navigation)` (`util/redirect.ts`).
- **Jamais de `navigate` ni de `push` vers un onglet** (`'$tab/x'` ou `getTabScreenName(…)`, en nom, en `name` ou en `screen` imbriqué) : vers l'onglet courant, il retire ses écrans sans confirmation. Utiliser `redirect` (ou `getModuleTarget` + `redirect` pour un module). Règle ESLint `no-restricted-syntax` (`restrictedNavigateToTab` dans `eslint.config.js`).
- Empiler dans l'onglet courant : `navigation.pushInTab(routes)` (`useNavigation`) ferme les modales (confirmations de `useConfirmRemove`), puis pousse les routes l'une après l'autre au-dessus de l'écran affiché dans l'onglet courant ; une modale qui termine les routes est ouverte par-dessus. L'onglet ne change pas : c'est l'ouverture d'une ressource touchée dans un contenu (`useOpenMedia`, intents en mode `'navigate'`), depuis une modale aussi, où un `push` atteindrait la pile racine, qui n'a pas les écrans des onglets. Hors d'un écran : `createPushInTab(navigation)` (`util/redirect.ts`).
- Ouvrir un module : `const openModule = useOpenModule(); openModule('blog')`, pour un module qui a un accueil (`entries.home`) et que l'utilisateur peut utiliser (sans accueil : `undefined`, avec un avertissement en développement). La cible vient de `getModuleTarget` (`hooks/open-module.ts`, avec les hooks qui s'en servent : la seule partie de la redirection qui connaît les modules) : l'onglet du module s'il est dans la liste du niveau du thème (`src/app/config/tabs.ts`), avec la pile `[entries.home.route, ...routes]` ; sinon l'onglet myapps, avec `[myapps/home, entries.home.route, ...routes]`. Une modale qui termine `routes` (le scrapbook d'une notification) est ouverte par `redirect` au-dessus de cette pile. Les routes sont vérifiées contre le module nommé (`NoInfer`) : une route d'un autre module ne compile pas. Elle est ouverte par `redirect` : modales fermées, confirmations de `useConfirmRemove`, depuis n'importe quel écran (modale comprise). `openModule` accepte tout nom (venu des données aussi) et renvoie `false`, sans naviguer, si le module ne peut pas être ouvert : l'appelant fait alors autre chose (`useOpenApp` de `myapps` ouvre l'adresse de l'app). Pour empiler des écrans du module après son accueil : `useModuleTarget()` dans un écran, `createModuleTarget(context)` hors React (`sessionEffect` reçoit `modules` et `tabModules`).
- Ouvrir une URL : `openUrl(url, options)` (`~/framework/util/linking`), de partout (écran, service, gestionnaire de notification, `sessionEffect`). Dans l'ordre : une URL relative est résolue sur la plateforme du compte connecté ; une URL de cette plateforme est d'abord proposée au **gestionnaire d'URL** de la session, qui l'ouvre dans l'app sans confirmation si un `intents.url` la prend (redirection vers le module, comme une push : si l'utilisateur reste sur un écran qui demande confirmation, `openUrl` signale une annulation, `onCancel`, et non un succès) ; sinon confirmation, jeton de connexion (`queryparam_token`) pour la plateforme, puis navigateur. Une URL externe n'est jamais proposée au gestionnaire. Le gestionnaire est posé par `useUrlOpening` (`hooks/open-module.ts`), appelé par le layout des onglets : il n'existe que pendant une session, et hors session (écrans de connexion…) les URL vont au navigateur. C'est **une exception assumée** : un gestionnaire global et modifiable (`setUrlHandler`), au lieu de lire les modules depuis l'endroit qui en a besoin, pour qu'`openUrl` ne dépende d'aucun composant React et qu'aucun de ses appelants n'ait à changer. `linking` ne connaît ni les modules ni la navigation. N'en pas ajouter d'autre de ce genre sans en discuter.
- Items du header : `...headerRightActions(item, …)` (ou `headerLeftActions`) dans les `options`, avec des items construits par `headerAction()`, `headerMenu()` (entrées `menuAction()` / `menuSubmenu()`), `headerSpacing()`, `headerCustom()`. Ce sont les items de react-navigation (`unstable_headerRightItems`), réduits aux champs que les deux plateformes respectent (ceux d'iOS seul dans `ios`), avec un `testID` **obligatoire** sur chaque action. Ordre : chaque côté part du bord de l'écran (`headerRightActions` liste ses items **de droite à gauche**). Icône : une icône de l'app (SVG, rendue en React) ou une paire `{ ios: SF Symbol ou image, android: SVG }` (item natif sur iOS). Android : rendu en React (`headerLeft` / `headerRight`), menus par `@react-native-menu/menu`. Une action qui lit des hooks : `headerCustom(props => <Composant {...props} />)` avec un `HeaderActionButton`. Détail : `src/app/navigation-new/header/index.tsx`. Remplace `headerAction` de l'ancien `~/app/navigation/util`.
- Remplacer la barre d'onglets (actions d'un mode sélection…) : `const tabBarReplacement = useTabBarReplacement(condition, contenu)`, puis `{tabBarReplacement}` en bas de la mise en page de l'écran, dans le flux. Tant que la condition est vraie et que l'écran a le focus, la barre d'onglets est masquée par l'option de l'onglet (`tabBarStyle` en `display: 'none'`, que prennent aussi les onglets natifs de `createNativeBottomTabNavigator`) ; elle revient quand la condition est fausse ou que l'écran perd le focus. Le hook rend le contenu dans `TabBarReplacement`, ou `null` : l'apparence de la barre d'onglets (son style `getTabBarStyle`, fond et bordure fine du thème historique ; son fond `TabBarBackground`, avec la ligne des autres thèmes), sa hauteur, donnée par les onglets (`useBottomTabBarHeight`, zone sûre comprise ; jamais de hauteur fixe ; la barre masquée se mesure à 0, la hauteur de la barre affichée est gardée), le contenu sous la ligne. `useBottomTabBarHeight` lève une erreur hors des onglets : à revoir au passage aux onglets natifs. La barre n'est pas dessinée par la barre d'onglets : les onglets natifs ne le permettent pas. Seulement pour un écran d'un onglet.
- Le registre des écrans de tous les modules est dans `src/app/module-toolkit/`.

### 3.3 Cohabitation

Les deux systèmes existent en même temps : l'ancien `index.tsx` importe `useScreenTelemetry` de `~/app/navigation-new`. La majorité des imports récents ciblent `navigation-new` (36 fichiers contre 6 pour `app/navigation`). Ne vise pas à migrer un module sans demande explicite.

## 4. Notifications (ancien système uniquement)

Un module enregistre ses comportements d'ouverture de notification / push dans `notif-handler.ts` :

```ts
export default () =>
  registerNotifHandlers([
    { type: 'BLOG', 'event-type': ['PUBLISH-POST', …], notifHandlerAction: handleBlogPostNotificationAction },
  ]);
```

- La fonction exportée est appelée **en bas de l'`index.ts`** du module (`setUpNotifHandler()`).
- `notifHandlerAction` est un **thunk Redux**. Il retourne `{ managed: 0 }` si la notification n'est pas redirigée, ou `{ managed: 1, trackInfo }` si elle l'est. Toujours entourer de `try/catch` et vérifier chaque information avant de rediriger.
- Chaîne de redirection : handlers du module → sinon web (`notification.resourceUri`) → sinon fil de nouveautés enrichi.
- Exemple de référence : `src/framework/modules/blog/notif-handler.ts`.

## 5. Redux (ancien système)

Les reducers s'enregistrent dans une map globale : `Reducers.register(moduleConfig.reducerName, reducer)`, en bas du `reducer` du module. Dans le nouveau système, le reducer est passé via `redux` dans la config du module.

## 6. Fonctionnalités de l'ancien système absentes du nouveau

À date, ce qui existe dans l'ancien système et n'a **pas encore d'équivalent** dans le nouveau. Constaté dans `src/app/module-toolkit/` : à confirmer avec l'équipe avant de t'y fier.

- **Notifications / push** : pas de `notif-handler.ts` ni de `registerNotifHandlers` dans `src/app/module-toolkit/`, et `src/modules/notifications/` ne contient qu'un `index.ts`. Un module migré déclare l'ouverture de ses notifications dans `intents.notification` : lu pour les notifications push, pas encore depuis le fil (timeline / home) : **demande avant d'improviser** pour ce cas.
- **Champs d'affichage `display*`** (`displayI18n`, `displayColor`, `displayOrder`, `displayBadges`, …) : absents de `ModuleConfig`. `entries.home.tab` ne porte que les icônes, le `testId` et la clé du libellé ; l'ordre des onglets est celui de `src/app/config/tabs.ts`.
- **Droits par fonction sur les apps ENT** : `hasRight` reçoit désormais la session (`AuthActiveAccount`), plus `matchingApps` / `matchingWidgets`. `matchEntcoreApp` est une string.

À l'inverse, le nouveau système ajoute : les hooks de session (`sessionSetup`, `sessionEffect`, `sessionTeardown`), les liens d'un module dans l'accueil de `user` (`entries.userMenu`), la déclaration des `storages` avec migrations, et la télémétrie des écrans.

## 7. Autres documents

| Document | Sujet |
| --- | --- |
| `CLAUDE.md` (racine) | Règles de collaboration, overrides, vérification |
| [CONVENTIONS.md](CONVENTIONS.md) | Git, commits, nommage, React / TypeScript, commentaires, i18n |
| [OVERRIDES.md](OVERRIDES.md) | Marque blanche |
| [TICKET-WORKFLOW.md](TICKET-WORKFLOW.md) | Déroulé d'un ticket |
| `.claude/rules/` | Création d'écrans et de composants, design system, dépendances, natif |
| [skills/migrate-module/](../skills/migrate-module/INTENT.md) | Migration vers le nouveau système : intention, patron de bascule, conventions, suivi (`journal/`) |

Pas de documentation dédiée pour le build, la revue de code, le réseau, les notifications, le stockage ni les tests (les anciens fichiers vides de `docs/` ont été retirés le 2026-11-19). Si tu as besoin d'une info sur ces sujets, demande plutôt que d'inventer.

## À compléter

- i18n dans le nouveau système.
- Exemple concret d'un module avec onglet (`tab`).
- Liste des modules déjà migrés sur place dans `framework/modules/`.
- Rôle exact de `src/infra`, `src/ui`, `src/util`, `src/modules` hors `auth`/`media`.
- Services / transport, rights, couche réseau (voir §1 de `CLAUDE.md`).
- ~~Statut de migration module par module~~ : voir [STATUS.md](../skills/migrate-module/journal/STATUS.md) (et le protocole de suivi dans [README.md](../skills/migrate-module/journal/README.md)).
