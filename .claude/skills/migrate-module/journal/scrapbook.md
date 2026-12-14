# Bascule : `scrapbook`

> Statut : basculé (pas testé dans l'app) — mis à jour le 2026-12-08
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.

## 1. Ce que fait le module

Le « Cahier Multimédia » : l'utilisateur parcourt ses dossiers et ses cahiers (template d'`explorer`), puis ouvre un cahier en plein écran, dans une WebView de la page web du cahier (`WebResourceViewer`, avec bouton de rotation et de fermeture). Lecture seule : rien n'est créé ni modifié depuis l'app.

On y entre par « Mes applis » (pas d'onglet : `displayAs` par défaut), et par les notifications `SCRAPBOOK` (`SHARE`, `MODIFIED`). L'ancien intent (ouvrir un cahier depuis un contenu riche) est à redéclarer en `intents.resource` (`ToDo(scrapbook-migration)` de l'ancien `index.ts`).

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) le 2026-12-08.

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 16 | 383 | 1 | 1 (`fullScreenModal`) | 0 | oui |

- **Modules anciens importés** :
  - `timeline` (`module-config`) et `~/framework/navigation/tabModules` dans `notif-handler.ts`, pour l'onglet de `timeline` : partent avec la conversion en `intents.notification` (geste 19).
  - Aucun autre. `explorer` (template, store, contexte) est basculé ; `~/framework/modules/media` (`toURISource`) est une façade de `media`.
- **Importeurs** : aucun module. Seul l'ancien registre par marque `src/app/override/modules.ts` (fichier overridé, `require`) pointe sur `index.ts` : il reste tel quel, comme pour `blog`, `wiki`, `homework`. **Pas de façade.**
- **Dépendance transverse** : `WebResourceViewer` (`src/framework/components/pages/web-resource-viewer`), composant du framework utilisé aussi par `collaborativewall` (ancien). Il reçoit `navigation` en prop (pour `goBack`), lit la session par l'ancienne façade d'`auth` (`selectors.session`, `refreshQueryParamTokenAction`) et exporte un `computeNavBar` de l'ancienne navigation (`navBarOptions`), que la bascule n'utilise plus. Le composant lui-même n'est pas touché. À vérifier par `tsc` : le type de `navigation` de `useNavigation()` passé à sa prop `navigation` (`NativeStackScreenProps<ParamListBase>['navigation']`).

## 3. Comportements à conserver

Pas de flow Maestro pour `scrapbook` (aucun `testID` propre au module ; la WebView n'est pas pilotable par Maestro). Recette manuelle, profil avec au moins un cahier et un dossier (enseignant).

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | « Mes applis » → « Cahier Multimédia » ouvre l'explorateur ; titre « Cahier Multimédia » (`scrapbook-appname`) | manuelle | non jouable (module non chargé) | |
| 2 | Ouvrir un dossier : il s'ouvre dans un nouvel écran, titre = nom du dossier ; retour au dossier parent | manuelle | non jouable | |
| 3 | Sans cahier : écran vide « hamac » (`scrapbook-emptyscreen-title`, `-text`) | manuelle | non jouable | |
| 4 | Toucher un cahier : il s'ouvre en plein écran (modale sans en-tête), page web du cahier avec `fullscreen=true` et le jeton `queryparam_token` ; bouton fermer en haut à gauche | manuelle | non jouable | |
| 5 | Bouton rotation : passe en paysage et masque « fermer » ; retour en portrait en fermant | manuelle | non jouable | |
| 6 | Cahier supprimé ou inaccessible : écran vide (`fetchResource` → `/scrapbook/get/:id` en erreur), bouton fermer | manuelle | non jouable | |
| 7 | Lien externe dans le cahier : ouvert dans le navigateur, pas dans la WebView | manuelle | non jouable | |

Notifications : converties en `intents.notification`, que rien ne lit encore ([later.md](later.md)) ; pas jouables sur la branche.

`testID` : aucun dans le module ; ceux du template d'`explorer` ne changent pas.

## 4. Dans la bascule

- **Routes** (geste 5) :

  | Ancienne | Nouvelle | Type | Télémétrie |
  | --- | --- | --- | --- |
  | `scrapbook` | `scrapbook` (décision 1) | écran (`screens`) | inchangée |
  | `scrapbook/details` | `scrapbook/details` | modale (`modals`, `defineModal`, `presentation: 'fullScreenModal'`, `headerShown: false`) | inchangée |

- **`module-config.ts`** supprimé (geste 1) ; `index.ts` en `EntModule` (geste 2) : `name: 'scrapbook'`, `scope: ['scrapbook']`, `entTrackingName: 'Scrapbook'`, `matchEntcoreApp: 'Cahier Multimédia'`, `entries.myApps: { route }` (geste 3 ; `displayOrder`, `storageName` disparaissent), `intents`, pas de `redux` (voir `store.ts`).
- **`navigation/`** supprimé (geste 4), avec `setModalModeForRoutes` (`hideTabBarAndroid`, geste 9) : la modale est hors des onglets.
- **Accueil** (`screens/home/` → un fichier `screens/explorer.tsx`, décision 4 ; gestes 6 et 18) : `sessionScreen` → `withSession<StaticScreenProps<ResourceExplorerTemplate.NavParams | undefined>>` + `displayName` ; `createResourceExplorerNavBar` → `explorerScreenHeader(explorerContext, 'scrapbook-appname')` dans les options de `defineScreen` ; `useNavigation()` ; le template ne reçoit plus `navigation`, `route`, `moduleConfig`, `selectors` (API actuelle d'`explorer`, comme `wiki`). `useHeaderHeight` et le param `headerHeight` supprimés (décision 2). Modèle : `src/framework/modules/wiki/screens/explorer.tsx`.
- **Cahier** (`screens/details/screen.tsx`, gestes 6, 14 et 18) : `assertSession()` (`~/framework/modules/auth/redux/reducer`) → `withSession` ; param `scrapbookId` au lieu de `resourceUri` (décision 4) : l'écran construit l'URI par `scrapbookUriParser.stringify` ; `WebResourceViewer` sans `navigation` ; `computeWebResourceViewerNavbar` remplacé par `webResourceViewerOptions` dans `defineModal` ; `toURISource` de `~/modules/media/util`.
- **`types.ts`, `styles.ts`, `index.ts`** de `screens/home/` supprimés avec le dossier ; `screens/details/types.ts` supprimé (params écrits dans `screen.tsx`, seul lecteur) et `screens/details/styles.ts` supprimé (jamais importé) ; `AuthLoggedAccount` et `ScrapbookDetailsScreenDataProps` (`session?`) partent (la session vient de `withSession`).
- **Code mort** (décision 4) : `scrapbookService.list`, `scrapbookItemAdapter`, `BackendScrapbookItem` et `model/` (`ScrapbookItem`) supprimés (`grep` : lus seulement par `list`) ; `scrapbookUriParser` (`parse`, `stringify`) ajouté au service, sur le modèle de `collaborativewallUriParser`.
- **`notif-handler.ts`** → `intents.ts` (geste 19) : `SCRAPBOOK` / `['SHARE', 'MODIFIED']` → `navigation.navigate('scrapbook/details', { scrapbookId })`, l'id lu dans `notification.resource.uri` par `scrapbookUriParser.parse` (`false` s'il n'y est pas), `getAsResourceUriNotification` comme `wiki` et `homework`. La forme de l'URI de la notification (`/scrapbook#/view-scrapbook/<id>`) est celle que l'ancien écran supposait : à vérifier sur une vraie notification.
- **`intents.resource`** (ancien `ToDo`) : `resourceType: 'scrapbook'` → `navigation.push('scrapbook/details', { scrapbookId: resource.resourceId })`, `true`.
- **`store.ts`** supprimé (geste 21) : il ne contient que le store d'`explorer` par module (`createExplorerReducer`, `createExplorerActions`, `createExplorerSelectors`), retirés par la bascule d'`explorer` (store unique rangé par app). Après la bascule, importé nulle part (`grep -rn "scrapbook/store" src`) ; ses 3 erreurs `tsc` (TS2614 ×2, TS2724) partent.
- **Registre** (geste 17) : `import('~/framework/modules/scrapbook')` dans `src/app/config/modules.ts`.
- **Façade d'`explorer`** (décision 3) : `createResourceExplorerNavBar` n'a plus d'importeur après la bascule ; `templates/resource-explorer/deprecated.ts` et sa réexportation dans `screen.tsx` partent, ce qui passe `explorer` en `basculé` ([explorer.md](explorer.md) décision 10).

- **`WebResourceViewer`** (`src/framework/components/pages/web-resource-viewer`, décision 5), template du framework, reste à son chemin :
  - `navigation` en prop → `useNavigation()` dans le composant (CONVENTIONS « Trois types de composants ») ;
  - session : `useSelector(selectors.session)` de l'ancienne façade d'`auth` → `useSession()` (`~/modules/auth/store/accounts`) ;
  - jeton : `dispatch(refreshQueryParamTokenAction(session))` → `refreshQueryParamToken(session)` (`~/modules/auth/flows/refresh-query-param-token`, comme `~/framework/util/linking`) ; `react-redux` et `redux` retirés ;
  - `useFocusEffect` de `~/app/navigation-new` ;
  - `computeNavBar` (`navBarOptions`) et `computeWebResourceViewerNavbar` → `webResourceViewerOptions` (`headerShown: false`, `presentation: 'fullScreenModal'`) pour `defineModal` ;
  - `types.ts` : `WebResourceViewerProps` seul (`OwnProps`, `PrivateProps` et `NativeStackScreenProps` partent) ;
  - `PageView` (`@deprecated`) → `View` avec `styles.page`, qui gagne `flex: 1` (décision 7, règle de [framework.md](../framework.md)).

Fichiers touchés hors du dossier (décision 5, au-delà de la limite de trois, voulu par le développeur) : `src/app/config/modules.ts` (ne compte pas), 2 fichiers d'`explorer`, 3 de `web-resource-viewer` (`component.tsx`, `index.ts`, `types.ts`). Fichier overridé touché : aucun.

## 5. Hors de la bascule

### Backlog

| # | Point | Sujet |
| --- | --- | --- |
| 1 | `scrapbookService` sur `sessionFetch` en chemins en dur : `getModuleTransport('scrapbook')`, `namespace API` dans `service/types.ts` ; `get` renvoie `any` et sert seulement à vérifier que le cahier existe | `structure` |

### Noté, non traité

- Rien pour l'instant.

## 6. Décisions

1. **Route d'accueil `scrapbook`, sans suffixe** (2026-12-08, développeur) : la télémétrie ne change pas, comme l'accueil de `homework`. Options écartées : `scrapbook/explorer`, `scrapbook/home`.
2. **Param `headerHeight` de `scrapbook/details` supprimé dès la bascule** (2026-12-08, développeur), avec le `useHeaderHeight` de l'accueil : jamais lu, et ni la notification ni l'intent ne peuvent le donner. Option écartée : le rendre facultatif et le garder au backlog.
3. **Façade `createResourceExplorerNavBar` supprimée dans la bascule** (2026-12-08, développeur) : plus d'importeur ; `explorer` passe en `basculé`. Option écartée : un commit à part.
4. **Points 1, 3, 4, 5 et 6 du backlog traités dans la bascule** (2026-12-08, développeur) : code mort du service et `model/`, param `scrapbookId` au lieu de l'URI, styles orphelins, accueil en un fichier et `types.ts` réduits, `toURISource` de `~/modules/media/util`. Seul le passage du service à `getModuleTransport` reste au backlog.
5. **`WebResourceViewer` basculé avec `scrapbook`** (2026-12-08, développeur) : template du framework, passé aux API nouvelles (navigation par hook, session et jeton du nouveau `auth`, options de `defineModal`) dans la même bascule.
6. **`collaborativewall` cassé jusqu'à sa bascule** (2026-12-08, développeur) : il n'est pas touché ; ses erreurs `tsc` nouvelles (prop `navigation`, `computeWebResourceViewerNavbar`) sont listées en §7 (précédent : [explorer.md](explorer.md) décision 7). Option écartée : une façade `@deprecated` dans `WebResourceViewer`. **Révisé le 2026-12-14** : `collaborativewall` ne sera pas basculé (hors migration, code mort intentionnel en attendant que le client web soit compatible, [INTENT.md](../INTENT.md) §4) ; ses 2 erreurs restent.
7. **`PageView` retiré de `WebResourceViewer`** (2026-12-08, développeur, après la bascule) : remplacé par un `View` (fond `theme.ui.background.page` et `flex: 1` dans `styles.page`), selon la règle de [framework.md](../framework.md) (fragment, ou `View` s'il faut un style). Le `ScreenView` de `PageView` part aussi : le layout de la nouvelle navigation donne l'`ErrorBoundary`.

### Questions ouvertes

Aucune. Fiche validée par le développeur le 2026-12-08.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` total (dépôt) | 659 | 655 |
| `tsc` dans le dossier du module (par fichier et par code) | `store.ts` TS2614 ×2, TS2724 ; `screens/home/screen.tsx` TS2322, TS2694 ×2 | aucune (fichiers supprimés ou réécrits) |
| `tsc` ailleurs | — | `collaborativewall/screens/viewer/screen.tsx` : TS2614 (`computeWebResourceViewerNavbar`), TS2322 (prop `navigation`), attendues (décision 6) ; aucune autre erreur nouvelle, aucune disparue |
| ESLint sur le dossier | 6 erreurs (`import/order`) | 0 (et 0 sur `web-resource-viewer`, `explorer/templates/resource-explorer`, `src/app/config/modules.ts`) |
| `lint-all` | 1 878 | 1 872 |
| Jest | 601 / 601 (suite `media/source.test.ts` en échec, déjà) | 601 / 601 (même suite en échec) |
| Compteurs de [SUIVI.md](SUIVI.md) | `à faire`, navigation ancienne 3 ; `explorer` en `bascule incomplète` | `basculé, sans test`, navigation ancienne 0, 2 écrans nouveaux ; `explorer` `basculé, sans test` ; `--check` passe |
| `testID`, clés de stockage | — | inchangés (`git diff`, aucune ligne) |
| Bundle de dev iOS | — | construit |
| Flows Maestro ou recette manuelle | recette §3 | à jouer |
| Parcours joué dans l'app (iOS, Android) | non jouable (module non chargé) | **pas testé dans l'app** |

Ce qui ne peut pas encore être joué dans l'app : les notifications (lecture des `intents.notification`, avec `timeline`) ; l'ouverture d'un cahier depuis un contenu riche (`intents.resource`) suppose un lien vers un cahier dans un module basculé.

## 8. Mesure

Une session (2026-12-08) : relevé et fiche, puis élargissement à la demande du développeur (backlog 1, 3 à 6 et `WebResourceViewer`), bascule et vérification. Questions : 7 (route d'accueil, `headerHeight`, façade d'`explorer`, `collaborativewall`, deux accords sur la fiche). À retenir pour les skills : un module qui consomme `explorer` n'a plus de store à lui (le `store.ts` par module est mort, geste 21) ; un composant du framework qui ne marche plus dans la nouvelle navigation peut se basculer avec son premier consommateur, à la demande du développeur.

## 9. Assainissement

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
| | à faire | | | |
