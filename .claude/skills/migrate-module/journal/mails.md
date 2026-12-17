# Bascule : `mails`

> Statut : **basculé** (pas testé dans l'app), le 2026-12-16 : `entries.home` (`a1900a21d`), `Module.HomeRoute` (`3620a36a2`), puis la bascule (non commitée) — mis à jour le 2026-12-16
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.

## 1. Ce que fait le module

La messagerie : lire, écrire, répondre, transférer, ranger ses mails (dossiers par défaut et dossiers personnels), avec pièces jointes et signature. Deux backends selon les droits de la session : la messagerie de l'ENT (`/conversation/…`) ou **Carbonio** (Zimbra, SOAP), choisi à chaque appel par `getMailCarbonioRight(session)` (`service/index.ts`). Détail fonctionnel : [`DOCUMENTATION.md`](../../../../src/framework/modules/mails/DOCUMENTATION.md) du module.

Entrées : **onglet** (`displayAs: TAB_MODULE`, `displayOrder: 1`), ouverture d'une notification `MESSAGERIE.SEND-MESSAGE` (seulement celles de `conversation`, pas de Carbonio), « Envoyer un message » du profil d'un utilisateur (ancien `user`, non chargé). Droit : une app `/conversation/conversation` ou `…/auth/carbonio/preauth` parmi les apps de la session. Chargé à la connexion : les visibles (destinataires possibles), en cache sur l'appareil.

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) le 2026-12-14.

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 114 | 9 369 | 2 (`home`, `details`) | 3 (`edit`, `signature`, `originalContent`) + 1 modale globale (`attachments-import`) | 3 | oui |

Navigation ancienne : 15 fichiers.

- **Modules anciens importés** : aucun depuis la bascule de `user` (2026-12-15).
  - ~~`user` : navigation vers `userRouteNames.profile`~~ : `user` est basculé, en **`CoreModule`** (`src/modules/user`, [user.md](user.md) décision 10). `mails` peut naviguer vers `user/profile` (`{ userId }`) : un `EntModule` peut dépendre d'un `CoreModule` (CONVENTIONS « Dépendances entre modules »). L'import de la façade `~/framework/modules/user/navigation` part, la route s'écrit en clair (relevé du 2026-12-16).
  - **« Envoyer un message » du profil** : `user` appelle `useUserIntent('message')` (intent `user`, `src/app/module/types.ts`), sans bouton tant qu'aucun module ne le déclare. `mails` le déclare à sa bascule (`intents.user`). L'ancien profil ouvrait `mailsRouteNames.edit` par `StackActions.push` avec `{ fromFolder: INBOX, fromTimeline: true, initialMailInfo: { to } }` (`to` : `{ displayName, id, profile, type: MailsVisibleType.USER }`), **sans `initialMailInfo.id`** (params non typés) ; et `UserCard` ne montrait le bouton que si `mailsService.visibles.get` existe, donc **jamais sur Carbonio** (`visibles.get: null`) : question 10.
- **Modules migrés, par leurs façades** : `auth` (`getSession` de `~/framework/modules/auth/redux/reducer` dans 3 `mapStateToProps`, `modal-import`, `service/index.ts`, `service/carbonio-helpers.ts`, 21 fois dans `service/api/carbonio.ts` ; `actions as authActions` de `~/framework/modules/auth/redux/actions` dans `carbonio.ts` pour enregistrer le jeton et l'utilisateur Carbonio ; types `AuthActiveAccount`, `AccountType` dans 12 fichiers) ; `media` (`toURISource` de `~/framework/modules/media`, `util.ts`) ; `workspace` (type `IWorkspaceUploadParams`, `modal-import/types.ts`).
- **Mécanismes de l'ancienne navigation** :
  - **modale globale** `ModalsRouteNames.AttachmentsImport` (`~/framework/navigation/modals`) : l'écran est celui du module (`components/attachments/modal-import/`), déclaré par le navigateur des modales globales du framework (`src/framework/navigation/modals/index.ts`, `navigator.tsx`). **Condition d'arrêt** (question 2) ;
  - `setModalModeForRoutes` (`hideTabBarAndroid`) : part avec le navigateur ;
  - `setParams({ tabBarVisible })` (écran liste, mode sélection) : lu par `hideTabBarAndroid`, plus branché. **Cas non couvert** (question 6) ;
  - `computeTabRouteName`, `TabActions.jumpTo`, `handleNotificationNavigationAction` (`notif-handler.ts`) : geste 19.
- **Importeurs** (revérifiés le 2026-12-16) :
  - ~~ancien `user`~~ : basculé, il n'importe plus rien de `mails` (intent `user`). **Plus de façade** : `navigation/index.ts` est supprimé avec `navigator.tsx` (geste 4), personne ne lit `mailsRouteNames`.
  - framework : `src/framework/navigation/modals/index.ts` et `navigator.tsx` (l'écran `modal-import` et son type) : à retirer avec la modale globale (question 2).
  - `src/app/override/modules.ts` (ancien registre des marques, **fichier overridé**) : `require` du module, comme pour les autres modules basculés ; rien à toucher.
  - `src/app/test/bmodule.tsx` : module de test qui **tient la place de l'onglet des mails** (« Là c'est les mails », `testId: 'tabbar-mails'`, icônes `ui-mails-fill` / `ui-mails`), listé dans `src/app/config/tabs.ts` en 1D et en 2D (question 4).
  - `src/app/navigation/types.ts` (`mails: undefined`), `src/app/theme/*` (couleurs `mails`) : sans lien avec la bascule.
- **Composants du framework** : `BottomSheetModal` (liste, détail, pièces jointes, `move-bottom-sheet`, `input-bottom-sheet`), `PopupMenu` et `NavBarAction` (en-têtes), `HeaderBackButton` (détail), `PageView` (détail, contenu original, signature), `HtmlContentView` (contenu original : images non ouvrables, [later.md](later.md)), `RichEditorViewer`, `RichEditorForm`, `SwipeableList`, `ContentLoader`, `media-deprecated` (`attachments/thumbnail`). Marchent dans la nouvelle navigation, sauf les en-têtes (geste 8).

## 3. Comportements à conserver

Profils : un enseignant ou un parent sur la messagerie de l'ENT (droits de rappel et « ne pas répondre » si possible) ; un compte **Carbonio** (`lyceeconnecte`) pour les écarts de backend. Il faut des mails dans plusieurs dossiers, dont un dossier personnel, un brouillon et un mail avec pièce jointe. **Aucun flow Maestro** pour le module.

`testID` du module : `tabbar-mails` (onglet), `mails-header-folders`, `mails-header-new` (en-tête de la liste), `message-read-content` (contenu original). Ils ne changent pas.

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | Onglet « Messagerie » (`tabbar-mails`) : boîte de réception, titre du dossier ; bouton dossiers (`mails-header-folders`) ouvre la sheet des dossiers (compteurs de non lus, brouillons), choisir un dossier change la liste et le titre ; pages suivantes en bas de liste ; tirer pour rafraîchir | `mails-01-liste.yaml` (proposé) | | |
| 2 | Quitter l'onglet puis y revenir : retour à la boîte de réception, recherche vidée, liste en haut ; appui sur l'onglet déjà ouvert : liste remontée en haut | recette manuelle | | |
| 3 | Mode sélection (menu « … » → Sélectionner, ou appui long) : en-tête masqué, barre d'onglets masquée (**après la bascule : reste visible**, décision 2), barre d'actions en bas (lu / non lu, déplacer, corbeille, supprimer, restaurer) ; quitter l'écran en mode sélection : retour au mode normal (décision 2) ; mode recherche : en-tête masqué, champ de recherche | recette manuelle | | |
| 4 | Ouvrir un mail : détail (sujet, expéditeur, destinataires, date, corps, pièces jointes, historique) ; retour : la liste du même dossier ; actions de l'en-tête (répondre, répondre à tous, transférer, menu) ; marquer non lu, mettre à la corbeille ou déplacer depuis le détail : retour à la liste, mise à jour sans rechargement | `mails-02-detail.yaml` (proposé, lecture seule) | | |
| 5 | Nouveau message (`mails-header-new`) : destinataires (visibles, recherche), sujet, corps, signature insérée ; envoyer : retour à la liste, toast ; fermer avec du contenu : brouillon enregistré (toast) ; fermer sans contenu : brouillon supprimé ; supprimer le brouillon (menu) | recette manuelle (envoi réel) | | |
| 6 | Pièces jointes d'un brouillon : « Ajouter » ouvre la sheet (appareil photo, galerie, documents), puis l'écran d'import (progression, erreur par fichier) ; revenir à l'édition **sans** déclencher l'enregistrement du brouillon ; les pièces apparaissent ; les retirer | recette manuelle | | |
| 7 | Ouvrir un brouillon depuis « Brouillons » : édition (pas le détail), après la fermeture de la sheet | recette manuelle | | |
| 8 | Signature (menu « … » de la liste) : interrupteur et texte, ✓ actif seulement si changé, enregistrer : retour, toast ; insérée dans un nouveau message (messagerie de l'ENT seulement) | recette manuelle | | |
| 9 | Contenu original (lien dans le détail, si le backend l'a) : modale avec le contenu HTML (`message-read-content`) | recette manuelle | | |
| 10 | Notification push `MESSAGERIE.SEND-MESSAGE` (mail de `conversation`) : ouvre le détail dans l'onglet des mails, au-dessus de la liste ; retour : la liste. Une notification Carbonio n'est pas ouverte par le module | recette manuelle (push réelle, ou construite comme pour `scrapbook`) | | |
| 11 | Toucher le nom de l'expéditeur : profil de l'utilisateur (sauf compte externe) | recette manuelle — dépend de la question 3 | | |
| 12 | Carbonio : liste, détail (images du corps affichées, bandeau « ouvrir dans le web »), envoi avec indicateur bloquant, pièces jointes | recette manuelle (compte Carbonio) | | |

Le plus facile à oublier : 2 (retour à la boîte de réception en changeant d'onglet), 3 (barre d'onglets masquée en sélection), 5 (enregistrement du brouillon à la fermeture, par `beforeRemove`), 6 (l'import ne déclenche pas l'enregistrement du brouillon), 7.

## 4. Dans la bascule

- **Config** (gestes 1, 2, 3) : `module-config.ts` supprimé ; `index.ts` en `export default new EntModule({ name: 'mails', scope: ['conversation', 'userbook', 'communication'], matchEntcoreApp: 'Messagerie', entTrackingName: 'Conversation', fileManager: { attachments: … }, hasRight, entries: { home: { route: 'mails', tab } }, intents, modals, screens, sessionEffect })` (entrée `home`, décision 11).
  - `hasRight(session)` : même règle que l'ancienne, vérifiée le 2026-12-16. L'ancien `hasRight` recevait les apps **nommées « Messagerie »** (`getMatchingEntcoreApps`, `moduleTool.ts`) et en cherchait une à l'adresse `/conversation/conversation` ou contenant `/auth/carbonio/preauth`. Nouveau : `matchEntcoreApp: 'Messagerie'` (une app de ce nom, `isModuleAvailableForUser`) et `hasRight: session => session.rights.apps.some(app => app.name === 'Messagerie' && (adresse…))`, le nom répété pour garder le filtre. Un compte Carbonio a donc une app « Messagerie », comme avant.
  - `entries.home` : `{ route: 'mails', tab: { iconActive: 'ui-mails-fill', iconInactive: 'ui-mails', testId: 'tabbar-mails' } }` (décisions 8 et 11). Avec `matchEntcoreApp`, la tuile « Messagerie » de « Mes applis » ouvre l'onglet des mails (changement visible, décision 4). L'accueil s'ouvre sans params : `MailsListScreenNavParams | undefined`, lus par `route.params?.…` dans la liste (seul changement de son code pour cela).
  - `trackingName: 'Mails'`, `storageName`, `display*`, `testID` de la config disparaissent (le `testID` passe dans `entries.home.tab.testId`).
  - Pas de `redux` : le module n'a pas de reducer (`reducer: () => null`).
- **Navigation** (gestes 4, 5) : `navigation/navigator.tsx` et `navigation/index.ts` supprimés (plus d'importeur : pas de façade). `setModalModeForRoutes` part avec le navigateur. Routes :

  | Ancienne | Nouvelle | Écran | Présentation |
  | --- | --- | --- | --- |
  | `mails` | `mails` (décision 7) | `screens/list/` | écran (accueil, `entries.home`) |
  | `mails/details` | `mails/details` | `screens/details/` | écran |
  | `mails/edit` | `mails/edit` | `screens/edit/` | modale `fullScreenModal` |
  | `mails/signature` | `mails/signature` | `screens/signature/` | modale `fullScreenModal` |
  | `mails/details/original-content` | `mails/original-content` | `screens/details/original-content/` | modale `modal` |
  | `attachments-import` (modale globale) | `mails/attachments-import` (décision 6) | `components/attachments/modal-import/` | modale `modal` |

  Télémétrie (`trackView` découpe sur `/`) : `details/original-content` → `original-content` ; `attachments-import` passe sous `mails` ; accueil inchangé.
- **En-têtes** (gestes 6, 8) : `defineScreen` / `defineModal` avec `title` ; `computeNavBar`, `navBarOptions`, `screenOptions` / `modalScreenOptions` / `headerAction` de `~/app/navigation/util`, `NativeStackScreenProps` partent. Les `setOptions` au contenu ancien passent aux nouveaux items dans un `useLayoutEffect` (modèle : `src/modules/myapps/screens/favorites/screen.tsx`) :
  - liste : bouton dossiers à gauche (`headerLeftActions(headerAction({ …, testID: 'mails-header-folders' }))`, remplace `headerLeft` et `unstable_headerLeftItems`), nouveau message et menu « … » à droite (`headerAction` `mails-header-new`, `headerMenu` dont les entrées viennent des `PopupMenu` actuels) ; titre du dossier par `setOptions({ title })` (déjà le cas) ; `headerShown`, `statusBarStyle` gardés ;
  - détail : bouton répondre et menu (sans répondre si `noReply`), ou menu seul (corbeille, message rappelé) ; répondre à tous et transférer sont dans le menu, comme avant ; le **bouton retour personnalisé** (`HeaderBackButton` qui fait `navigate(home, { from }, { pop: true })`, ou `goBack()` depuis une notification) est retiré au profit du retour natif : la liste relit déjà ses dossiers au focus et garde son dossier, le geste de retour faisait déjà un simple `goBack`. À relire ;
  - édition : envoyer et menu ; signature : ✓ ; import : indicateur de chargement (`headerCustom`).
  - Les entrées de `headerMenu` sont repérées par leur `testID` (unique sur l'écran) : les menus du module n'en ont pas, un `testID` par entrée est ajouté (`mails-…`), sans toucher aux `testID` existants. Convertisseur `MenuAction` → `menuAction` local, comme `workspace` (`toHeaderMenuAction`) ; ligne dans [later.md](later.md) (candidat au framework).
- **Écrans** (gestes 6, 7, 18) : les trois écrans en `connect(() => ({ session: getSession() }))` passent en `withSession<StaticScreenProps<Params>>(connect((_, { session }) => ({ session }))(…))` + `displayName` ; `signature`, `original-content` et `modal-import` (qui lit `getSession()`) en `withSession` ou `useNavigation()` selon ce qu'ils lisent. `props.navigation` → `useNavigation()` ; `useMailsEditController({ navigation, route })` garde sa signature (types de `navigation` et `route` en nouveaux types). Écran liste : `getParent<BottomTabNavigationProp<NavigationTabParams>>` (ancien type de `~/app/navigation/types`) → `getParent()` sans l'ancien type (l'écoute de `tabPress` et de l'état des onglets marche : la pile de l'onglet a les onglets pour parent). Risque de référence circulaire (CONVENTIONS « Session dans un écran ») : `renderContent` du détail et de la liste sont des `useCallback` qui dépendent de `navigation` ; parade si `tsc` le signale : composant de rendu, ou type de retour écrit.
- **Retours d'une modale vers la liste** : l'édition revient à la liste par `navigate('mails', { from, reload… }, { pop: true })` (envoi, brouillon supprimé, destinataires inactifs, aller aux brouillons). **Ne marche plus** depuis une modale : `const target = getTarget('mails', [{ name: Module.HomeRoute, params: { from, reload… } }]); if (target) navigation.redirect(...target);` (`useModuleTarget`, décisions 1 et 10), même depuis un autre onglet. Le détail (un écran de la pile de l'onglet, pas une modale) garde ses `navigate('mails', …, { pop: true })` : ils marchent.
- **Profil de l'expéditeur** (détail) : `navigate(userRouteNames.profile, …)` → `navigate('user/profile', { userId })`, sans la façade de l'ancien `user`.
- **Intent `user`** (`intents.ts`) : `{ action: 'message', getRoutes: users => [{ name: 'mails/edit', params: { fromFolder: MailsDefaultFolders.INBOX, fromTimeline: true, initialMailInfo: { to } } }] }`, `to` construit comme l'ancien profil (`profile: user.type`, `type: MailsVisibleType.USER`). `useUserIntent` pousse la modale par `pushInTab` (au-dessus de l'onglet courant, comme l'ancien `StackActions.push`) ; `fromTimeline` fait revenir l'envoi au profil (`goBack`). Condition `isAvailable: session => !getMailCarbonioRight(session)` (décision 5). `initialMailInfo.id` devient **facultatif** dans `MailsEditScreenNavParams` : l'ancien profil ne le donnait pas, et l'édition le lit déjà avec `?.` (`inReplyTo: initialMailInfo?.id ?? undefined`).
- **dev/comm `6ef4214de`** (IMPULS-6704, bouton « nouveau message » qui prenait les appuis du menu sur Android) : corrige l'ancien en-tête de la liste (`NavBarAction` au lieu de `headerAction`). Sans objet après la bascule, qui remplace cet en-tête par `headerRightActions` ; à jouer sur Android (recette 1). La partie `navbar-action` du framework n'est pas portée (ancienne navigation, D17 de [theme.md](theme.md)).
- **Mode sélection** : `setParams({ tabBarVisible })` retiré, la barre d'onglets reste visible ; sortie du mode sélection quand l'écran perd le focus (décision 2).
- **`useConfirmRemove`** (geste 10) : `usePreventBack` de `modal-import` → `useConfirmRemove(showAlert, { title, text, onConfirm })`. L'enregistrement du brouillon de l'édition par `navigation.addListener('beforeRemove', …)` reste tel quel ; sa sortie vers l'import compare la route à `ModalsRouteNames.AttachmentsImport` : devient `'mails/attachments-import'`.
- **Modale d'import** : sa fonction `onImportAttachmentsResult` passe dans les params (non sérialisable) ; gardée avec `ToDo(mails-migration)`, au backlog (`navigateAsync` + `useScreenPromise`, modèle `src/modules/media/screens/file-import/`).
- **Notifications** (geste 19) : `intents.ts`, `notificationIntent({ type: 'MESSAGERIE', eventType: 'SEND-MESSAGE', getRoutes })` : `undefined` si l'URI ne contient pas `conversation`, sinon `[{ name: 'mails/details', params: { fromTimeline: true, id } }]` (en `'redirect'`, l'accueil du module est en dessous : comme l'ancien `jumpTo` avec `initial: false`). Sans `fromFolder`, comme l'ancien handler : il devient facultatif dans les params du détail et de l'édition (décision 9). `notif-handler.ts` supprimé.
- **Session** (gestes 12, 14) : `callAtLogin(reloadVisibles)` → `sessionEffect` qui appelle `reloadVisibles()` (non bloquant, comme avant). Imports d'`auth` : `getSession` → `~/modules/auth/store/accounts` ; types → `~/modules/auth/model` ; `authActions.setCarbonioToken` / `setCarbonioUserInfos` (`carbonio.ts`, par `getStore().dispatch`) → `useAccountsStore.getState().setCarbonioToken` / `setCarbonioUserInfos`, ce que font déjà les actions de la façade.
- **Storage** (geste 13) : `Storage.device` (namespace `mails`, clés `visibles`, `lastcalltimestamp`) sans migration : rien à déclarer, clés inchangées.
- **Registre et onglets** (gestes 17, 3) : `mails` dans `src/app/config/modules.ts` ; `src/app/config/tabs.ts` : `mails` remplace `bmodule` (décision 8).
- **Fichiers hors du module** : `src/app/config/tabs.ts`, `src/framework/navigation/modals/index.ts`, `src/framework/navigation/modals/navigator.tsx` (3, à la limite de [BASCULE.md](../BASCULE.md)), plus le registre. Les évolutions du framework partent avant, en deux commits à part : l'entrée `home` (décision 11), puis `Module.HomeRoute`, la règle du premier écran de `redirectToTab` et `isAvailable` sur l'intent `user` (décisions 5 et 10).
- `ToDo(mails-migration)` : fonction dans les params de l'import, imports gardés du code de `workspace` (type, un `EntModule` : [later.md](later.md), « Envoi vers l'Espace documentaire ») et de `media` (façade).

### Fait (commit 3), choix à relire

- **En-têtes** : icônes iOS en SF Symbols (`line.3.horizontal`, `square.and.pencil`, `ellipsis`, `arrowshape.turn.up.left`, `paperplane`, `checkmark`), icônes Android inchangées. Libellés (lecteurs d'écran) : pas de clé pour le bouton des dossiers (le nom du dossier affiché, `ToDo`) ni pour « nouveau message » (`conversation-newmail-newmessage`, clé de l'ancien module `conversation`, `ToDo`) ; menus `common-edit`, envoyer `common-send`, ✓ `common-save`, répondre `mails-details-reply`. Titre de la liste par défaut `mails-list-inbox`, puis celui du dossier par `setOptions` (inchangé). Détail sans titre : `headerTitle: () => ''`.
- **`testID` ajoutés** (aucun existant changé) : `mails-list-menu` et ses entrées `mails-list-menu-select` / `-search` / `-signature` / `-renamefolder` / `-deletefolder` ; `mails-details-reply`, `mails-details-menu` et ses entrées `mails-details-menu-<id>` (`reply`, `replyAll`, `forward`, `recall`, `markUnread`, `move`, `removeFromFolder`, `restore`, `delete`) ; `mails-edit-send`, `mails-edit-menu` et `mails-edit-menu-noreply` / `-savedraft` / `-deletedraft` ; `mails-signature-save` ; `mails-attachments-import-validate`.
- **Mode sélection** (décision 2) : sortie à la perte du focus par la fonction de nettoyage d'un `useFocusEffect`, qui lit `onDisableSelectMode` dans une ref (sinon le nettoyage tournerait à chaque changement de la sélection).
- **Édition, « Enregistrer le brouillon »** (menu) : l'enregistrement passe par `onSendDraft()` puis la redirection vers les brouillons ; une ref (`isDraftSavedOnLeaveRef`) fait sortir l'écoute de `beforeRemove` sans `preventDefault` (une sortie empêchée abandonne `redirect`), le toast « brouillon enregistré » s'affiche après 100 ms. Envoi et suppression avaient déjà leur ref. Effet de bord : si `onSendDraft` échoue, plus d'enregistrement de secours à la sortie (backlog 25).
- **Session** : `withSession` rend la session obligatoire dans la liste et le détail ; les `props.session?.` / `session!` y disparaissent (le bug 19 tombe). L'édition en garde quelques-uns (inoffensifs, assainissement).
- **Params** : les params des écrans sont des `type` et non des `interface` (contrainte `Record<string, unknown>` de `StaticScreenProps`) ; la signature s'ouvre sans params (`StaticScreenProps<undefined>`, `signature/types.ts` supprimé). Modale d'import : `uploadParams` et `redirectTo`, jamais donnés ni lus, retirés ; `files` facultatif (jamais donné). Le composant des pièces jointes vérifie le brouillon avant d'ouvrir l'import (même garde qu'à l'ouverture de sa sheet : le type l'exige).
- **Détail** : `fromTimeline` n'est plus lu (le retour personnalisé est retiré). « Retirer du dossier » sans dossier (notification) : `fromFolder === undefined ||` écrit explicitement, même résultat qu'avant (bug 18, `ToDo`).
- **Retour en haut de la liste** (relecture du développeur) : `SwipeableList` utilisait `scrollToTop`, absent de la ref de `react-native-swipe-list-view` v4. Corrigé à part (`4dcca9d5f`) ; la liste passe `listViewRef={listRef}` et appelle `scrollToOffset({ offset: 0 })` (changement de dossier, appui sur l'onglet, retour à la boîte de réception).
- **Hors du module** : `ModalsRouteNames.AttachmentsImport` et son écran retirés de `src/framework/navigation/modals/` (`setCrossIconBlackForRoutes` parti avec).

## 5. Hors de la bascule

### Backlog

| # | Point | Sujet |
| --- | --- | --- |
| 1 | 3 écrans en `connect(` pour la seule session (depuis la bascule : `withSession` + `connect(mapStateToProps)`) | `connect` |
| 2 | `service/api/carbonio.ts` lit `getSession()` 21 fois et dispatch dans le store Redux pour écrire dans zustand ; `service/index.ts` choisit le backend à chaque accès par `getSession()` : la session devrait être passée (CONVENTIONS « Structure », session en paramètre) | `structure` |
| 3 | Pas de `model/` séparé des types d'API (`model/index.ts` mêle les deux, avec 7 erreurs `tsc` : doublons d'interfaces TS2300, TS2687, TS2717) ; pas d'`actions.ts`, pas d'`adapter` testé pour la messagerie de l'ENT (`service/adapters/mails.ts`) ; `util.ts` mêle règles (`addHtmlReply`, `separateContentAndHistory`…) et utilitaires | `structure` |
| 4 | `rights.ts` : trois droits lus dans `authorizedActions` ; à passer en règles pures de `model/business.ts` | `structure` / `droits` |
| 5 | Écran liste de 1 295 lignes, détail de 851, contrôleur de l'édition de 685 : à découper (composants, hooks) | `structure` |
| 6 | `onImportAttachmentsResult` dans les params de la modale d'import (fonction non sérialisable) : `navigateAsync` + `useScreenPromise` | `ui` |
| 7 | La modale d'import (`modal-import`, 407 lignes) recopie l'importateur de `media` (`media/file-import`) : réutiliser celui-ci avec un envoi vers le brouillon ? ([later.md](later.md), ligne `workspace`) | `ui` / `structure` |
| 8 | Sheets `BottomSheetModal` (dossiers, déplacer, saisie d'un nom de dossier, ajout de pièce jointe) → `formSheet` ; plusieurs `setTimeout` pour enchaîner fermeture de sheet et navigation (`MODAL_DISMISS_DELAY`, 160 ms pour ouvrir un brouillon) | `ui` |
| 9 | Écran liste : écoute de `tabPress` et de l'état du navigateur d'onglets à la main pour remonter en haut et revenir à la boîte de réception ; `useScrollToTop` et un `useFocusEffect` / `blur` feraient mieux ; à revoir avec `popToTopOnBlur` des onglets (la pile de l'onglet est vidée en le quittant) | `ui` (à valider) |
| 10 | Écran liste : retour de résultats par les params (`idMailToRemove`, `idMailToRecall`, `idMailToMarkUnread`, `reload`, `from`) relus au focus, puis remis à `undefined` : à remplacer par un état partagé ou des résultats de `navigateAsync` (INTENT, « écrans qui renvoient des valeurs ») | `ui` / `structure` |
| 11 | `PageView` (détail, contenu original, signature) | `dette` |
| 12 | `HtmlContentView` du contenu original : images non ouvrables ([later.md](later.md)) ; `RichEditorViewer` à la place | `dette` |
| 13 | `media-deprecated` dans `attachments/thumbnail` | `dette` |
| 14 | `moment` (`util.ts`, détail, aperçu) | `temporal` |
| 15 | Styles en ligne et `StyleSheet` dans les écrans (ex. `suppContainerStyle` des pièces jointes, `useSafeAreaInsets` de l'édition), `stylesFolders` importé d'un autre composant | `styles` |
| 16 | `useCallback` / `useMemo` incomplets (détail : `loadData`, `onReply`… ; liste) | `performance` |
| 17 | 37 erreurs `tsc` dans le module après la bascule (`model/index.ts` 7, `carbonio.ts` 9 TS18048, `storage.ts` 3, composants 14, écrans 4), 30 erreurs ESLint (79 avant) | `erreurs` |
| 18 | **Bug** : un mail ouvert depuis une notification n'a pas de `fromFolder` : le menu du détail propose « Retirer du dossier » (`removeFromFolder` vrai quand `fromFolder` n'est pas un dossier par défaut) pour un mail de la boîte de réception | `dette` (selon la question 7) |
| 19 | ~~**Bug** : `canRecall` appelle `getRecallMessageRight(props.session!)` alors que `session` est optionnelle dans les props~~ : tombé à la bascule (`withSession`, session obligatoire) | `dette` |
| 20 | Commentaires morts (`headerStyle` commenté dans `modal-import`), faute « mils tab » | `dette` |
| 21 | `isServiceMethodAvailable` et les méthodes `null` du service pour dire « pas disponible sur ce backend » : à typer (capacités du backend) plutôt que de tester des fonctions | `structure` |
| 22 | `components/attachments/component.tsx` navigue lui-même vers la modale d'import (`useNavigation() as any`) : un composant d'interface qui navigue (CONVENTIONS « Trois types de composants ») ; l'événement devrait remonter à l'écran d'édition | `structure` / `ui` |
| 23 | Détail : `navigate(edit, …, { pop: true })` vers une modale (`pop` sans effet) ; `navigate('mails', …, { pop: true })` pour revenir à la liste après une action : `popTo` / résultats (point 10) | `ui` |
| 24 | Édition : l'écoute de `beforeRemove` compare la route de destination à celle de la modale d'import pour ne pas enregistrer le brouillon ; ouvrir une modale au-dessus ne retire pas l'édition, la comparaison est sans doute inutile. `usePreventRemove` / `useConfirmRemove` à étudier pour l'enregistrement à la fermeture | `ui` (à valider) |
| 25 | Édition, « Enregistrer le brouillon » (menu) : depuis la bascule, l'écoute de `beforeRemove` ne réenregistre plus à la sortie (ref `isDraftSavedOnLeaveRef`, pour que `redirect` aboutisse) ; si `onSendDraft` échoue, rien ne rattrape. Le toast de succès s'affiche après la redirection (`setTimeout` de 100 ms), même en cas d'échec | `ui` / `dette` |
| 26 | Clés i18n du module manquantes pour les libellés des boutons d'en-tête : dossiers (le nom du dossier en attendant), nouveau message (`conversation-newmail-newmessage`, clé de l'ancien `conversation`) ; `ToDo(mails-migration)` | `i18n` |
| 27 | Détail : `fromTimeline` n'est plus lu depuis que le retour personnalisé est retiré ; à retirer des params (notification) ou à réutiliser | `dette` |
| 28 | Liste : le mode recherche masque encore le header sous sa propre barre (`renderTopMode`, hauteur calculée avec la zone sûre du haut) ; candidat à la barre de recherche native du header (`headerSearchBarOptions`) | `ui` |

### Noté, non traité

- L'ancien `user` importe `mailsService` et `isServiceMethodAvailable` (carte de profil) et `mailsRouteNames` (profil) : façade pour `mailsRouteNames` ; le reste est du code, inchangé.
- `src/app/override/modules.ts` (fichier overridé) garde le `require` du module, comme pour les modules déjà basculés.
- Le convertisseur `MenuAction` → `menuAction` sera le deuxième, après `workspace` : candidat au framework ([later.md](later.md)).
- Retour d'une modale vers un écran d'onglet par `navigate(…, { pop: true })` : même problème dans `blog` (`create-post`, `referrer`) ([later.md](later.md)).

## 6. Décisions

1. **Retour de l'édition vers la liste par `navigation.redirect`** (2026-12-15, développeur ; question 5). Les changements d'écran après la création d'une ressource (envoi, brouillon enregistré ou supprimé, destinataires inactifs, aller aux brouillons) passent par `navigation.redirect(...getTarget('mails', [{ name: <accueil>, params }]))` (`useModuleTarget`), pas par `navigate(…, { pop: true })` : depuis une modale, celui-ci peut ouvrir la liste dans un autre onglet. Vérifier que la redirection mène bien à l'onglet des mails. Raison : `redirect` est fait pour cela (redirections après une création, [later.md](later.md)). Devenue une règle de [CONVENTIONS.md](../CONVENTIONS.md) (« UI », même jour).
   - À vérifier à la bascule : `getModuleTarget` rend `undefined` pour un module sans `entries.myApps` (`src/app/navigation-new/hooks/open-module.ts`), même s'il a un onglet. L'ancien `mails` n'était qu'un onglet : il lui faudra une entrée `myApps` (l'app « Messagerie » de « Mes applis » ouvrirait alors le module), sinon ni ce retour ni l'ouverture des notifications push ne marchent. À trancher avec le développeur ([later.md](later.md)).
   - Mêmes params qu'aujourd'hui (`from`, `reload`, `idMailToRemove`…) : `redirect` ne garde que les écrans dont les params donnés sont égaux (`matchesRoute`) ; dans l'onglet courant, la pile est remise à la liste avec ces params. À jouer dans l'app (recettes 4 et 5).
2. **Barre d'onglets visible en mode sélection** (2026-12-15, développeur ; question 6). **Changement de comportement** : la barre d'onglets reste affichée en mode sélection (`setParams({ tabBarVisible })` est retiré, plus rien ne le lit). Quitter l'écran en mode sélection (changer d'onglet, ouvrir un autre écran) ramène automatiquement au mode normal. Raison : pas d'évolution du framework pour masquer la barre. Noté dans [JOURNAL.md](JOURNAL.md) ; recette 3 à mettre à jour.
3. **Basculer `user` d'abord** (2026-12-15, développeur ; question 3). Le détail ouvre le profil de l'expéditeur (`userRouteNames.profile`, ancien `user` non chargé) : `mails` attend la bascule de `user` au lieu de masquer le lien. La bascule de `mails` s'arrête après le relevé. À la reprise : relire cette fiche, puis les questions 1, 2, 4 et 7.
   - **Levée le 2026-12-16** : `user` est basculé en `CoreModule` (`73cdfbdce`). Le lien devient `navigate('user/profile', { userId })`, permis par la règle « Dépendances entre modules ».
4. **Entrée « Mes applis »** (2026-12-16, développeur ; question 9). `entries.myApps: { route: <accueil> }`, en plus de l'onglet, comme `homework`. Raison : sans elle, `getModuleTarget` rend `undefined` et les notifications push des mails ne s'ouvrent pas. **Changement visible** : la tuile « Messagerie » de « Mes applis » ouvre l'onglet des mails au lieu de l'app web.
5. **« Envoyer un message » : condition sur l'intent `user`** (2026-12-16, développeur ; question 10). Évolution du framework **avant** la bascule, dans un commit à part : `UserIntent` reçoit une condition facultative (`isAvailable(session)`), lue par `hasUserIntent` / `useUserIntent`. `mails` la déclare `false` sur Carbonio (`getMailCarbonioRight`). Raison : garder le comportement de l'ancien profil, qui cachait le bouton sur Carbonio (destinataires par ids de l'ENT, que Carbonio ne prend pas).
6. **Modale d'import des pièces jointes dans le module** (2026-12-16, développeur ; question 2, option A). `mails/attachments-import` dans les `modals` du module, retirée de `src/framework/navigation/modals/index.ts` et `navigator.tsx`, comme `debug` et `splashads`. La fonction dans les params reste, avec un `ToDo(mails-migration)`. **À fusionner plus tard dans `media/file-import`** : ligne dans [later.md](later.md) (demande du développeur).
7. **Route d'accueil `mails`** (2026-12-16, développeur ; question 1, option A). Inchangée : la télémétrie de l'accueil ne change pas.
8. **Onglet : `mails` remplace `bmodule`** (2026-12-16, développeur ; question 4, option A). Dans `src/app/config/tabs.ts` (1D et 2D, même place), icônes `ui-mails-fill` / `ui-mails`, `testId: 'tabbar-mails'`. `bmodule` reste dans le registre, sans onglet.
9. **`fromFolder` facultatif** (2026-12-16, développeur ; question 7, option B). Dans les params du détail **et** de l'édition (le détail lui passe le sien) : même comportement qu'avant pour un mail ouvert par notification, le bug 18 du backlog reste à corriger en assainissement. L'intent de notification ne donne pas de `fromFolder`, comme l'ancien handler.
10. **Retour de l'édition vers la liste par `navigation.redirect('mails', params)`** (2026-12-16, développeur ; question 8, option A ; précise la décision 1). Forme « écran » de `redirect`, sans `getModuleTarget` : elle ferme la modale, revient au premier écran de l'onglet courant et, s'il s'appelle `mails`, remplace ses params (`from`, `reload`…). L'onglet courant est celui des mails chaque fois que l'édition revient à la liste (ouverte depuis la liste ou le détail) ; ouverte d'ailleurs (intent `user`), elle a `fromTimeline` et fait `goBack`. Raison : `getTarget('mails', [{ name: 'mails', params }])` empilerait la liste deux fois. Règle de [CONVENTIONS.md](../CONVENTIONS.md) (« UI ») précisée le même jour.
    - **Remise en cause le 2026-12-16** (développeur) : la redirection doit mener à l'onglet des mails même depuis un autre onglet, donc par `getModuleTarget`, dont l'API doit évoluer pour donner des params à l'accueil. Précision de CONVENTIONS retirée. Question 8 rouverte : propositions de l'agent, puis celles du développeur.
    - **Proposition du développeur, retenue le 2026-12-16** (à la place des propositions P1 à P4 de l'agent) : un symbole `ModuleHome`. Dans `getModuleTarget`, la **première** route seule peut s'appeler `ModuleHome`, avec des params ; fournie, elle est remplacée par le vrai nom de l'accueil du module ; absente, `getModuleTarget` ajoute l'accueil sans params. L'appelant n'a pas à connaître le nom de l'accueil. Une modale reste permise en dernière route. Limite acceptée : pas de params pour l'accueil de « Mes applis » (hors du rôle de `getModuleTarget`). Dans `mails` : `getTarget('mails', [{ name: ModuleHome, params: { from, reload } }])` puis `redirect`. Évolution du framework, dans le commit d'avant la bascule (avec la décision 5). Précisé le même jour par le développeur :
      - le symbole est un **membre statique de la classe `Module`** (`~/app/module`), nom proposé `Module.HomeTarget` (ouvert à un autre nom) ;
      - l'accueil d'un module : `entries.tab.route` si son onglet est affiché, sinon `entries.myApps.route` ; ni l'un ni l'autre : `undefined` et avertissement en console. Conséquence : un module dont l'onglet est affiché s'ouvre même sans `entries.myApps` (lève la ligne « `getModuleTarget` ignore les modules qui n'ont qu'un onglet » de [later.md](later.md)) ; la décision 4 reste pour la tuile de « Mes applis » ;
      - les appels existants qui redonnent l'accueil (`news`, `nabook`, `schoolbook`) passent au symbole, et `repeatsPrevious` est retiré ;
      - nom retenu : **`Module.HomeRoute`** (développeur ; `HomeTarget` se confondait avec `ModuleTarget`) ;
      - params de `Module.HomeRoute` : ceux que les routes de `tab` et de `myApps` acceptent toutes deux (en pratique la même route) ;
      - `redirectToTab` : le premier écran de l'onglet est comparé par son **nom seul** ; s'il correspond, il garde sa `key` et reçoit les params donnés (remplacés). Les écrans suivants restent comparés avec leurs params (un `blog/list` d'un autre blog est un autre écran) ;
      - résolution du symbole (développeur, d'accord) : pas de fonction publique. `run…Intents` résout `Module.HomeRoute` en mode `'navigate'` (il connaît le module et le mode) et le laisse tel quel en mode `'redirect'`, pour `getModuleTarget` ; une seule fonction interne à `~/app/module` pour les deux ;
      - fusion de `entries.myApps` et `entries.tab` : décision 11.

11. **Une entrée `home` à la place de `myApps` et `tab`** (2026-12-16, développeur ; proposé pendant la question 8). `entries.home: { route, tab? }` : `route` obligatoire, l'accueil du module, ouvert par « Mes applis », par l'onglet, par `getModuleTarget` et désigné par `Module.HomeRoute` ; `tab` facultatif, le rendu dans la barre d'onglets (`iconActive`, `iconInactive`, `testId`, `labelI18n`, `order`). Plus d'entrée « Mes applis » à déclarer : `home` et `matchEntcoreApp` suffisent pour que `myapps` associe l'app au module et ouvre son accueil. Typage : la route de `home` (comme celle de toute entrée) s'ouvre **sans params** ; des params facultatifs sont permis (`StaticScreenProps<P | undefined>`, ce que vérifie déjà `EntryRoute`, `src/app/module/types.ts`). Évolution du framework **à part, avant**, en premier commit (renommage dans les modules basculés, les modules de test, `homework` et `myapps` fusionnés, docs). La décision 4 en découle : la tuile « Messagerie » ouvre l'onglet des mails.

12. **Barre d'actions du mode sélection à la place de la barre d'onglets** (2026-12-17, développeur ; premier bug relevé après la bascule). Remplace la première moitié de la décision 2 : en mode sélection, les actions remplacent la barre d'onglets, par un hook du framework, `useTabBarReplacement(condition, élément)` (nom retenu par le développeur : le hook remplace la barre d'onglets, il ne déclare pas une barre d'onglets personnalisée ni une barre en plus) (`src/app/navigation-new/components/tab-bar-replacement/hooks.tsx`), sans reprendre l'ancienne implémentation (param `tabBarVisible` lu par l'ancienne navigation, barre en position absolue). La barre d'onglets est masquée par l'option de l'onglet (`tabBarStyle` en `display: 'none'`), seul moyen que prendront aussi les onglets natifs (`createNativeBottomTabNavigator`, Liquid Glass, prévus dans quelques mois) : une barre dessinée par la barre d'onglets (prop `tabBar`) a été écartée pour cette raison. La barre d'actions est rendue par l'écran, dans le flux, dans `TabBarReplacement`, qui reprend la taille et le style de la barre d'onglets (demande du développeur, avant Liquid Glass) : fond blanc, bordure fine et grise des thèmes 1D, ligne épaisse en dégradé des thèmes 2D (`ui-navigation-line`), hauteur de la barre d'onglets donnée par react-navigation (`useBottomTabBarHeight`, zone sûre comprise ; pas de hauteur fixe, demande du développeur). La sortie du mode sélection quand l'écran perd le focus (seconde moitié de la décision 2) est gardée. **Changement visible** : la barre d'actions prend le fond et la ligne de la barre d'onglets, plus le fond blanc et l'ombre propres à `mails`.
13. **Header du mode sélection : même header, autres items** (2026-12-17, développeur ; deuxième bug relevé après la bascule). Remplace la seconde partie de l'ancien comportement (le header masqué sous une barre de l'écran, `renderTopMode`) : en mode sélection, le header reste (même hauteur : la liste n'est pas remise en page) et seul son contenu change, par `setOptions`, dans le `useLayoutEffect` du header (titre compris, même frame que l'entrée dans le mode). À gauche, la case à cocher (partielle comprise) et son libellé « (n) Tout sélectionner », dans un item `headerCustom`, sans le fond partagé des items d'iOS 26 (`hidesSharedBackground`), avec le rôle `checkbox` et son état ; pas de titre (le nombre est dans le libellé, large) ; à droite, « Annuler » (`common-cancel`) en bouton texte. Aucune nouvelle clé i18n. `renderTopMode` ne sert plus qu'au mode recherche, qui seul masque encore le header (point 28 du backlog). **Changement visible** : le bandeau blanc avec ombre est remplacé par le header du thème. Précédent : le nombre de fichiers sélectionnés de `workspace` (`headerCustom`).

### Questions ouvertes

Les questions 3, 5, 6, 9 et 10 sont tranchées (décisions 3, 1, 2, 4 et 5). Les questions 1, 2, 4 et 7 sont tranchées le 2026-12-16 (décisions 6 à 9 ; une première réponse à la question 2, « importateur de `media` », a été retirée par le développeur). La question 8, tranchée puis rouverte le même jour, est résolue par `Module.HomeRoute` et l'entrée `home` (décisions 10 et 11). La question 2 attend la réponse sur la différence avec `media/file-import` (ci-dessous). Les questions 1, 4 et 7, puis 8 à 10 (relevé du 2026-12-16), sont posées à la reprise.

1. **Route d'accueil.** L'accueil est `screens/list/`, route ancienne `mails`.
   - A) `mails`, inchangée — télémétrie de l'accueil inchangée, comme `news`, `homework`, `workspace`.
   - B) `mails/list` — suit la règle `<module>/<dossier>` (et l'exemple de `redirect` dans `navigation-new/hooks/navigation.ts`) ; le nom de la vue change.
   - Recommandation : A.

2. **Modale d'import des pièces jointes** (`~/framework/navigation/modals`, état : absent du nouveau système). C'est un écran du module, déclaré comme modale globale par le framework.
   - A) La déclarer dans les `modals` du module (`mails/attachments-import`), et la retirer de `src/framework/navigation/modals/index.ts` et `navigator.tsx` (comme `debug` et `splashads`) — 2 fichiers hors du module.
   - B) La remplacer par l'importateur de `media` (`media/file-import`) — change l'envoi (espace documentaire au lieu du brouillon) : pas une bascule.
   - Recommandation : A.
   - Différences avec `media/file-import` (relevé du 2026-12-15, demandé par le développeur). Communs : choix des fichiers à l'ouverture, envoi de plusieurs à la fois, état par fichier (en attente, envoyé, erreur et nouvel essai), retrait d'un fichier, confirmation de sortie, bouton « Valider (n) ».
     - **Fichiers** : `mails` prend images, vidéos et documents, depuis l'appareil photo, la galerie ou les documents (`fileManager.attachments` du module) ; `media` ne prend que des images (`FILE_IMPORT_DEFAULT_CONFIG`, `allow: ['image']`).
     - **Destination** : `mails` ajoute chaque fichier au **brouillon** (`mailsService.attachments.add({ draftId }, file, session)`, messagerie de l'ENT ou Carbonio) ; `media` l'envoie dans l'**espace documentaire** (`uploadWorkspaceFile`), ou par un handler `uploadFile(file) => Promise<url>`.
     - **Résultat** : `mails` rend `{ filename, id, url }` par pièce jointe, plus la correspondance des images en ligne (`inlinePartMapping`) et la dernière liste des pièces jointes renvoyée par Carbonio (qui renumérote les pièces à chaque ajout) ; `media` rend `{ status, workspaceID?, fileUrl? }`.
     - **Retrait et abandon** : `mails` retire la pièce du brouillon (`attachments.remove`) ; `media` supprime le fichier de l'espace documentaire (`discardUploadedFiles`), et rien pour un fichier envoyé par `uploadFile`.
     - **Retour** : `mails` par une fonction dans les params (`onImportAttachmentsResult`, ancienne façon) ; `media` par `navigateAsync` + `useScreenPromise`.
     - Pour que `mails` utilise `media/file-import`, il faudrait au framework : les types de fichiers et les sources choisis par l'appelant (le cas d'usage `fileManager` du module), un handler d'envoi qui rend un résultat libre (pas seulement une URL) et un handler de retrait. Évolution de `media`, à part.

3. **Lien vers le profil de l'expéditeur** (`userRouteNames.profile`, état : ancien `user`, non chargé). Toucher le nom ne ferait rien (ou une erreur de navigation).
   - A) Masquer l'action (le nom n'est plus touchable), `ToDo(mails-migration)` + [later.md](later.md), rebranchée à la bascule de `user` — comme « Envoyer un message » de `user` (B4).
   - B) Basculer `user` d'abord — très gros, reporté.
   - Recommandation : A.

4. **Onglet.** `bmodule` (module de test) tient la place des mails dans `src/app/config/tabs.ts` (1D et 2D, 2ᵉ position), avec le même `testId` et des icônes SVG `ui-mails-fill` / `ui-mails`. L'ancien module avait des icônes de police (`messagerie-on` / `messagerie-off`), que `entries.tab` (`SvgIconName`) ne prend pas.
   - A) Remplacer `bmodule` par `mails` dans `tabs.ts` (1D et 2D), icônes `ui-mails-fill` / `ui-mails` ; `bmodule` reste dans le registre, sans onglet.
   - B) Idem, et retirer `bmodule` du registre (`src/app/config/modules.ts`).
   - Recommandation : A (la bascule ne touche pas aux modules de test).

5. **Retour de l'édition (modale) vers la liste** (`navigate('mails', params, { pop: true })`, état : framework pas sec). Depuis une modale (pile racine), react-navigation ne trouve pas la route, puis passe l'action aux navigateurs enfants, du dernier monté au premier (`useOnAction`, `@react-navigation/core` 7.25) : chaque pile d'onglet a tous les écrans, l'action peut donc ouvrir la liste dans **un autre onglet** que celui des mails. Même schéma dans `blog` (`create-post`), pas joué dans l'app.
   - A) Évolution du framework à part, avant : revenir à un écran de la pile de l'onglet courant depuis une modale, avec ses params (ex. `popToInTab(name, params)`, à côté de `pushInTab`), puis l'utiliser dans `mails` (et corriger `blog`).
   - B) Porter tel quel, avec un `ToDo(mails-migration)` et une ligne dans [later.md](later.md) ; à jouer dans l'app (marche si l'onglet des mails est le dernier monté).
   - C) Dans `mails` seulement : `goBack()` et la liste recharge au focus — les params (`idMailToRemove`, `reload`…) se perdent, le comportement change.
   - Recommandation : A (sinon un parcours principal, envoyer un mail, peut casser).

6. **Barre d'onglets masquée en mode sélection** (`setParams({ tabBarVisible })`, état : absent du nouveau système). La liste remplace la barre d'onglets par sa barre d'actions ; plus rien ne lit ce param.
   - A) Évolution du framework à part, avant : masquer la barre d'onglets depuis un écran (ex. un hook de `navigation-new` qui pose `tabBarStyle: { display: 'none' }` sur l'onglet parent et le rétablit).
   - B) Dans `mails` : `navigation.getParent()?.setOptions({ tabBarStyle })` — doit recopier le style de base des onglets (`tabsOptions`) pour le rétablir.
   - C) Laisser la barre d'onglets visible (`ToDo`) — les deux barres se superposent.
   - Recommandation : A (avec la question 5, dans le même changement du framework).

7. **`fromFolder` d'un mail ouvert par notification.** Les params du détail l'exigent ; l'ancien handler ne le donnait pas (bug 18 du backlog).
   - A) Donner `MailsDefaultFolders.INBOX` (une notification `SEND-MESSAGE` est un mail reçu) — corrige au passage « Retirer du dossier ».
   - B) Rendre `fromFolder` facultatif dans les params — même comportement qu'avant, mais le type se propage (l'édition l'exige aussi).
   - Recommandation : A.

8. **Retour de l'édition vers la liste, avec ses params** (`getModuleTarget`, état : framework pas sec ; décision 1). `getTarget('mails', [{ name: 'mails', params: { from, reload } }])` empile `[mails, mails(params)]` : une route qui répète l'accueil n'est retirée que **sans** params (`repeatsPrevious`, `open-module.ts`), puis `redirect` vers un onglet garde la partie commune de la pile et ajoute le reste (`redirectToTab`). La liste serait ouverte deux fois. Et sans `entries.myApps`, `getModuleTarget` rend `undefined` (question 9).
   - A) `navigation.redirect('mails', { from, reload… })` (forme « écran » de `redirect`) : ferme les modales, revient au premier écran de l'onglet courant et, s'il s'appelle `mails`, **remplace ses params** (`navigate` vers la route affichée, `StackRouter` 7). L'onglet courant est toujours celui des mails quand l'édition n'est pas ouverte d'ailleurs : liste, détail (y compris ouvert par une notification). Ouverte d'ailleurs (profil, intent `user`), elle a `fromTimeline` et fait `goBack`. Pas d'évolution du framework ; la règle de CONVENTIONS (« UI ») est précisée : `redirect(écran)` quand la modale part de l'onglet du module, `getModuleTarget` sinon.
   - B) Évolution du framework à part, avant : dans `getModuleTarget`, une première route du nom de l'accueil **remplace** l'accueil (ses params gardés), puis `redirect(...getTarget('mails', [{ name: 'mails', params }]))` comme écrit dans la décision 1.
   - Recommandation : A (même résultat dans tous les cas où l'édition revient à la liste, sans changer le framework).

9. **Entrée « Mes applis »** (`entries.myApps`, état : absente de l'ancien module, qui n'était qu'un onglet). Sans elle, `getModuleTarget` rend `undefined` : **les notifications push des mails ne s'ouvrent pas** (`push-opening.ts`), et la tuile « Messagerie » de « Mes applis » ouvre l'app web dans le navigateur (`useOpenApp`).
   - A) `entries.myApps: { route: 'mails' }`, comme `homework` (onglet et « Mes applis ») : les push s'ouvrent dans l'onglet des mails ; la tuile « Messagerie » ouvre l'onglet des mails (changement visible, à noter).
   - B) Évolution du framework à part : `getModuleTarget` accepte un module sans `myApps` qui a un onglet ; la tuile reste vers le navigateur.
   - Recommandation : A (modèle existant, rien à changer au framework).

10. **« Envoyer un message » sur Carbonio** (intent `user`, état : framework pas sec). L'ancien profil cachait le bouton sur Carbonio (`mailsService.visibles.get` vaut `null`). Avec l'intent, `useUserIntent` montre le bouton dès que `mails` est disponible, Carbonio compris : `hasUserIntent` ne lit que la déclaration. Les destinataires sont des ids de l'ENT, que Carbonio ne connaît pas (il prend des emails).
    - A) Évolution du framework à part, avant : une condition facultative sur l'intent (`isAvailable(session)`, lue par `hasUserIntent` / `useUserIntent`), `false` sur Carbonio (`getMailCarbonioRight`).
    - B) Dans `mails` : `getRoutes` rend `undefined` sur Carbonio (session lue par `getSession()` du store des comptes) ; le bouton reste affiché et son appui montre le toast d'erreur — changement visible.
    - C) Ne pas déclarer l'intent pour l'instant (`ToDo`, [later.md](later.md)) : pas de bouton, nulle part.
    - Recommandation : A (même comportement qu'avant, petite évolution du framework).

## 7. Vérification

Base mesurée le 2026-12-15, **remesurée le 2026-12-16** (après la bascule de `user`, avant celle de `mails`).

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` du dépôt (comparé fichier par fichier) | 612 (dont 38 dans le module) ; 639 le 2026-12-15 | 611 (37 dans le module), aucune erreur nouvelle par fichier (une de moins dans le détail) |
| ESLint sur le dossier | 79 | 30, toutes anciennes (ordre des imports de fichiers non touchés, dépendances de hooks) ; les fichiers touchés hors du module sont propres |
| `lint-all` (`npx eslint .`) | 1 739 ; 1 774 le 2026-12-15 | 1 690 |
| Jest | 658 / 658 (une suite en échec : `media/source.test.ts`, connu) | 671 / 671 (tests ajoutés au commit 2 ; même suite en échec) |
| Compteurs de [SUIVI.md](SUIVI.md) | `à faire`, navigation ancienne 15, `connect(` 3 | voir [SUIVI.md](SUIVI.md) ; `migration-status --check` sans hausse |
| `testID`, clés de stockage | | aucun `testID` changé (seulement ajoutés, §4) ; clés de stockage inchangées |
| Flows Maestro ou recette manuelle | aucun flow ; recette §3 | aucun flow ; recette §3 |
| Parcours joué dans l'app (iOS, Android) | | **pas testé dans l'app** |

Ce qui ne peut pas encore être joué dans l'app, et le module qu'il attend : l'ouverture d'une notification depuis le fil (`timeline`). Le profil de l'expéditeur et « Envoyer un message » se jouent depuis la bascule de `user`.

## 8. Mesure

Temps passé : relevé et fiche, une session (2026-12-15). Questions posées par l'agent : 7, dont 4 posées (3 tranchées, 1 renvoyée par une question du développeur sur `media/file-import`). Arrêt sur une condition d'arrêt (navigation vers `user`), tranchée par « basculer `user` d'abord ».

Bascule : une session (2026-12-16), en 3 commits (`entries.home`, `Module.HomeRoute`, bascule). Questions posées : 1 (où créer le symbole : dans la classe `Module`) ; une correction du développeur sur le nom du symbole (membre statique `HomeRoute`, pas un symbole nommé « Module.HomeRoute »). Ce que `tsc` a attrapé pendant la bascule : les params en `interface` (contrainte de `StaticScreenProps`, l'erreur apparaît dans `navigation-new/types.ts` et casse tout le typage des routes), une modale sans params déclarée sans `StaticScreenProps<undefined>` (même effet), `StackNavigation` qui ne connaît pas les modales (`RootNavigation` pour naviguer vers une modale).

À apprendre : `getModuleTarget` ne connaissait pas les modules qui n'ont qu'un onglet (décision 1, réglé par l'entrée `home`) ; le retour d'une modale vers un écran d'onglet par `navigate(…, { pop: true })` n'est pas fiable (signal à ajouter à [framework.md](../framework.md) si le développeur le confirme).

## 9. Assainissement

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
