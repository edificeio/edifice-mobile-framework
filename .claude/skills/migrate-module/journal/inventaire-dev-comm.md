# Inventaire dev/comm depuis 773ac58c0

- **Base** : `773ac58c0` (release 1.17.10-rc.1). **Tête** : `f7081d9be` (dev/comm).
- **Volume** : 250 commits, 544 fichiers (297 A, 215 M, 15 D, 17 R), +10 958 / −3 531 lignes.
- **Historique** : dev/comm a été rebasé sur la base. L'historique est linéaire, les dates d'auteur sont dans le désordre, et les commits intitulés « Merge… » / « Squashed commit… » n'ont qu'un parent.
- **Source de vérité** : `git diff -M 773ac58c0 HEAD`. Plusieurs fonctionnalités annoncées par les messages de commit n'ont **aucun delta net** (§8) : il n'y a rien à reporter pour elles.
- **Liste brute des fichiers** : en annexe, au format `git diff --name-status -M`.

Les sections 1 et 2 regroupent tout ce qui touche aux notifications, à réécrire à la main. Les sections suivantes couvrent le reste de la branche.

## Suivi de dev/comm : commits traités

dev/comm a été rebasée depuis l'inventaire : les SHA ont changé. Pour reconnaître un commit déjà inventorié, comparer son `git patch-id --stable`, pas son SHA. La table liste les commits de dev/comm traités après l'inventaire, du plus ancien au plus récent. **Point de synchronisation actuel : `98236fb1f`** ; prochaine mise à jour = `git log 98236fb1f..origin/dev/comm`.

| Date | SHA (dev/comm rebasée) | Commit | Statut sur `feat/navigation` |
|---|---|---|---|
| 2026-12-02 | `82f0481ac` | feat(user): IMPULS-6242, manage the notifications the user sent (#355) | Même patch que `f7081d9be` (patch-id `cd8e8b26`), déjà dans cet inventaire (§1.6, §2.4–2.5) : **rien à faire à l'étape 1**, à faire avec le module notifications (étape 2) |
| 2026-12-02 | `67893049c` | fix(ui): IMPULS-6242, IMPULS-6663, IMPULS-6664, IMPULS-6665, prevent button stretching and improve home notifications and filters (#377) | **Fait** pour le framework et `myapps`. **Reporté** pour la home (étapes 2 et 3), voir ci-dessous |
| 2026-12-02 | `e010a1cb6` (remplace `b1b71c086`, corrigé par push-force) | chore: override navigation line files | **Fait** (ligne de navigation, [theme.md](theme.md) §9) ; la partie `home/top-tab-bar` est reportée à l'étape 3 |
| 2026-12-02 | `b557ea068` | fix(ui): IMPULS-6215, IMPULS-6342, IMPULS-6346, align header, chevrons and stepper colours with the theme (#378) | **Fait** (couleur des boutons du navBar, couleurs du sélecteur de jours) ; `WeekPicker` du widget screen-time **reporté** à l'étape 3 ; ancienne navigation non modifiée (D17), voir ci-dessous |
| 2026-12-03 | `19ad93683` (et le merge `6f857d53a` de `dev/1.17.10`) | fix(notifications): PEDAGO-4565, comparing notification app names case-insensitively | **Fait** sur le code existant : `timeline/reducer/notif-definitions` (`getAuthorizedNotificationFilterList`) et l'ancien `user/screens/PushNotifsTopicsListScreen` ; à garder à l'étape 2 (voir ci-dessous) |
| 2026-12-03 | `a904736ce` | fix(media): PEDAGO-4568, keep image loaded when its source is rebuilt with the same content | **Fait** dans `src/modules/media/components/image/image.tsx` |
| 2026-12-03 | `be82f69ee`, `170642722` | release: 1.17.10-rc.2(1171004), release: 1.18.0(1180000) | **Non repris** : numéros de version et de build (natif, `cli/*.json`, `package.json`), propres aux releases de dev/comm |
| 2026-12-03 | `faf0974d8` | fix(theme): IMPULS-6408, keep the former colours for app colours (#379) | **Fait** (palette `apps`) ; les couleurs des messages flash de la home **reportées** à l'étape 3, voir ci-dessous |
| 2026-12-03 | `5178477db` | fix(ui): IMPULS-6153, IMPULS-6641, align cantine button and community tiles (#380) | **Fait** pour les tuiles de la home des communautés (couleur `accent`) ; bouton « voir plus » du widget cantine **reporté** à l'étape 3, voir ci-dessous |
| 2026-12-03 | `98236fb1f` | release: 1.18.0-comm.1(1180001) | **Non repris** : numéros de version et de build (natif, `cli/*.json`) |
| 2026-12-09 | `6ef4214de` (hors ordre : traité avec la bascule de `mails`, le point de synchronisation ne bouge pas) | fix(mails): IMPULS-6704, open the options menu instead of a new mail on Android (#397) | **Sans objet** : corrige l'ancien en-tête de la liste des mails, remplacé à la bascule (2026-12-16) par `headerLeftActions` / `headerRightActions` / `headerMenu` ; la partie `navbar-action` (ancienne navigation) n'est pas portée (D17 de [theme.md](theme.md)). À jouer sur Android : le menu « … » de la liste ne doit pas ouvrir un nouveau message ([mails.md](mails.md), recette 1) |

Détail des commits du 2026-12-03 :
- `19ad93683` : comparaison insensible à la casse des noms d'app (`app-name` des notifications vs noms des apps). Le nouveau module `notifications` trouve l'app d'une notification par `useEntApp` (`src/modules/myapps/hooks/apps.ts`), qui compare encore les noms exactement : **à traiter à l'étape 2**, pas changé ici (comportement partagé de `myapps`).
- `a904736ce` : `areImageSourcesEqual` (référence, sinon `JSON.stringify`) au lieu de `!==` pour remettre l'image en chargement.
- `faf0974d8` :
  - **Nouveau token** `palette.apps` (`src/app/theme/types.ts`) : les couleurs des applis. `ThemeColorName` en est une clé ; `isThemeColorName`, `getThemeColorShades` (`current.ts`) et `getRegularColor` (`myapps/components/my-apps-card/util.ts`) le lisent, donc toutes les couleurs d'applis (myapps, media, notifications, communities) le suivent. Les jours des devoirs (`color.homework.days`) aussi.
  - **Écart avec dev/comm** : dev/comm prend `complementary` si le thème ne déclare pas `apps` (`??=`). Ici, comme pour `accent`, ce qui n'est pas déclaré est complété couleur par couleur et nuance par nuance depuis `complementary` (`default.ts`) : identique quand le thème déclare tout ou rien, sans trou sinon. Écart validé par le dev le 2026-12-03.
  - **Reporté** à l'étape 3 : `home/components/flash-message/constants.ts` (teintes des messages flash lues dans `palette.status`). Sur cette branche, `timeline-flash-message` est un autre composant (couleur par nom, `complementary`).
  - Non repris : les fichiers de l'ancien `framework/modules/myapps` (supprimé ici) et l'import inutilisé retiré de `framework/modules/media/hooks.tsx`.
- `5178477db` :
  - **Fait** (IMPULS-6641) : `communities/components/home-screen-tiles` : titre des tuiles disponibles (`styles.ts`, `tileCaptionTextAvailable`) et texte des pastilles des tuiles cours et discussions en `palette.accent.regular` au lieu de `primary.regular`.
  - **Reporté** à l'étape 3 (IMPULS-6153) : `widgets/cantine/components/home-widget` n'existe pas sur cette branche. Le bouton « voir plus » y passe au `SecondaryButton` de `~/framework/components/button` (prop `onPress`), avec `paddingLeft: spacing.big - border.thin` et `paddingRight: spacing.small - border.thin` sur `seeMore`.

Détail de `67893049c` :
- **Fait** :
  - `framework/components/buttons/default/styles.ts` : `alignSelf: 'center'` sur `commonView`, pour que le bouton ne s'étire plus sur toute la largeur (IMPULS-6663) ;
  - `src/modules/myapps/components/my-apps-filters/styles.ts` : le fond et la bordure passent de `container` (contenu) à `list`, pour que le fond reste en place quand les filtres défilent (IMPULS-6665).
- **Reporté**, à reprendre avec la home et les notifications :
  - `home/components/notification/card` (`component.tsx`, `styles.ts`) et `notification/constants.ts` : cadrage de l'icône de la puce d'app selon la maquette (IMPULS-6664) ;
  - `home/components/notification/list/component.tsx` et `home/screens/notifications/screen.tsx` : contenu visible pendant le pull-to-refresh, et nom de l'app lu depuis `AppInfo` dans l'alerte de signalement (IMPULS-6242).

Détail de `e010a1cb6` :
- La ligne n'est plus un token du thème : `ui.navigation.line` est supprimé.
- Elle est dessinée pour **tous les thèmes 2D** (`!theme.is1D`), avec l'image `ui-navigation-line`, à l'adresse `assets/images/navigation/navigation-line.svg`. Ce fichier est surchargé par les configs ent77, lyceeconnecte et openent (branche `feat/navigation` de la config, commit `2d23f21`).
- La pastille de l'onglet actif suit la même règle : 2D et `tabBar.highlight` déclaré.
- Les 4 SVG `assets/icons/uiIcons/navigation-line*.svg` sont supprimés.
- L'image par défaut (dégradé jaune-rose de neo) est **déplacée** de `assets/icons/uiIcons/navigation-line.svg` vers `assets/images/navigation/navigation-line.svg`. La première version du commit (`b1b71c086`) l'avait oubliée, ce qui empêchait neo, one et poc de bundler ; c'est corrigé dans `e010a1cb6`. Sur `feat/navigation`, le fichier est présent, identique, et n'est pas ignoré : il est **à ajouter au commit**.

Détail de `b557ea068` :
- **Fait** :
  - `src/app/theme/types.ts` : tokens optionnels `ui.navigation.navBar.actionTint` (boutons du navBar : retour, fermeture, actions) et `ui.dayPicker.{arrowTint, pastBorder, pastText, futureBorder, futureText}` ;
  - `src/app/theme/colors.ts` : **nouvel export du framework** `navBarActionColor` = `navBar.actionTint ?? navBar.tint`, comme dev/comm (exporté par `~/app/theme`) ;
  - `navigation-new` (à la place de `app/navigation/{layout,leaf-stack,util}.tsx`, D17) : dans `theme.ts`, `colors.primary` = `navBarActionColor` (boutons sur iOS) et `colors.text` reste `navBar.tint` (titre). Dans `screen/options.tsx`, sur Android uniquement, `headerTintColor: navBarActionColor` et le titre React ne reçoit plus que `children`, donc garde `colors.text` ;
  - `pickers/day` : chevrons en `dayPicker.arrowTint` (sinon `grey.black`), bordure et texte des jours passés ou futurs selon le thème (IMPULS-6342, IMPULS-6346) ;
  - `mails` (attachments `modal-import`, `details`) : `headerTintColor` et bouton retour en `navBarActionColor`.
- **Non repris** : `framework/components/navigation/navbar-action/*` (ancienne navigation, D17 ; il garde `text.inverse` sur cette branche) et `app/navigation/*`.
- **Reporté** à l'étape 3 (widgets) : `widgets/screen-time/components/WeekPicker` : chevrons par défaut en `dayPicker.arrowTint ?? grey.black` au lieu de l'accent.

---

## 1. Notifications : données, contrats, routage, push

### 1.1 L'état des notifications passe de `timeline` à `home` (refactor)
- Le reducer, les actions, le service, le storage et les rights quittent `modules/timeline/` pour `modules/home/` (fichiers en R).
- Le state Redux se trouve désormais sous la clé `home`, avec des actions préfixées `HOME_`. Sa forme est `TimelineState = { flashMessages, notifDefinitions, notifications, notifSettings, notificationsApiVersion }`.
- Le module `home` a pour config `name: 'home'`, `storageName: 'timeline'`, `matchEntcoreApp: 'Timeline'`, `entcoreScope: ['timeline','userbook']`, `trackingName: 'Timeline'`.
  - Le namespace de stockage **`timeline` est conservé exprès**, pour retrouver les préférences déjà enregistrées sur les appareils.
- Le module `timeline` (1D) n'a plus de state ni d'écran de filtres. Il ne garde que son écran, qui lit l'état via `home/module-config`.
- Visibilité selon le thème :
  - `home.hasRight = theme.level === '2D'` ;
  - `timeline.hasRight = theme.level === '1D'`.
- `EntModule.getAvailableForAccount` filtre désormais sur `module.hasRight?.(session) ?? true`.
- Le paramètre `session`, jamais lu, est retiré de toutes les méthodes des services timeline.
- Endpoints inchangés :
  - `GET /timeline/registeredNotifications`
  - `GET /timeline/types`
  - `GET /timeline/flashmsg/listuser`
  - `PUT /timeline/flashmsg/{id}/markasread`
  - `GET`/`PUT /userbook/preference/timeline`
- Préférences de stockage :
  - `notif-filters` : la migration des anciennes clés `timelinev2.notifFilterSettings`, `timelinev2.notifFilterSettings.<userId>` et `timeline.notifFilterSettings.<userId>` est conservée ;
  - `sent-notifications-filters` : nouvelle (voir 1.6).
- Le sélecteur `registeredNotificationTypesData` renvoie un tableau vide constant, pour garder une référence stable.
- Correctif `util/redux/asyncPaged.ts` : le reducer renvoie un nouvel objet quand `data` change. Avant, il mutait l'objet en place, et les sélecteurs ne voyaient pas la suppression. Ce correctif devient inutile avec un store immuable.

### 1.2 Trois contrats sur `GET /timeline/lastNotifications` (IMPULS-6319)
| Usage | Requête | En-tête |
|---|---|---|
| Timeline 1D (défaut) | `?page={n}&type=…` | `Accept: application/json;version=3.0` |
| Home 2D : **exclut les notifications émises par l'utilisateur**, côté serveur, avant pagination | idem | `version=4.0` |
| Notifications émises (1.6) | `?_={Date.now()}&mine=1&page={n}&type=…` | aucun |

- **Réponse** : `{ status: 'ok', results: IEntcoreTimelineNotification[] }`. Une erreur est levée si `status !== 'ok'`. Chaque résultat passe par `notificationAdapter`. Pages de 25.
- **Mémoriser la version utilisée par la liste.**
  - `startLoadNotificationsAction(apiVersion?)` enregistre `notificationsApiVersion` (reducer de session, remis à zéro à la déconnexion).
  - `loadNotificationsPageAction` et les rechargements sans argument (push, création ou édition de billet) réutilisent la version enregistrée, pour qu'une liste ne mélange jamais deux contrats.
- **Séquence de `startLoadNotificationsAction`** :
  1. charger les définitions et réglages de filtres si besoin ;
  2. calculer les filtres = types cochés ∩ types autorisés ;
  3. charger la page 0 ;
  4. appeler `flashMessagesService.list()` ;
  5. remplacer les deux listes.
- Le masquage côté client du bouton supprimer sur ses propres notifications (`isMyNotification`) a été ajouté puis retiré : c'est le contrat v4.0 qui le remplace. Il n'est pas à porter.

### 1.3 Supprimer une notification « pour moi » (IMPULS-6213)
- **Endpoint** : `PUT /timeline/{id}` (`deleteForSelf`), réponse ignorée. Seul le lecteur perd la notification.
- **Suppression optimiste** :
  - le champ `ITimelineNotification.deleted?: boolean` est ajouté, et la liste filtre `!deleted` ;
  - actions `HOME_NOTIFICATION_DELETE_{REQUEST,RECEIPT,ERROR}`, branchées sur le reducer paginé : request pose `deleted=true`, receipt retire l'élément, error remet `false` ;
  - le thunk `deleteNotificationAction(id)` relance l'exception en cas d'échec.

### 1.4 Signaler une notification (IMPULS-6212)
- **Endpoint** : `PUT /timeline/{id}/report`. Il existait déjà et est aussi utilisé par l'écran 1D.
- **Droit** : `org.entcore.timeline.controllers.TimelineController|reportNotification`, lu via `getTimelineWorkflowInformation(session).notification.report`.

### 1.5 Nouvel écran des filtres de notifications (IMPULS-6215)
- **Navigation** : modale globale plein écran `ModalsRouteNames.NotificationFilters = 'notification-filters'`, sans paramètres. Elle est ouverte par la 1D et par la 2D. L'ancienne route `timeline/filters` et `timeline-filters-screen.tsx` sont supprimées.
- **Interface** :
  - une ligne « Tout sélectionner » avec une case partielle (`accessibilityState` vaut `'mixed'`) et un compteur `{{count}} / {{total}}` (`adjustsFontSizeToFit`) ;
  - une ligne par type, triée par libellé traduit (`localeCompare`) ;
  - l'icône SVG de l'app est colorée si la ligne est cochée et noire sinon ; le fond change aussi quand la ligne est cochée ;
  - un bouton ✓ dans l'en-tête, désactivé si rien n'a changé ou si tout est décoché ;
  - `useConfirmRemove` demande confirmation si l'utilisateur quitte avec des changements non enregistrés.
- **Enregistrement** : `setFiltersAction(selection)` (préférence `notif-filters` + Redux), puis `goBack()`.
  - Le rechargement ne passe plus par un paramètre de navigation : **la liste se recharge quand la sélection enregistrée change**. En 2D, c'est un `useEffect` de l'écran Notifications ; en 1D, c'est `componentDidUpdate`.
- **Lignes** (`buildFilterItems(filters, appsByName, notifTypes)`). L'app est résolue dans cet ordre :
  1. `filter['app-name']` ;
  2. le `app-name` d'un type enregistré ;
  3. la table d'override `{ TIMELINE: { color:'yellow', icon:'report' }, USERBOOK: { app:'Directory' } }`.

  La recherche se fait par nom ou alias (`getAppLookupMap`), la couleur vient de `resolveAppColor`, et l'icône n'est gardée que si `svgExists`.
- **Template réutilisable** `NotificationFiltersTemplate` : props `items`, `labelsI18n {description?, leaveAlertText, leaveAlertTitle, selectAll, selectedCount}`, `navigation`, `onSave`, `initialState`. Il est réutilisé en 1.6.

### 1.6 Notifications émises par l'utilisateur (IMPULS-6242, f7081d9be)
- **Point d'entrée** : dans Mon compte, section Notifications, la ligne « Gérer mes notifications émises » (`ui-megaphone`, testID `account-sent-notifications`).
- **Routes** (pile du module user) :
  - `user/sent-notifications`, titre `user-sentnotifications-title` ;
  - `user/sent-notifications/filters`, en modale plein écran, ajoutée à `setModalModeForRoutes`.
- **Liste** :
  - paginée, la plus récente en premier, avec pull-to-refresh et défilement infini ;
  - **état local à l'écran, pas de Redux** : refs `nextPage`, `endReached`, `fetching`, et un jeton `loadId` qui fait ignorer les réponses dépassées par un rechargement.
- **Erreurs** :
  - échec de la première page : `EmptyErrorScreen` avec un bouton Réessayer ;
  - échec d'un rechargement : la liste est gardée et un toast s'affiche ;
  - échec de la page suivante : toast, et la même page est redemandée au défilement suivant.
- **En-tête** :
  - `ui-infoCircle` ouvre une bottom sheet d'information (`user-sentnotifications-info-{title,text}`) ;
  - `ui-filter` ouvre les filtres.
- **Appui sur une notification** :
  - humeur ou devise (`USERBOOK_MOOD`/`USERBOOK_MOTTO`) : ouvre le profil (`userRouteNames.profile`, `{userId: backupData.sender}`) ;
  - sinon : pile `[defaultNotificationActions.moduleRedirection, openInBrowser]`, `allowSwitchTab=false`. `openInBrowser` ouvre l'URL sans repasser par la home.
- **Suppression pour tous** : `DELETE /timeline/{id}` (`deleteForEveryone`), au swipe.
  - Alerte `user-sentnotifications-delete-{title,description}`, suppression optimiste, puis toast de succès ou d'erreur.
- **Filtres propres à cet écran** :
  - préférence `sent-notifications-filters` (`Record<type, boolean>`, un type absent vaut `true`) ;
  - écran `HomeSentNotificationFiltersScreen`, construit sur le template de 1.5 avec la description `user-sentnotifications-filters-description` ;
  - au retour sur la liste, la préférence est relue au focus, et la liste n'est rechargée que si la sélection a changé ;
  - thunk `loadAuthorizedNotificationTypesAction()` : renvoie les types autorisés.

### 1.7 Routage des notifications vers la home du thème (IMPULS-6029)
- Nouveau fichier `navigation/homeTab.ts` :
  - `getHomeModuleName()` renvoie `'home'` en 2D et `'timeline'` en 1D ;
  - `getHomeTabRouteName()` ;
  - `navigateToHome(navigation, params)`.
- `routing.ts` : `timelineRedirection` et `webRedirection` appellent `navigateToHome`. `defaultNotificationActions` est désormais exporté, pour être réutilisé en 1.6.
- **Tous les `notif-handler.ts`** (blog, collaborativewall, form, homework, mediacentre, news, schoolbook, scrapbook, presences, wiki, workspace) remplacent `computeTabRouteName(timelineModuleConfig.routeName)` par `getHomeTabRouteName()`.

### 1.8 Push : fermer les modales ouvertes, traiter un message une seule fois (IMPULS-5994, ENABLING-1391)
- **`hooks/modal.ts`** : un `Set` global de callbacks de fermeture.
  - `useRegisterOpenModal(isOpen, close)` n'inscrit le callback que tant que la modale est ouverte.
  - `closeOpenModals()` ferme tout et renvoie `true` s'il y avait au moins une modale ouverte.
  - Modales branchées : `ModalBox`, `CustomBottomSheetModal`, les réactions Audience, `FormDropdown` (iOS), `ModalWrapper` des mails.
- **`useNavigationRedirectionDispatch`** appelle d'abord `closeOpenModals()`. Si une modale a été fermée, ou si la pile a été dépilée, l'action est différée de `NAVIGATE_CLOSE_DELAY` (`setTimeout`, au lieu de `requestAnimationFrame`).
- **`cloudMessaging.tsx`** : garde `handledMessageRef`. Chaque onglet monte un handler, il faut donc ignorer un message déjà traité.

### 1.9 Redirection entre onglets après une action (IMPULS-6246/6250, #340)
- `navigation/tabTarget.ts` : `getModuleTabRouteName(moduleName, session)` renvoie la route d'onglet du module s'il en possède un, sinon `undefined`. Il gère les nouveaux et les anciens modules.
- `navigation/redirection.ts` : `useRedirectActionOnSuccess(navigation)` accepte une action ou un tableau d'actions.
  - La première passe par le dispatch de redirection, qui ferme les modales.
  - Les suivantes sont envoyées sur `navigationRef`, à `NAVIGATE_CLOSE_DELAY + 48 ms × index`.
- `myapps/navigation/actions.ts` : `jumpToModuleHome(moduleName, session, home)`.
  - Si le module a son onglet : `TabActions.jumpTo(tab)`.
  - Sinon : `jumpTo(myAppsTab)` puis `push(home)`.
- Myapps ouvre un module dans son propre onglet quand il en a un.

### 1.10 Registre des workflows « + » (`util/timelineWorkflows.ts`, IMPULS-6211)
- `timeline/timeline-modules.ts` est déplacé (R).
- Signature d'un workflow : `(session, navigation, source) => undefined | false | TimelineWorkflow`, avec `TimelineWorkflow = MenuAction & { appName? }`.
- `getTimelineWorkflows` convertit `appName` en `imageColor`, la couleur `regular` de l'app (`resolveAppTheme`).
- Blog et homework déclarent `appName` et une icône native (`ic_blog`, `ic_homework`).
- Le paramètre `source` est un reste de tracking que rien ne consomme : **ne pas le porter**.

---

## 2. Notifications : interface de la home 2D

### 2.1 Onglet « Notifications » (`HomeNotificationsScreen`, IMPULS-6152/6215)
- **Onglet** : titre `home-notifications-title`, testID `home-tab-notifications`. Le badge de non-lus est encore à faire.
- **Barre de filtre** : fond blanc, bordure `grey.cloudy`, bouton « Filtrer » aligné à droite.
  - `iconLeft ui-filter`, `iconRight ui-rafterDown`, fond `primary.feather`, `radius.medium`, hauteur `huge`, `minWidth` 102.
  - Il ouvre `ModalsRouteNames.NotificationFilters`.
- **Chargement** :
  - `reload` = `startLoadNotificationsAction('4.0')` ;
  - `onEndReached` = `loadNotificationsPageAction()` si la fin n'est pas atteinte ;
  - un changement de filtres pose `applyingFilters` puis recharge ;
  - `isListLoading = isPristine || reloading || applyingFilters`.
- **Appui sur une notification** :
  - humeur ou devise : ouvre le profil de l'émetteur ;
  - sinon : `handleNotificationAction(n, defaultNotificationActionStack, navParent, …, allowSwitchTab=false)`.
- **Actions au swipe** (`getSwipeActions`) :
  - ordre `[Signaler, Supprimer]`, Signaler seulement avec le droit de 1.4 ;
  - **Supprimer** : `status.failure.regular` en plein, icône `ui-delete`, `common-delete`. L'alerte `home-notifications-delete-{title,description}` a les boutons **Annuler en premier** (IMPULS-6287), puis Supprimer en destructif. Ensuite : toast `home-notifications-delete-success`, ou `timeline-error-text`.
  - **Signaler** : `primary.dark`, non rempli, icône `ui-alert-triangle`. L'alerte `timeline-reportaction-{title,description,submit}` met **Signaler en premier, puis Annuler** (ordre non harmonisé). La description reçoit `{{appName}}` = `DeviceInfo.getApplicationName()`.
  - La promesse de l'action est toujours résolue, ce qui referme la rangée.
- **Verrou du pager** : pendant un swipe, `navigation.setOptions({swipeEnabled: !active})` désactive le changement d'onglet du haut. Le verrou est levé au blur.

### 2.2 Carte de notification (`NotificationCard`, memo)
- **En-tête** :
  - avatar de l'émetteur (`SingleAvatar sm`) si `sender.id` est présent ;
  - sinon, icône de l'app dans sa couleur (taille avatar sm).
- **Message HTML** :
  - `HtmlContentView`, sans images, vidéos, audio, iframes ni liens cliquables ;
  - `ignoreLineBreaks` ;
  - liens en gras, la taille étant répétée parce qu'un lien n'hérite pas du style ;
  - `textColor` et `textFormatting` à false.
- **Chip d'app** (quand la notification n'a pas de média et a un émetteur) :
  - fond `appTheme.colors.pale`, `grey.fog` par défaut, `radius.huge` ;
  - icône de 16 et nom en `SmallBoldText` dans la couleur de l'app ;
  - nom = `I18n.get('timeline-apptype-' + type)`.
- **Date** : `displayPastDate`, en italique `grey.graphite`, placée sous l'aperçu quand il y a des médias.
- **Avec médias** :
  - le message est coupé par `cutMessageBeforeResource`, puis un bloc `NotificationPreview` est ajouté ;
  - `resourceName` = premier paramètre non vide parmi `resourceName, blogTitle, threadTitle, wallName, folderName`, à défaut le titre, à défaut le nom de l'app ;
  - `title` = premier paramètre parmi `info, postTitle, wordTitle, infoTitle, noteTitle, title`.
- **`cutMessageBeforeResource`** :
  - coupe avant le 2ᵉ `<a`, puis retire en fin de chaîne `(?:&nbsp;|<[^>]*>|\s|[.,;:])+` ;
  - correctif a18d5a48f : l'ancienne classe `[.,;:&nbsp;]` supprimait les lettres n, b, s et p en fin de message.
- **`NotificationPreview`** :
  - cadre en couleur `pale` de l'app (`grey.pearl` si l'app est inconnue) ;
  - en-tête : icône de l'app (20) et nom de la ressource ;
  - corps blanc : titre sur 2 lignes, texte sur 2 lignes, puis `MediaPreview withVideos`.
- **Carte humeur et devise** (`UserbookNotificationCard`) :
  - message `<a>username</a> + texte` ;
  - humeur : `theme.moods[moodImg] ?? theme.moods.default`, champ `notification` ; image `renderMoodPicture[theme.level][moodImg]` de 60×60 à droite, dans un cadre à taille fixe avec `overflow:hidden` pour que le placeholder reste superposé ;
  - devise : `"motto"` en italique ;
  - pas de chip d'app.
- **Résolution de l'app** : `useNotificationApp(notification)` (myapps) calcule la clé `${type}.${event-type}` puis `resolveNotifApp`. Il renvoie `{badge, theme}`. Les tables de lookup (`getAppLookupMap`, `getNotifTypeLookupMap`) sont mises en cache sur la dernière entrée.
- **Ouvrable si** : `isResourceUriNotification(n)`, ou si la notification est une humeur ou une devise.

### 2.3 `MediaPreview` (partagé avec la carte news)
- **Affichage** :
  - au plus 2 vignettes de hauteur 64, et une seule vignette fait 102 de large ;
  - une 3ᵉ case de 52 affiche l'image sous un voile noir à 50 %, avec `+N` ;
  - une vidéo porte l'icône `ui-play-filled` centrée.
- **Source** :
  - image avec `src` : `sessionImageSource` ;
  - vidéo avec `document-id` : miniature `computeVideoThumbnail(documentId, résolution)`.

  Les vidéos ne sont gardées que si `withVideos` est vrai (les notifications le passent, les news non). Les médias viennent de `getAsEnrichedNotification(n).preview.media`.
- **`PreviewImage`** : `FastImage` en `cover`, avec `ImagePlaceholder` jusqu'au `onLoad` et `ImageFallback` en cas d'erreur, comme dans la timeline.
- **Cadre partagé** `home/components/styles.ts` : `block`, `blockHeader`, `blockBody`.

### 2.4 Liste (`NotificationList`, réutilisée par 1.6)
- **Props** : `emptyTextsI18n`, `getSwipeActions?`, `loading`, `loadingMore`, `notifications`, `onEndReached`, `onPressItem`, `onRefresh`, `onSwipeActiveChange?`, `preview?`, `refreshing`.
- **Rendu** :
  - rendue par `SwipeableFlashList` ; filtre `deleted` ; séparateur de 1 px `grey.cloudy` ;
  - pendant `loading || refreshing` : pas de données, défilement bloqué, et placeholders (4 cartes, une sur deux avec aperçu si `preview`) ;
  - liste vide : `EmptyScreen empty-timeline`. Le style `flex1` du conteneur permet le pull-to-refresh depuis l'espace vide.
- **Pagination** : `onEndReachedThreshold={1}`, avec 1 placeholder en pied de liste pendant le chargement.

### 2.5 Composant générique `SwipeableFlashList` (`components/list/swipeable/`)
- **Liste** : `FlashListProps` + `getSwipeActions?`, `keyExtractor` (obligatoire), `onSwipeActiveChange?`.
  - **Une seule rangée ouverte à la fois.** Elle se ferme quand l'utilisateur fait défiler ou quitte l'écran.
  - `openRowId` est passé en `extraData`. Le contexte `SwipeRowsContext` expose `closeOpenedRow`, `hasOpenedRow`, `onRowOpened`, `onRowClosed`, `onRowWillOpen`, `onSwipeActive` et `registerRow`.
  - Pied de liste : `paddingBottom: bottomInset`. `useScrollToTop` est branché.
- **`SwipeRow`** (`typedMemo`) :
  - basé sur `ReanimatedSwipeable` : actions à droite de largeur 80, `rightThreshold = n×80/2`, sans overshoot, ressort `{damping 20, mass 0.4, stiffness 200}` ;
  - une rangée fermée ignore les glissements vers la droite (`dragOffsetFromLeftEdge` vaut 10 si la rangée est ouverte, 9999 sinon) ;
  - `reset()` quand l'id change (recyclage) ;
  - chaque action est enveloppée dans `try/finally` puis `close()` ;
  - un tap pendant qu'une rangée est ouverte la referme sans rien ouvrir (`onStartShouldSetResponderCapture`).
- **`SwipeAction`** : colonne `grey.fog`, bouton rond 39×38 à bordure de la couleur de l'action. Le fond est plein ou blanc, l'icône est blanche en plein et `secondary.dark` sinon. Libellé `CaptionBoldText`. Animation : `opacity` et `scale` de 0.7 à 1.
- **Correctif 449c5a5b0** : mettre à jour l'état dans `onSwipeableWillOpen` provoquait un re-render pendant l'animation et faisait saccader la rangée. La mise à jour est faite dans `onSwipeableOpen`.

---

## 3. Home 2D : coque, sections, flash messages, news

### 3.1 Écran `home` et onglets du haut (IMPULS-6029/6160)
- **Module `home`** : route unique `home`, onglet d'ordre 0 avec les icônes `home-fill`/`home-outline` et le testID `tabbar-timeline`. Il est visible en 2D seulement.
- **Navbar** :
  - à gauche, `NavBarProfileButton` (`SelfAvatar sm`, zone tactile de 44), qui ouvre la route `user` ;
  - au centre, le nom de l'utilisateur et, en dessous, son type de compte ;
  - fond `BarBackground` aux couleurs `navBar.background`, sans ombre.
- **Navigateur** `createMaterialTopTabNavigator` (nouvelle dépendance `@react-navigation/material-top-tabs@7.6.13`) :
  - routes `home/overview` et `home/notifications` ;
  - `sceneStyle` sur le fond de page.
- **`TopTabBar`** personnalisée :
  - libellés `SmallBoldText` en couleur `navBar.tint` ;
  - ligne SVG du thème dessinée en bas ;
  - voile blanc d'opacité 0,6 sur les onglets inactifs.
- **Bouton « + »** à droite :
  - visible seulement si `getTimelineWorkflows` renvoie au moins une action ;
  - cercle sur fond `primary.feather`, `ui-plus` en `secondary.dark` ;
  - ouvre le **`PopupMenu` natif** (`MenuAction.imageColor` est ajouté). Le popover maison a été supprimé ;
  - `headerAction` accepte une prop `style`.

### 3.2 Onglet Overview et registre de sections (IMPULS-6134/6291)
- **Registre générique** (`util/registry.ts`) : `createRegistry()` → `{register, getAll}`.
  - Les entrées ont la forme `{name, displayOrder, isVisible(session), renderComponent(session)}` et sont indexées par nom en minuscules.
  - `getAll()` les renvoie triées par `displayOrder`.
- **Home** : `registerHomeSection` et `getVisibleHomeSections(session)`. Chaque module s'enregistre par effet de bord à l'import :
  - news : ordre 100 ;
  - widgets : ordre 200.
- **Page** : les flash messages viennent toujours en premier (codés en dur), puis les sections.
  - L'état vide (`empty-hammock`, `home-overview-empty-{title,text}`) s'affiche quand le premier chargement est terminé sans rien à montrer.
  - Le pull-to-refresh demande à toutes les sections de se recharger.
- **Rechargement** (`hooks/reload.ts`) :
  - `HomeReloadProvider` diffuse une clé `key` ; `bump()` incrémente la clé avec `isTriggeredByPullToRefresh: true` ;
  - `useHomeReload(load)` charge au montage puis à chaque nouvelle clé, ignore une réponse dépassée par une plus récente, et renvoie `reloading` ;
  - correctif IMPULS-6319 : la home ne recharge au focus de la tabbar du bas **que si ce focus suit un blur**. Elle ne charge donc qu'une fois au montage, et ne recharge ni au passage d'un onglet du haut à l'autre ni au retour d'un écran poussé.
  - `useRefresh(load)` renvoie `{refreshing, onRefresh}`.

### 3.3 Section flash messages (IMPULS-6052)
- **Données** : thunk `loadFlashMessagesAction()` (`GET /timeline/flashmsg/listuser`), et masquage optimiste via `PUT …/markasread` (champ `dismiss`). Hook `useFlashMessages()` → `{visible, pristine, load, dismiss}`.
- **Carte** :
  - bordure et fond selon la couleur du message, arc SVG `ui-flash-message-arc` en haut à droite, pastille avec une icône ;
  - texte dans la langue courante, sinon la première langue disponible, tronqué à 2 lignes (mesure via un `Text` invisible et `onTextLayout`) ;
  - bouton « voir plus / voir moins » (`textpreview-seemore/seeless`) qui bascule vers l'HTML complet ;
  - croix de fermeture visible seulement quand le texte tient en 2 lignes ou que la carte est dépliée ;
  - signature en italique ;
  - **pas de titre** (IMPULS-6503).
- **Couleurs** :
  - `red` → `status.failure`, icône `ui-alert-triangle`, arc `#FFBDBD` codé en dur ;
  - `blue` (défaut) → `complementary.blue` ;
  - `green` → `complementary.green.dark` ;
  - `orange` → `complementary.yellow` ;
  - `grey-dark` → `grey.grey`.

  Toutes les couleurs autres que `red` utilisent l'icône `ui-infoCircle`.
- **Placeholder** : hauteur fixe 162.

### 3.4 Section Actualités (IMPULS-6134, IMPULS-6206)
- **En-tête** : titre `home-news-title` et bouton « voir plus » (`ui-arrowRight`) qui ouvre `newsRouteNames.home`.
- **Données** : `useHomeNews(session)` lance en parallèle `GET /actualites/api/v1/threads` et `GET /actualites/api/v1/infos?page=0&pageSize=20`. Il garde les 6 premières actualités ayant un fil connu.
- **Carrousel horizontal** :
  - `snapToInterval`, `decelerationRate="fast"`, et la carte suivante dépasse de `spacing.big` ;
  - ScrollView de **react-native-gesture-handler** avec `directionalLockEnabled`, pour que le glissement ne change pas d'onglet du haut ;
  - appui sur la carte centrée : ouvre `newsRouteNames.details` avec `{news, thread}` ; appui sur une autre carte : défile jusqu'à elle.
- **Carte** (hauteur 223) :
  - fond jaune pâle si `headline`, sinon `status.failure.pale` ;
  - en-tête avec la miniature et le titre du fil ;
  - corps blanc avec le titre, le texte et un `MediaPreview` sans vidéos.
- **États** : placeholder ; vide = `empty-news-small` avec `home-news-empty`.
- **Droit news** (correctif IMPULS-6206) : `net.atos.entng.actualites.controllers.DisplayController|view`. Il est requis pour le module, pour l'onglet et pour la section home.
- **Correctif de l'adapter news** : `thread.icon` vaut `{uri}` ou `null`.

---

## 4. Widgets de la home (section « Widgets », ordre 200)

### 4.1 Socle commun
- **Registre** `widgets/registry.ts` (`registerHomeWidget`, `getVisibleHomeWidgets`, `hasVisibleHomeWidgets`) et `addHomeWidget(entry)`.
  - La section est masquée quand aucun widget n'est visible.
  - Visibilité : `isModuleAvailable(module, session)` sur le droit widget back-end (`entcoreWidgetName`). Cet utilitaire est extrait dans `moduleTool.ts`.
- **`WidgetCard`** : fond blanc, `radius.extraLarge`, `UI_SHADOWS.card`, titre, et icône `ui-fullScreen` qui ouvre le détail.
- **Panel à onglets enfants** (parents uniquement) :
  - au plus 2 enfants en onglets, les autres dans un `PopupMenu` (`ui-users`) ;
  - l'onglet actif est raccordé au panel par un path SVG unique avec des courbes rentrantes.
- **Choix d'enfant** : `useSelectedChild(children, storage)`, mémorisé **pour chaque widget** et partagé avec l'écran de détail du même widget. Il est relu au focus.
- **États communs** : `WidgetMessage` (`illu-error`, `empty-timeline`) et placeholders `rn-placeholder`.
- **Réutilisations** : `Stepper`, `SegmentedControl matchParentWidth`, `DayPicker`, `CHEVRON_HIT_SLOP`, `momentToPlainDate`.

### 4.2 Cantine (IMPULS-6153, droit widget `cantine-widget`)
- **Widget** :
  - nom de la structure, puis le déjeuner du jour sous forme de **stepper** par catégorie : entrée `ui-salad`, plat `ui-dish`, accompagnement `ui-carrot`, laitage `ui-milk`, dessert `ui-cookie`. Couleurs `palette.cantine.categories.*` ;
  - pastilles bio, végétarien, fait maison et local ;
  - le menu est coupé à 380 px avec un dégradé ; bouton « Voir plus ».
- **Écran détail** (modal) :
  - sélecteur de structure si plusieurs ont un UAI (choix partagé et persisté) ;
  - `DayPicker` ;
  - segments Déjeuner / Dîner si `dinnerAvailable` ;
  - **swipe horizontal pour changer de jour**, dimanche sauté (`Gesture.Pan`, `DaySwipeCell`) ;
  - allergènes en italique sous chaque plat ;
  - légende et pied de liste ;
  - position de défilement conservée au changement de jour.
- **API** : `GET /appregistry/{UAI}/cantine/menu?date=YYYY-MM-DD`.
  - **Un HTTP 400 signifie « pas de menu »** : c'est un état vide.
  - Les allergènes sont 14 champs `allerg_*` numériques (≠ 0 signifie présent).
- **Store** : `{menuEntries["UAI|date"]: {cachedMenu, isLoading, isError}, selectedStructureUai, isStructureRestored}`.
  - Cache de 24 h, limité à 50 entrées. Les jours vides et les erreurs ne sont pas mis en cache, et un rechargement en échec n'efface pas le menu affiché.
  - Préférence `cantine.selected-structure`.
- **Fichiers supprimés** : l'ancien `MenuCard/` et l'ancien reducer.

### 4.3 Pronote « Carnet de bord » (IMPULS-6214, droit widget `carnet-de-bord`, ordre 100)
- **Widget** : 4 blocs, avec les données des 30 derniers jours :
  - devoir le plus proche ;
  - dernière note ;
  - dernière compétence ;
  - dernier retard ou absence non justifié.

  Chaque bloc a une couleur et une icône (`SECTION_STYLE`). Un tap ouvre directement le détail de la section dans la modale.
- **Écrans** : la modale `carnetDeBordModal` contient un `LeafStack` (`carnetDeBord`, puis `carnetDeBordDetails`).
  - Choix d'enfant partagé avec le widget, et nom de la structure affiché quand un enfant a deux comptes ;
  - bouton « Ouvrir dans Pronote » ;
  - erreur d'init (`PronoteCdbInitError`) : bouton de redirection vers `/auth/redirect?url=<address>` du premier connecteur `PronoteRegisteredService` (ORGA-605).
- **API inchangée** : `GET /sso/pronote` (XML parsé). Sur un 5xx, chaque connecteur est appelé via redirect puis la requête est relancée.
- **Attention stockage** : la clé `carnet-de-bord.selected-user` contient désormais l'**`id`** de l'enfant, et non plus son `idPronote`.

### 4.4 Temps d'écran (IMPULS-6154, droit widget `screen-time-widget`, ordre 300)
- **Widget** : durées d'aujourd'hui et d'hier, au format `{{h}}h{{mm}}min`.
  - Pour un parent : ses enfants. **Sinon : l'utilisateur lui-même** (nouveau).
- **Écran** :
  - `UserList`, durées du jour et de la veille, bottom sheet d'information ;
  - segments Semaine / Jour, `WeekPicker` (chevron suivant désactivé sur la semaine courante) ou `DateTimePicker` ;
  - `BarChart` avec le total et la bascule « afficher / masquer toutes les heures ».
- **API** :
  - `GET /appregistry/screen-time/{userId}/daily?date=…&mock=false` ;
  - `GET /appregistry/screen-time/{userId}/weekly?startDate=…&endDate=…&mock=false`.
- **État** : local dans des hooks, sans Redux. Préférence `screen-time.selected-user`.

---

## 5. Thème, design system, barres de navigation

### 5.1 Multi-thèmes (IMPULS-6044/6104, ENABLING-1340)
- **Déclaration** : l'override déclare `themes: CustomThemeOverride[]`. S'il n'en déclare aucun, un seul thème est construit à partir du thème par défaut (correctif de crash).
  - Chaque thème est construit par `deepmerge(deepmerge(default, override).init(), override)`.
- **Champs ajoutés à `ITheme`** :
  - `level: '1D'|'2D'` (`THEME_LEVEL`), `is1D`, `displayName` (clé i18n) ;
  - `moods: Record<MoodName,{label, notification}>`, des clés i18n par level ;
  - `palette.accent` (par défaut, `primary`).
- **Remplace** `appConf.level`/`is1d`/`is2d`, qui sont supprimés. Présences, le profil, l'humeur et la timeline lisent désormais `theme.level` et `theme.is1D`.
- **Persistance** :
  - l'index est stocké dans `Storage.global` sous la clé `theme`, lu au démarrage ;
  - il est copié dans les préférences de l'utilisateur.
  - **Changer de thème déclenche un redémarrage de l'app** (`RNRestart.restart()`). Sous Android en bridgeless, il faut le patch `react-native-restart+0.0.28` (`ReactHost.reload`).
- **Au login** : `setThemeAfterLogin(structuresLevels)`.
  - La préférence de l'utilisateur est appliquée si elle existe.
  - Sinon, on prend le premier thème du level déduit : `'1D'` si `structuresLevels` est non vide et ne contient aucun `2`, `'2D'` sinon.
  - L'app redémarre si le thème change. `structuresLevels` est ajouté au modèle de session.
- **Écran `user/theme`** : `DropdownPicker` puis une alerte de confirmation.
  - Visible si plusieurs thèmes existent **et** que l'utilisateur a le droit `UserBookController|userBookSwitchTheme`.
  - Bug connu : l'index initial est retrouvé par level, et non par l'index courant.
- **Onglets du bas selon le level** :
  - Cahier de textes est un onglet en 1D (position 2) ;
  - Communautés est un onglet en 2D.

  `displayAs` peut être une fonction.

### 5.2 Tokens (IMPULS-6248, 6406, 6437, 6153)
- **Shades** : `evil` est supprimé et `feather?` est ajouté.
- **`ui.button`** (+ `danger`), **`ui.checkbox`**, **`ui.radio`**, **`ui.toggle`** : `IControlColors`/`IButtonColors`/`ISelectionColors`/`ICheckboxColors`, avec les états pressed, disabled, off et indeterminate, et un `highlight` optionnel pour le halo.
- **`ui.navigation`** :
  - `line?` (SVG de décoration : `ui-navigation-line[-ent77|-lyceeconnecte|-openent]`) ;
  - `navBar{tint, background}` ;
  - `statusBarStyle` ;
  - `tabBar{tintFocus, tintBlur, background, highlight?}`.
- **Autres tokens `ui`** :
  - `ui.account.headerImage` (`userpage-header`/`userpage-header-2d`) ;
  - `ui.alert{borderShade, closeIcon}` ;
  - `ui.dayPicker?` ;
  - `palette.cantine`.
- **`UI_SIZES`** : tailles `checkbox`, `radio`, `toggle`, `segmentedControl.segmentWidth` (124) et `navbarButtonTouchSize` (44).
- **Constantes** : `UI_SHADOWS.card` et `CHEVRON_HIT_SLOP`.

### 5.3 Composants
- **Checkbox** : `Pressable`, nouvelles props `isDisabled` et `size`, halo. La marge par défaut est supprimée : vérifier les appelants.
- **Radio et Toggle** : leurs couleurs viennent des tokens. Le Toggle gagne la prop `side`.
- **Boutons** : branchés sur `ui.button`. Correctif : pas de bordure sur un bouton plein désactivé.
- **Accent** (IMPULS-6641) : `palette.primary` est remplacé par `palette.accent` pour les titres, chevrons, liens, actions, loaders et icônes d'en-tête. Le remplacement est mécanique et touche environ 40 fichiers.
- **Nouveau `Stepper`** (FlashList en sections, avec pastille et trait vertical colorés).
- **`SegmentedControl`** : nouvelle prop `matchParentWidth`.
- **`DayPicker`** : couleurs `ui.dayPicker`, sinon repli sur les anciennes ; `CHEVRON_HIT_SLOP`.
- **`DateTimePicker`** : se ferme après le choix d'une date (`onValueChange`, et `pickerKey` sur iOS).
- **`AlertCard` / Toast** : bordure et icône de fermeture définies par le thème.
- **`StatusBar` supprimé** : la prop `statusBar` disparaît de `PageView`/`ScreenView`, et le style passe par les options de navigation (`theme.ui.navigation.statusBarStyle`). Android passe en edge-to-edge (`edgeToEdgeEnabled=true`), avec des insets bas à corriger (auth intro, favoris myapps). En mode sélection et recherche des mails, la status bar passe en `dark`.
- **Types** : `ValueOf` et `typedMemo` (`utils/types.ts`).

### 5.4 Barres de navigation 2D (IMPULS-6029/6160/6204)
- **`BarBackground`** (`navBar`/`tabBar`) : peint le fond et la ligne SVG, `preserveAspectRatio="none"`.
- **`layout.tsx`** :
  - thème de navigation : `card` = `navBar.background`, `text` = `navBar.tint` ;
  - `headerBackground` et `tabBarBackground` quand le thème déclare une ligne ;
  - export de `transparentHeaderOptions`, à utiliser à la place de `headerTransparent: true` (carrousels, communautés) ;
  - hauteur de la tabbar ajustée.
- **Onglet actif** : pastille `tabBar.highlight` de 36×28 derrière l'icône, et libellé en gras.
- **Boutons de navbar** :
  - zone tactile minimale de 44 ;
  - `NavBarAction` utilise le `Pressable` de gesture-handler et prend la couleur `navBar.tint` ;
  - patch `@react-navigation/elements` : `HeaderButton` en `gestureHandler: true`.

---

## 6. Autres modules

- **Blog : choix du blog via le `ResourceExplorer`** (IMPULS-6299).
  - La route `blog/select` remplace `BlogSelectScreen`.
  - Contexte de l'explorer : `{application:'blog', resource_type:'blog', right_type:'contrib'}`. `right_type` est ajouté à `API.Explorer.ContextQuery`.
  - Un tap appelle `blogService.get` puis ouvre la création de billet.
  - Plus de préchargement, ni de saut direct quand il n'y a qu'un seul blog.
- **Après création** (IMPULS-6246/6250) :
  - billet : arrivée sur la liste des billets du blog, dans le bon onglet (`dispatchBlogPostOnSuccessAction`) ;
  - devoir : arrivée sur la liste des tâches (`goToHomeworkTasksAction`) ;
  - suppression d'un billet : la liste est remplacée par `navigate(…, {pop: true})`.
- **Mails : recherche de destinataires** (IMPULS-6101) :
  - hauteur des résultats = `max(bas de la ScrollView − bas du champ, écran/4)`, mesurée par `measureInWindow` à plusieurs instants (0, 60, 140 ms, et 260 ms sous Android) ;
  - `elevation` sous Android ;
  - `renderItem` mémoïsé.
- **Myapps** (les refontes COCO étaient déjà dans la base) :
  - correctifs des actions de navbar et du pilotage de la bottom sheet par ref (IMPULS-6204) ;
  - onboarding différé et annulé au blur ;
  - couleur d'app limitée à la palette.
- **Wiki** : le lecteur remplit l'écran (`flex:1`).
- **EDT** : couleurs du day picker venant du thème.

---

## 7. Natif, build, dépendances, assets, i18n

- **Dépendances** : `@react-navigation/material-top-tabs@7.6.13`, qui tire `react-native-tab-view@4.3.2`. Le reste de `yarn.lock` est un churn transitif.
- **Patches** :
  - A `react-native-restart+0.0.28.patch` : indispensable au changement de thème sous Android ;
  - M `@react-navigation+elements+2.9.25.patch` : `gestureHandler`.
- **Android** :
  - `edgeToEdgeEnabled=true` ;
  - drawables `ic_blog.xml` et `ic_homework.xml`.
- **iOS** : imagesets `ic_blog` et `ic_homework`.
- **Fichiers de version à ignorer** : `build.gradle`, `Info.plist` et `cli/*.json`.
- **SVG** :
  - `navigation-line*` (4), `flash-message-arc`, `illu-error` ;
  - icônes de la cantine (carrot, cookie, dish, milk, salad) ;
  - `teacher` redessinée ;
  - `empty-news-small`, `userpage-header-2d`.

  Tous sont déclarés dans `picture/svg/index.tsx`.
- **i18n `fr.json`** :
  - clés ajoutées :
    - `home-overview-*`, `home-news-*`, `home-widgets-title`, `home-notifications-*` ;
    - `user-sentnotifications-*`, `user-page-sentnotifications`, `user-page-section-*`, `user-page-edittheme`, `user-theme-*` ;
    - `timeline-filters-selected` ;
    - `pronote-widget-*`, `widget-cantine-*`, `widget-screen-time-*` ;
  - valeurs modifiées : `timeline-filters-{all,title}`, `timeline-reportaction-*`, `blog-resourcename`, `homework-resourcename*` ;
  - clé supprimée : `download-modal-inprogress`.

---

## 8. Sans delta net : rien à reporter

- **Carrousel multimédia** (COCO-4775/4794/5450/5652, IMPULS-5264) : seul `carousel-multimedia/navbar.tsx` change, pour le header transparent.
- **Myapps** (COCO-5403/5485/5514/5622/5685/5722/5736, Refonte #286) : déjà dans la base.
- **Haptique** (COCO-5447) ; **sélection de plateforme** (IMPULS-5811/6076, #316/#317) ; **refacto-mail-list #313** ; **quali-version-remainings #319** ; **COCO-5686** (`widget-title`).
- **Popover maison du bouton « + »** : ajouté puis supprimé.
- **Fichiers intermédiaires** : `notification/list/row.tsx`, `report-action.tsx`, `swipe-action.tsx`, `navbar-line` et `bar-line`.
- **Commits techniques** : les `chore(stack): clean yarn caches` et les bumps de release.

## 9. Points d'attention pour la réécriture des notifications

1. **Trois contrats sur le même endpoint** (v3.0, v4.0, `mine=1`). La version d'une liste doit être mémorisée pour sa pagination et pour ses rechargements déclenchés par une push ou une création.
2. **Deux suppressions** : `PUT /timeline/{id}` (pour moi) et `DELETE /timeline/{id}` (pour tous, notifications émises seulement).
3. **Stockage** : garder le namespace `timeline` (`notif-filters`, `sent-notifications-filters`) et la migration des anciennes clés.
4. **Rechargement après un changement de filtres** : il est piloté par la sélection enregistrée, et non par un paramètre de navigation.
5. **Ordre des boutons d'alerte** : il n'est pas harmonisé (Annuler en premier pour Supprimer, en second pour Signaler). Décision à prendre lors de la réécriture.
6. **Tracking** : ne porter ni le paramètre `source` des workflows ni le `trackingName` (incompatibles avec Firebase).
7. **Dépendances de la couche notifications vers d'autres chantiers** :
   - le thème (`level`, `moods`, `accent`, tokens de navigation) ;
   - les lookups myapps (`useNotificationApp`) ;
   - `useRegisterOpenModal` / `closeOpenModals` ;
   - `homeTab` ;
   - les modales globales.

---

## Annexe : `git diff --name-status -M 773ac58c0 HEAD`

```
A	.yarn/cache/@react-navigation-material-top-tabs-npm-7.6.13-fc874233e8-f71ce6c375.zip
A	.yarn/cache/react-native-tab-view-npm-4.3.2-99b5e8e260-715aaef13b.zip
M	android/app/build.gradle
A	android/app/src/main/res/drawable/ic_blog.xml
A	android/app/src/main/res/drawable/ic_homework.xml
M	android/gradle.properties
M	assets/i18n/fr.json
A	assets/icons/uiIcons/carrot.svg
A	assets/icons/uiIcons/cookie.svg
A	assets/icons/uiIcons/dish.svg
A	assets/icons/uiIcons/flash-message-arc.svg
A	assets/icons/uiIcons/illu-error.svg
A	assets/icons/uiIcons/milk.svg
A	assets/icons/uiIcons/navigation-line-ent77.svg
A	assets/icons/uiIcons/navigation-line-lyceeconnecte.svg
A	assets/icons/uiIcons/navigation-line-openent.svg
A	assets/icons/uiIcons/navigation-line.svg
A	assets/icons/uiIcons/salad.svg
M	assets/icons/uiIcons/teacher.svg
A	assets/images/empty-screen/empty-news-small.svg
A	assets/images/userpage-header-2d.svg
M	cli/last-build.json
M	cli/prepare-build.json
A	ios/appe/Assets.xcassets/ic_blog.imageset/Contents.json
A	ios/appe/Assets.xcassets/ic_blog.imageset/ic_blog.png
A	ios/appe/Assets.xcassets/ic_blog.imageset/ic_blog@2x.png
A	ios/appe/Assets.xcassets/ic_blog.imageset/ic_blog@3x.png
A	ios/appe/Assets.xcassets/ic_homework.imageset/Contents.json
A	ios/appe/Assets.xcassets/ic_homework.imageset/ic_homework.png
A	ios/appe/Assets.xcassets/ic_homework.imageset/ic_homework@2x.png
A	ios/appe/Assets.xcassets/ic_homework.imageset/ic_homework@3x.png
M	ios/appe/Info.plist
M	package.json
M	patches/@react-navigation+elements+2.9.25.patch
A	patches/react-native-restart+0.0.28.patch
M	src/app/config/modules.ts
M	src/app/module-toolkit/index.tsx
M	src/app/navigation/layout.tsx
M	src/app/navigation/leaf-stack.tsx
M	src/app/navigation/main-navigation.tsx
M	src/app/navigation/use-confirm-remove.tsx
M	src/app/navigation/util.tsx
M	src/app/theme.ts
M	src/framework/components/ModalBox.tsx
M	src/framework/components/alert/component.tsx
M	src/framework/components/attachment/component.tsx
M	src/framework/components/button/primary.tsx
M	src/framework/components/button/secondary.tsx
M	src/framework/components/button/styles.ts
M	src/framework/components/button/terciary.tsx
M	src/framework/components/buttons/line/component.tsx
M	src/framework/components/buttons/primary/component.tsx
M	src/framework/components/buttons/primary/styles.ts
M	src/framework/components/buttons/radio/component.tsx
M	src/framework/components/buttons/radio/styles.ts
M	src/framework/components/buttons/secondary/component.tsx
M	src/framework/components/buttons/tertiary/component.tsx
M	src/framework/components/card/index.tsx
M	src/framework/components/carousel-multimedia/navbar.tsx
M	src/framework/components/carousel/screen.tsx
M	src/framework/components/checkbox.tsx
M	src/framework/components/commentField.tsx
M	src/framework/components/constants.ts
M	src/framework/components/dateTimePicker.tsx
M	src/framework/components/empty-screens/default/component.tsx
M	src/framework/components/empty-screens/styles.ts
M	src/framework/components/explorer/resource-picker/component.tsx
M	src/framework/components/inputs/rich-text/editor/editor.js
M	src/framework/components/inputs/rich-text/file-import/screen.tsx
A	src/framework/components/list/swipeable/component.tsx
A	src/framework/components/list/swipeable/context.ts
A	src/framework/components/list/swipeable/index.ts
A	src/framework/components/list/swipeable/row/action/component.tsx
A	src/framework/components/list/swipeable/row/action/index.ts
A	src/framework/components/list/swipeable/row/action/styles.ts
A	src/framework/components/list/swipeable/row/action/types.ts
A	src/framework/components/list/swipeable/row/component.tsx
A	src/framework/components/list/swipeable/row/index.ts
A	src/framework/components/list/swipeable/row/styles.ts
A	src/framework/components/list/swipeable/row/types.ts
A	src/framework/components/list/swipeable/styles.ts
A	src/framework/components/list/swipeable/types.ts
M	src/framework/components/loading.tsx
M	src/framework/components/menus/actions/types.ts
M	src/framework/components/menus/popup/component.tsx
M	src/framework/components/modals/bottom-sheet/component.tsx
M	src/framework/components/modals/bottom-sheet/header/component.tsx
A	src/framework/components/navigation/bar-background/component.tsx
A	src/framework/components/navigation/bar-background/index.ts
A	src/framework/components/navigation/bar-background/styles.ts
A	src/framework/components/navigation/bar-background/types.ts
M	src/framework/components/navigation/index.ts
M	src/framework/components/navigation/navbar-action/component.tsx
M	src/framework/components/navigation/navbar-action/styles.ts
A	src/framework/components/navigation/navbar-profile-button/component.tsx
A	src/framework/components/navigation/navbar-profile-button/index.ts
A	src/framework/components/navigation/navbar-profile-button/styles.ts
A	src/framework/components/navigation/navbar-profile-button/types.ts
M	src/framework/components/page.tsx
M	src/framework/components/pickers/day/component.tsx
M	src/framework/components/pickers/day/day-cell/component.tsx
M	src/framework/components/picture/svg/index.tsx
M	src/framework/components/screen/index.tsx
D	src/framework/components/screen/types.ts
M	src/framework/components/segmented-control/component.tsx
M	src/framework/components/segmented-control/item-component.tsx
M	src/framework/components/segmented-control/styles.ts
M	src/framework/components/segmented-control/types.ts
D	src/framework/components/status-bar.tsx
A	src/framework/components/stepper/component.tsx
A	src/framework/components/stepper/index.ts
A	src/framework/components/stepper/styles.ts
A	src/framework/components/stepper/types.ts
M	src/framework/components/swipeableList.tsx
M	src/framework/components/text/index.tsx
M	src/framework/components/toast/component.tsx
M	src/framework/components/toggle/component.tsx
M	src/framework/components/toggle/styles.ts
M	src/framework/components/toggle/types.ts
A	src/framework/hooks/modal.ts
M	src/framework/modules/audience/components/button/component.tsx
M	src/framework/modules/auth/index.tsx
M	src/framework/modules/auth/model/index.ts
M	src/framework/modules/auth/screens/discovery-class/styles.ts
M	src/framework/modules/auth/screens/main-account/account-selection/screen.tsx
M	src/framework/modules/auth/screens/main-account/account-selection/styles.ts
M	src/framework/modules/auth/screens/mfa/screen.tsx
M	src/framework/modules/auth/screens/onboarding/styles.ts
M	src/framework/modules/auth/screens/requirement-terms.tsx
M	src/framework/modules/auth/service.ts
M	src/framework/modules/auth/templates/introduction/screen.tsx
M	src/framework/modules/auth/templates/wayf/screen.tsx
M	src/framework/modules/auth/thunks.ts
M	src/framework/modules/blog/actions/index.ts
A	src/framework/modules/blog/navigation/actions.ts
M	src/framework/modules/blog/navigation/index.ts
M	src/framework/modules/blog/navigation/navigator.tsx
M	src/framework/modules/blog/notif-handler.ts
M	src/framework/modules/blog/reducer.ts
M	src/framework/modules/blog/rights.ts
D	src/framework/modules/blog/screens/BlogSelectScreen.tsx
M	src/framework/modules/blog/screens/blog-post-details/screen.tsx
M	src/framework/modules/blog/screens/create-post/screen.tsx
M	src/framework/modules/blog/screens/create-post/types.ts
M	src/framework/modules/blog/screens/edit/screen.tsx
M	src/framework/modules/blog/screens/list/screen.tsx
A	src/framework/modules/blog/screens/select/index.ts
A	src/framework/modules/blog/screens/select/screen.tsx
A	src/framework/modules/blog/screens/select/types.ts
M	src/framework/modules/collaborativewall/notif-handler.ts
M	src/framework/modules/communities/components/community-info-bottom-sheet/styles.ts
M	src/framework/modules/communities/hooks/use-community-navbar/index.tsx
M	src/framework/modules/communities/module-config.ts
M	src/framework/modules/communities/screens/join-confirm/screen.tsx
M	src/framework/modules/communities/screens/join-confirm/styles.ts
M	src/framework/modules/explorer/service/types.ts
M	src/framework/modules/form/components/FormDistributionListModal.tsx
M	src/framework/modules/form/components/question-cards/FormDropdown.tsx
M	src/framework/modules/form/components/question-cards/FormFileCard.tsx
M	src/framework/modules/form/notif-handler.ts
M	src/framework/modules/form/screens/distribution/styles.ts
R050	src/framework/modules/timeline/actions/index.ts	src/framework/modules/home/actions/index.ts
R083	src/framework/modules/timeline/actions/notif-definitions.ts	src/framework/modules/home/actions/notif-definitions.ts
R082	src/framework/modules/timeline/actions/notif-settings.ts	src/framework/modules/home/actions/notif-settings.ts
A	src/framework/modules/home/components/constants.ts
A	src/framework/modules/home/components/flash-message/card/component.tsx
A	src/framework/modules/home/components/flash-message/card/constants.ts
A	src/framework/modules/home/components/flash-message/card/index.ts
A	src/framework/modules/home/components/flash-message/card/styles.ts
A	src/framework/modules/home/components/flash-message/card/types.ts
A	src/framework/modules/home/components/flash-message/constants.ts
A	src/framework/modules/home/components/flash-message/index.ts
A	src/framework/modules/home/components/flash-message/placeholder/component.tsx
A	src/framework/modules/home/components/flash-message/placeholder/index.ts
A	src/framework/modules/home/components/flash-message/placeholder/styles.ts
A	src/framework/modules/home/components/flash-message/section/component.tsx
A	src/framework/modules/home/components/flash-message/section/index.ts
A	src/framework/modules/home/components/flash-message/section/types.ts
A	src/framework/modules/home/components/flash-message/types.ts
A	src/framework/modules/home/components/index.ts
A	src/framework/modules/home/components/media-preview/component.tsx
A	src/framework/modules/home/components/media-preview/constants.ts
A	src/framework/modules/home/components/media-preview/image.tsx
A	src/framework/modules/home/components/media-preview/index.ts
A	src/framework/modules/home/components/media-preview/styles.ts
A	src/framework/modules/home/components/media-preview/types.ts
A	src/framework/modules/home/components/media-preview/util.ts
A	src/framework/modules/home/components/notification/card/component.tsx
A	src/framework/modules/home/components/notification/card/index.ts
A	src/framework/modules/home/components/notification/card/styles.ts
A	src/framework/modules/home/components/notification/card/types.ts
A	src/framework/modules/home/components/notification/card/userbook.tsx
A	src/framework/modules/home/components/notification/constants.ts
A	src/framework/modules/home/components/notification/index.ts
A	src/framework/modules/home/components/notification/list/component.tsx
A	src/framework/modules/home/components/notification/list/index.ts
A	src/framework/modules/home/components/notification/list/styles.ts
A	src/framework/modules/home/components/notification/list/types.ts
A	src/framework/modules/home/components/notification/placeholder/component.tsx
A	src/framework/modules/home/components/notification/placeholder/constants.ts
A	src/framework/modules/home/components/notification/placeholder/index.ts
A	src/framework/modules/home/components/notification/placeholder/styles.ts
A	src/framework/modules/home/components/notification/preview/component.tsx
A	src/framework/modules/home/components/notification/preview/index.ts
A	src/framework/modules/home/components/notification/preview/styles.ts
A	src/framework/modules/home/components/notification/preview/types.ts
A	src/framework/modules/home/components/notification/util.ts
A	src/framework/modules/home/components/styles.ts
A	src/framework/modules/home/components/top-tab-bar/component.tsx
A	src/framework/modules/home/components/top-tab-bar/index.ts
A	src/framework/modules/home/components/top-tab-bar/styles.ts
A	src/framework/modules/home/components/top-tab-bar/types.ts
A	src/framework/modules/home/hooks/flash-messages.ts
A	src/framework/modules/home/hooks/index.ts
A	src/framework/modules/home/hooks/refresh.ts
A	src/framework/modules/home/hooks/reload.ts
A	src/framework/modules/home/index.tsx
A	src/framework/modules/home/module-config.ts
R097	src/framework/modules/timeline/reducer/flash-messages.ts	src/framework/modules/home/reducer/flash-messages.ts
R087	src/framework/modules/timeline/reducer/index.ts	src/framework/modules/home/reducer/index.ts
R100	src/framework/modules/timeline/reducer/notif-definitions/index.ts	src/framework/modules/home/reducer/notif-definitions/index.ts
R091	src/framework/modules/timeline/reducer/notif-definitions/notif-filters.ts	src/framework/modules/home/reducer/notif-definitions/notif-filters.ts
R092	src/framework/modules/timeline/reducer/notif-definitions/notif-types.ts	src/framework/modules/home/reducer/notif-definitions/notif-types.ts
R050	src/framework/modules/timeline/reducer/notif-definitions/selectors.ts	src/framework/modules/home/reducer/notif-definitions/selectors.ts
R100	src/framework/modules/timeline/reducer/notif-settings/index.ts	src/framework/modules/home/reducer/notif-settings/index.ts
R096	src/framework/modules/timeline/reducer/notif-settings/notif-filter-settings.ts	src/framework/modules/home/reducer/notif-settings/notif-filter-settings.ts
R096	src/framework/modules/timeline/reducer/notif-settings/push-notifs-settings.ts	src/framework/modules/home/reducer/notif-settings/push-notifs-settings.ts
A	src/framework/modules/home/reducer/notifications.ts
A	src/framework/modules/home/registry.ts
R100	src/framework/modules/timeline/rights.ts	src/framework/modules/home/rights.ts
A	src/framework/modules/home/screens/home/index.ts
A	src/framework/modules/home/screens/home/screen.tsx
A	src/framework/modules/home/screens/home/styles.ts
A	src/framework/modules/home/screens/home/types.ts
A	src/framework/modules/home/screens/notification-filters/index.ts
A	src/framework/modules/home/screens/notification-filters/items.ts
A	src/framework/modules/home/screens/notification-filters/screen.tsx
A	src/framework/modules/home/screens/notification-filters/types.ts
A	src/framework/modules/home/screens/notifications/index.ts
A	src/framework/modules/home/screens/notifications/screen.tsx
A	src/framework/modules/home/screens/notifications/styles.ts
A	src/framework/modules/home/screens/notifications/types.ts
A	src/framework/modules/home/screens/overview/index.ts
A	src/framework/modules/home/screens/overview/screen.tsx
A	src/framework/modules/home/screens/overview/styles.ts
A	src/framework/modules/home/screens/overview/types.ts
A	src/framework/modules/home/screens/sent-notification-filters/index.ts
A	src/framework/modules/home/screens/sent-notification-filters/screen.tsx
A	src/framework/modules/home/screens/sent-notification-filters/types.ts
A	src/framework/modules/home/screens/sent-notifications/index.ts
A	src/framework/modules/home/screens/sent-notifications/screen.tsx
A	src/framework/modules/home/screens/sent-notifications/styles.ts
A	src/framework/modules/home/screens/sent-notifications/types.ts
R054	src/framework/modules/timeline/service/index.ts	src/framework/modules/home/service/index.ts
R072	src/framework/modules/timeline/storage.ts	src/framework/modules/home/storage.ts
A	src/framework/modules/home/templates/notification-filters/index.ts
A	src/framework/modules/home/templates/notification-filters/screen.tsx
A	src/framework/modules/home/templates/notification-filters/styles.ts
A	src/framework/modules/home/templates/notification-filters/types.ts
M	src/framework/modules/homework/components/HomeworkSelectScreen.tsx
M	src/framework/modules/homework/components/HomeworkTaskListScreen.tsx
M	src/framework/modules/homework/module-config.ts
A	src/framework/modules/homework/navigation/actions.ts
M	src/framework/modules/homework/notif-handler.ts
M	src/framework/modules/homework/rights.ts
M	src/framework/modules/homework/screens/create.tsx
M	src/framework/modules/mails/components/attachments/modal-import/screen.tsx
M	src/framework/modules/mails/components/fields/contact/component.tsx
M	src/framework/modules/mails/components/fields/styles.ts
M	src/framework/modules/mails/components/modal-wrapper/component.tsx
M	src/framework/modules/mails/screens/details/screen.tsx
M	src/framework/modules/mails/screens/details/styles.ts
M	src/framework/modules/mails/screens/list/screen.tsx
M	src/framework/modules/mediacentre/components/resource-filter-list/filter-button/component.tsx
M	src/framework/modules/mediacentre/components/resource-list/component.tsx
M	src/framework/modules/mediacentre/components/resource-section/component.tsx
M	src/framework/modules/mediacentre/notif-handler.ts
M	src/framework/modules/myapps/components/manage-favorite-modal/component.tsx
M	src/framework/modules/myapps/components/manage-favorite-modal/styles.ts
M	src/framework/modules/myapps/components/my-apps-filters-cell/styles.ts
M	src/framework/modules/myapps/components/my-apps-filters/styles.ts
M	src/framework/modules/myapps/components/my-apps-onboarding-modal/component.tsx
M	src/framework/modules/myapps/components/my-apps-onboarding-modal/styles.ts
M	src/framework/modules/myapps/hooks/index.ts
A	src/framework/modules/myapps/hooks/lookup.ts
M	src/framework/modules/myapps/hooks/use-app-badge.ts
M	src/framework/modules/myapps/hooks/use-app-theme.ts
A	src/framework/modules/myapps/hooks/use-notification-app.ts
A	src/framework/modules/myapps/navigation/actions.ts
M	src/framework/modules/myapps/navigation/index.ts
M	src/framework/modules/myapps/reducer/adapter.ts
M	src/framework/modules/myapps/screens/myapps-home-screen.tsx
M	src/framework/modules/myapps/screens/useController.ts
M	src/framework/modules/myapps/types.ts
M	src/framework/modules/myapps/utils/app-module-route-name.ts
A	src/framework/modules/news/components/home-section/card/component.tsx
A	src/framework/modules/news/components/home-section/card/index.ts
A	src/framework/modules/news/components/home-section/card/styles.ts
A	src/framework/modules/news/components/home-section/card/types.ts
A	src/framework/modules/news/components/home-section/constants.ts
A	src/framework/modules/news/components/home-section/empty/component.tsx
A	src/framework/modules/news/components/home-section/empty/index.ts
A	src/framework/modules/news/components/home-section/empty/styles.ts
A	src/framework/modules/news/components/home-section/index.ts
A	src/framework/modules/news/components/home-section/pager/component.tsx
A	src/framework/modules/news/components/home-section/pager/constants.ts
A	src/framework/modules/news/components/home-section/pager/index.ts
A	src/framework/modules/news/components/home-section/pager/types.ts
A	src/framework/modules/news/components/home-section/placeholder/component.tsx
A	src/framework/modules/news/components/home-section/placeholder/index.ts
A	src/framework/modules/news/components/home-section/placeholder/styles.ts
A	src/framework/modules/news/components/home-section/section/component.tsx
A	src/framework/modules/news/components/home-section/section/index.ts
A	src/framework/modules/news/components/home-section/section/styles.ts
A	src/framework/modules/news/components/home-section/section/types.ts
A	src/framework/modules/news/components/home-section/types.ts
A	src/framework/modules/news/home-section.ts
A	src/framework/modules/news/hooks/home-news.ts
A	src/framework/modules/news/hooks/index.ts
M	src/framework/modules/news/index.ts
M	src/framework/modules/news/module-config.ts
M	src/framework/modules/news/notif-handler.ts
M	src/framework/modules/news/rights.ts
M	src/framework/modules/news/screens/details/screen.tsx
M	src/framework/modules/news/service/adapters.ts
M	src/framework/modules/schoolbook/components/SchoolbookWordDetailsCard.tsx
M	src/framework/modules/schoolbook/notif-handler.ts
M	src/framework/modules/scrapbook/notif-handler.ts
M	src/framework/modules/support/screens/create-ticket/screen.tsx
M	src/framework/modules/timeline/components/notification-top-info.tsx
M	src/framework/modules/timeline/components/notification/component.tsx
M	src/framework/modules/timeline/components/timeline-flash-message/timeline-flash-message.tsx
M	src/framework/modules/timeline/components/timeline-flash-message/types.ts
M	src/framework/modules/timeline/index.tsx
M	src/framework/modules/timeline/module-config.ts
M	src/framework/modules/timeline/navigation/navigator.tsx
D	src/framework/modules/timeline/reducer/notifications.ts
D	src/framework/modules/timeline/screens/timeline-filters-screen.tsx
M	src/framework/modules/timeline/screens/timeline-screen.tsx
M	src/framework/modules/user/index.ts
M	src/framework/modules/user/navigation/index.ts
M	src/framework/modules/user/navigation/navigator.tsx
M	src/framework/modules/user/rights.ts
M	src/framework/modules/user/screens/PushNotifsItemsListScreen.tsx
M	src/framework/modules/user/screens/PushNotifsTopicsListScreen.tsx
M	src/framework/modules/user/screens/home/screen.tsx
M	src/framework/modules/user/screens/lang/styles.ts
M	src/framework/modules/user/screens/legal-notice/screen.tsx
M	src/framework/modules/user/screens/profile/edit-moodmotto/index.ts
M	src/framework/modules/user/screens/profile/edit-moodmotto/screen.tsx
M	src/framework/modules/user/screens/profile/screen.tsx
M	src/framework/modules/user/screens/profile/styles.ts
A	src/framework/modules/user/screens/theme/index.ts
A	src/framework/modules/user/screens/theme/screen.tsx
A	src/framework/modules/user/screens/theme/styles.ts
A	src/framework/modules/user/screens/theme/types.ts
M	src/framework/modules/user/storage.ts
M	src/framework/modules/viescolaire/edt/screens/home/screen.tsx
M	src/framework/modules/viescolaire/presences/components/call-card/component.tsx
M	src/framework/modules/viescolaire/presences/components/history-event-card/variants/components.tsx
M	src/framework/modules/viescolaire/presences/notif-handler.ts
M	src/framework/modules/viescolaire/presences/rights.ts
M	src/framework/modules/viescolaire/presences/screens/call-list/screen.tsx
M	src/framework/modules/viescolaire/presences/screens/declare-absence/screen.tsx
M	src/framework/modules/viescolaire/presences/screens/event-list/screen.tsx
D	src/framework/modules/widgets/cantine/components/MenuCard/component.tsx
D	src/framework/modules/widgets/cantine/components/MenuCard/index.ts
D	src/framework/modules/widgets/cantine/components/MenuCard/styles.ts
D	src/framework/modules/widgets/cantine/components/MenuCard/types.ts
A	src/framework/modules/widgets/cantine/components/day-swipe-cell/component.tsx
A	src/framework/modules/widgets/cantine/components/day-swipe-cell/context.ts
A	src/framework/modules/widgets/cantine/components/day-swipe-cell/index.ts
A	src/framework/modules/widgets/cantine/components/day-swipe-cell/types.ts
A	src/framework/modules/widgets/cantine/components/home-widget/component.tsx
A	src/framework/modules/widgets/cantine/components/home-widget/index.ts
A	src/framework/modules/widgets/cantine/components/home-widget/styles.ts
A	src/framework/modules/widgets/cantine/components/menu/index.ts
A	src/framework/modules/widgets/cantine/components/menu/item-labels/component.tsx
A	src/framework/modules/widgets/cantine/components/menu/item-labels/index.ts
A	src/framework/modules/widgets/cantine/components/menu/item-labels/styles.ts
A	src/framework/modules/widgets/cantine/components/menu/item-labels/types.ts
A	src/framework/modules/widgets/cantine/components/menu/item-row/component.tsx
A	src/framework/modules/widgets/cantine/components/menu/item-row/index.ts
A	src/framework/modules/widgets/cantine/components/menu/item-row/styles.ts
A	src/framework/modules/widgets/cantine/components/menu/item-row/types.ts
A	src/framework/modules/widgets/cantine/components/menu/legend/component.tsx
A	src/framework/modules/widgets/cantine/components/menu/legend/index.ts
A	src/framework/modules/widgets/cantine/components/menu/legend/styles.ts
A	src/framework/modules/widgets/cantine/components/menu/steps/component.tsx
A	src/framework/modules/widgets/cantine/components/menu/steps/index.ts
A	src/framework/modules/widgets/cantine/components/menu/steps/placeholder.tsx
A	src/framework/modules/widgets/cantine/components/menu/steps/styles.ts
A	src/framework/modules/widgets/cantine/components/menu/steps/types.ts
A	src/framework/modules/widgets/cantine/home-widget.tsx
A	src/framework/modules/widgets/cantine/hooks/day-swipe.ts
A	src/framework/modules/widgets/cantine/hooks/menu.ts
A	src/framework/modules/widgets/cantine/hooks/structure.ts
M	src/framework/modules/widgets/cantine/index.ts
A	src/framework/modules/widgets/cantine/model/allergens.ts
A	src/framework/modules/widgets/cantine/model/categories.ts
M	src/framework/modules/widgets/cantine/module-config.ts
D	src/framework/modules/widgets/cantine/reducer/index.ts
M	src/framework/modules/widgets/cantine/screens/home/screen.tsx
M	src/framework/modules/widgets/cantine/screens/home/styles.ts
M	src/framework/modules/widgets/cantine/screens/home/types.ts
A	src/framework/modules/widgets/cantine/service/index.ts
A	src/framework/modules/widgets/cantine/storage.ts
A	src/framework/modules/widgets/cantine/store.ts
A	src/framework/modules/widgets/cantine/thunks.ts
A	src/framework/modules/widgets/carnet-de-board/actions/index.ts
A	src/framework/modules/widgets/carnet-de-board/components/detail-list/component.tsx
A	src/framework/modules/widgets/carnet-de-board/components/detail-list/index.ts
A	src/framework/modules/widgets/carnet-de-board/components/detail-list/styles.ts
A	src/framework/modules/widgets/carnet-de-board/components/detail-list/types.ts
A	src/framework/modules/widgets/carnet-de-board/components/home-widget/component.tsx
A	src/framework/modules/widgets/carnet-de-board/components/home-widget/index.ts
A	src/framework/modules/widgets/carnet-de-board/components/home-widget/placeholder.tsx
A	src/framework/modules/widgets/carnet-de-board/components/home-widget/section-card.tsx
A	src/framework/modules/widgets/carnet-de-board/components/home-widget/sections.ts
A	src/framework/modules/widgets/carnet-de-board/components/home-widget/styles.ts
A	src/framework/modules/widgets/carnet-de-board/components/home-widget/types.ts
A	src/framework/modules/widgets/carnet-de-board/components/pronote-button/component.tsx
A	src/framework/modules/widgets/carnet-de-board/components/pronote-button/index.ts
A	src/framework/modules/widgets/carnet-de-board/components/pronote-button/styles.ts
A	src/framework/modules/widgets/carnet-de-board/components/pronote-button/types.ts
A	src/framework/modules/widgets/carnet-de-board/components/section-card/component.tsx
A	src/framework/modules/widgets/carnet-de-board/components/section-card/index.ts
A	src/framework/modules/widgets/carnet-de-board/components/section-card/styles.ts
A	src/framework/modules/widgets/carnet-de-board/components/section-card/types.ts
A	src/framework/modules/widgets/carnet-de-board/components/section-placeholder/component.tsx
A	src/framework/modules/widgets/carnet-de-board/components/section-placeholder/index.ts
A	src/framework/modules/widgets/carnet-de-board/components/section-placeholder/styles.ts
A	src/framework/modules/widgets/carnet-de-board/components/section-placeholder/types.ts
A	src/framework/modules/widgets/carnet-de-board/home-widget.ts
A	src/framework/modules/widgets/carnet-de-board/hooks/carnet-de-bord.ts
A	src/framework/modules/widgets/carnet-de-board/hooks/index.ts
M	src/framework/modules/widgets/carnet-de-board/index.ts
M	src/framework/modules/widgets/carnet-de-board/model/carnet-de-bord.ts
A	src/framework/modules/widgets/carnet-de-board/model/child.ts
A	src/framework/modules/widgets/carnet-de-board/model/detail-items.ts
A	src/framework/modules/widgets/carnet-de-board/model/index.ts
A	src/framework/modules/widgets/carnet-de-board/model/screen-sections.ts
A	src/framework/modules/widgets/carnet-de-board/model/sections.ts
A	src/framework/modules/widgets/carnet-de-board/model/summary.ts
M	src/framework/modules/widgets/carnet-de-board/navigation/index.ts
M	src/framework/modules/widgets/carnet-de-board/navigation/navigator.tsx
M	src/framework/modules/widgets/carnet-de-board/reducer/carnet-de-bord.ts
D	src/framework/modules/widgets/carnet-de-board/screens/carnet-de-bord-details.tsx
D	src/framework/modules/widgets/carnet-de-board/screens/carnet-de-bord.tsx
A	src/framework/modules/widgets/carnet-de-board/screens/details/index.ts
A	src/framework/modules/widgets/carnet-de-board/screens/details/screen.tsx
A	src/framework/modules/widgets/carnet-de-board/screens/details/styles.ts
A	src/framework/modules/widgets/carnet-de-board/screens/details/types.ts
A	src/framework/modules/widgets/carnet-de-board/screens/home/index.ts
A	src/framework/modules/widgets/carnet-de-board/screens/home/screen.tsx
A	src/framework/modules/widgets/carnet-de-board/screens/home/styles.ts
A	src/framework/modules/widgets/carnet-de-board/screens/home/types.ts
R082	src/framework/modules/widgets/carnet-de-board/screens/carnet-de-board-modal.tsx	src/framework/modules/widgets/carnet-de-board/screens/modal.tsx
M	src/framework/modules/widgets/carnet-de-board/service/adapters.ts
M	src/framework/modules/widgets/carnet-de-board/service/carnet-de-bord.ts
M	src/framework/modules/widgets/carnet-de-board/service/types.ts
M	src/framework/modules/widgets/carnet-de-board/storage.ts
A	src/framework/modules/widgets/components/card/component.tsx
A	src/framework/modules/widgets/components/card/index.ts
A	src/framework/modules/widgets/components/card/styles.ts
A	src/framework/modules/widgets/components/card/types.ts
A	src/framework/modules/widgets/components/constants.ts
A	src/framework/modules/widgets/components/home-section/index.ts
A	src/framework/modules/widgets/components/home-section/section/component.tsx
A	src/framework/modules/widgets/components/home-section/section/index.ts
A	src/framework/modules/widgets/components/home-section/section/types.ts
A	src/framework/modules/widgets/components/message/component.tsx
A	src/framework/modules/widgets/components/message/index.ts
A	src/framework/modules/widgets/components/panel/component.tsx
A	src/framework/modules/widgets/components/panel/context.ts
A	src/framework/modules/widgets/components/panel/index.ts
A	src/framework/modules/widgets/components/panel/path.ts
A	src/framework/modules/widgets/components/panel/types.ts
A	src/framework/modules/widgets/components/types.ts
A	src/framework/modules/widgets/components/user-panel/component.tsx
A	src/framework/modules/widgets/components/user-panel/index.ts
A	src/framework/modules/widgets/components/user-panel/types.ts
A	src/framework/modules/widgets/components/user-selector/component.tsx
A	src/framework/modules/widgets/components/user-selector/index.ts
A	src/framework/modules/widgets/components/user-selector/placeholder.tsx
A	src/framework/modules/widgets/components/user-selector/styles.ts
A	src/framework/modules/widgets/components/user-selector/types.ts
A	src/framework/modules/widgets/home-section.ts
A	src/framework/modules/widgets/hooks/index.ts
A	src/framework/modules/widgets/hooks/selected-child.ts
A	src/framework/modules/widgets/model/child.ts
A	src/framework/modules/widgets/model/index.ts
A	src/framework/modules/widgets/registry.ts
M	src/framework/modules/widgets/screen-time/components/BarChart/BarChart.tsx
M	src/framework/modules/widgets/screen-time/components/BarChart/styles.ts
D	src/framework/modules/widgets/screen-time/components/UsageCard/UsageCard.tsx
D	src/framework/modules/widgets/screen-time/components/UsageCard/index.ts
D	src/framework/modules/widgets/screen-time/components/UsageCard/styles.ts
M	src/framework/modules/widgets/screen-time/components/WeekPicker/component.tsx
M	src/framework/modules/widgets/screen-time/components/WeekPicker/styles.ts
M	src/framework/modules/widgets/screen-time/components/WeekPicker/types.ts
A	src/framework/modules/widgets/screen-time/components/duration/component.tsx
A	src/framework/modules/widgets/screen-time/components/duration/index.ts
A	src/framework/modules/widgets/screen-time/components/duration/styles.ts
A	src/framework/modules/widgets/screen-time/components/duration/types.ts
A	src/framework/modules/widgets/screen-time/components/home-widget/component.tsx
A	src/framework/modules/widgets/screen-time/components/home-widget/index.ts
A	src/framework/modules/widgets/screen-time/components/home-widget/styles.ts
A	src/framework/modules/widgets/screen-time/components/message/component.tsx
A	src/framework/modules/widgets/screen-time/components/message/index.ts
A	src/framework/modules/widgets/screen-time/components/message/types.ts
A	src/framework/modules/widgets/screen-time/home-widget.ts
A	src/framework/modules/widgets/screen-time/hooks/screen-time.ts
M	src/framework/modules/widgets/screen-time/index.ts
A	src/framework/modules/widgets/screen-time/screens/home/child.tsx
M	src/framework/modules/widgets/screen-time/screens/home/screen.tsx
M	src/framework/modules/widgets/screen-time/screens/home/styles.ts
A	src/framework/modules/widgets/screen-time/service/index.ts
A	src/framework/modules/widgets/screen-time/storage.ts
A	src/framework/modules/widgets/screen-time/util/duration.ts
M	src/framework/modules/wiki/notif-handler.ts
M	src/framework/modules/wiki/screens/reader/styles.ts
M	src/framework/modules/workspace/notif-handler.ts
M	src/framework/modules/workspace/screens/file-list/styles.ts
A	src/framework/navigation/homeTab.ts
M	src/framework/navigation/modals/index.ts
M	src/framework/navigation/modals/navigator.tsx
M	src/framework/navigation/navBar.tsx
A	src/framework/navigation/redirection.ts
A	src/framework/navigation/tabTarget.ts
M	src/framework/util/appConf.ts
M	src/framework/util/date.ts
M	src/framework/util/htmlParser/nuggetRenderer.tsx
M	src/framework/util/moduleTool.ts
M	src/framework/util/notifications/cloudMessaging.tsx
M	src/framework/util/notifications/index.ts
M	src/framework/util/notifications/routing.ts
M	src/framework/util/redux/asyncPaged.ts
A	src/framework/util/registry.ts
R056	src/framework/modules/timeline/timeline-modules.ts	src/framework/util/timelineWorkflows.ts
M	src/ui/Attachment.tsx
M	src/ui/Loading.tsx
M	src/utils/types.ts
M	yarn.lock
```
