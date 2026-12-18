# Bascule : `user`

> Statut : **basculé** (pas testé dans l'app ; commit 1 commité `8cba17041`, commit 2 non commité) — mis à jour le 2026-12-15
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.
>
> Cette fiche remplace le plan de réécriture du 2026-11-17 (ancienne méthode, statut `reporté`), lisible dans l'historique git. Ses décisions encore valables sont reprises en §6 ; ses corrections de conception passent au backlog (§5).

## 1. Ce que fait le module

« Mon compte » : l'accueil du compte (avatar, nom, type de profil, liens de configuration et d'aide, comptes, déconnexion, version), la fiche de profil (la sienne ou celle d'un autre utilisateur), son édition (description, humeur / devise, centres d'intérêt, avatar), le changement de mot de passe, d'email, de mobile et de langue, les mentions légales et « Qui sommes-nous ».

On y entre par l'avatar du header (`navigation.navigate('user')`, `src/framework/modules/timeline/screens/timeline-screen.tsx`, `src/app/test/amodule.tsx`). Le profil d'un autre utilisateur s'ouvre depuis `timeline` et `mails` (`user/profile`, `{ userId }`). Pas d'onglet, pas d'entrée dans « Mes applis ».

Deux dossiers : l'ancien `src/framework/modules/user` (`NavigableModule`, non chargé) et le nouveau `src/modules/user` (`EntModule` chargé, qui devient un **`CoreModule`** à la bascule, décision 10 : accueil provisoire avec le thème, l'annonce du jour, les comptes et la déconnexion ; écran `user/theme`). La bascule se fait dans `src/modules/user` (CONVENTIONS « Portage », dossier existant).

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) au 2026-12-15.

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 74 (+ 6 du nouveau) | 4 410 (+ 187) | 15 anciens (8 écrans, 7 modales) | voir §4 | 6 | `notif-handler` vide |

**Modules anciens importés** (classés selon [framework.md](../framework.md)) :

| Module | Import | Nature | Geste |
| --- | --- | --- | --- |
| `mails` | « Envoyer un message » du profil : `mailsRouteNames.edit` (navigation), `MailsVisibleType`, `MailsDefaultFolders` (`screens/profile/screen.tsx`) ; `mailsService.visibles.get` + `isServiceMethodAvailable` pour afficher le bouton (`components/user-card`) | **navigation** vers un module non chargé | décision 1 : intent `user`, `mails` le déclare à sa bascule |
| `timeline` | écrans des notifications push `PushNotifsTopicsListScreen` / `PushNotifsItemsListScreen` : reducer, actions et `module-config` de `timeline` | **state** d'un module non chargé | hors périmètre, supprimés (décisions du 2026-11-16 et 2026-11-17) ; le lien reviendra par `entries.userMenu` de `notifications` |
| `workspace` | upload de l'avatar : `uploadWorkspaceFile` (`screens/profile/screen.tsx`) | code seul, mais d'un `EntModule` (CONVENTIONS « Dépendances entre modules ») | gardé, `ToDo(user-migration)` ; chantier transverse dans [later.md](later.md) (décision 11) |
| `auth` (ancien) | anciens écrans `framework/modules/auth/screens/change-email`, `change-mobile`, `mfa` déclarés dans le navigator de `user` (ancienne navigation) ; façades redux (`getSession`, `assertSession`, `getPlatform`, `getPlatformLegalUrls`, `loadPlatformLegalUrlsAction`, `logoutAction`, `platformConfig`, `requirements`, `mfaValidation`, `authActions.profileUpdate`) ; ancien template `change-password` | écrans sur l'ancienne navigation ; façades | geste 14 ; écrans : décision 8 |
| `debug` | `DebugOptions` (façade `@deprecated` « gardée pour l'ancien `user` seulement ») | module migré, façade | `~/modules/debug/components` ; décisions 2 et 3 |
| `splashads` | `showSplashadsOnUserScreen`, `readSplashadsData` (façades) + `ModalsRouteNames.SplashAds` (modale globale) | module migré, façade ; modale globale remplacée | `useOpenTodaySplashads` (déjà dans l'accueil provisoire) ; décisions 2 et 3 |
| `media` | `toURISource` (façade `@deprecated`) | façade | gardé (assainissement) |

**Importeurs** (hors du dossier) :

| Importeur | Importe | Suite |
| --- | --- | --- |
| `framework/modules/mails/screens/details/screen.tsx`, `framework/modules/timeline/screens/timeline-screen.tsx` | `userRouteNames.profile` | anciens, non chargés : façade `navigation/index.ts` (route inchangée `user/profile`). Permis par la règle : `user` est un `CoreModule` (décision 10) |
| `framework/modules/timeline/components/notification/component.tsx` | `renderMoodPicture` | façade `screens/profile/edit-moodmotto` |
| `framework/util/appConf.ts` (**chargé**) | `WhoAreWellustrationType`, `WhoAreWeQuoteType` | dépendance inversée (framework → module) : décision 4 |
| `framework/modules/auth/screens/change-email`, `change-mobile`, `mfa` (anciens) | `ModificationType`, `profileUpdateAction` | cycle `auth` ↔ `user` ; écrans morts après la bascule : façades le temps du retrait de l'ancienne auth |
| `src/app/override/modules.ts` (fichier **overridé**, ancien registre, plus importé : `src/app/modules.ts` l'a en commentaire) | `require('~/framework/modules/user')` | non touché, comme pour `blog` et `homework` |
| `src/util/i18n.tsx` | commentaire qui cite l'ancien chemin | corrigé à la bascule |

## 3. Comportements à conserver

Pas de flow Maestro pour `user` aujourd'hui. Proposés (recommandés, pas bloquants), sinon recette manuelle.

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | Accueil : avatar (`uti=logTimestamp`), nom, type coloré, « Ma fiche » → profil ; sections « Configuration » (mot de passe sauf `WAYF_SAML`, email, mobile, langue, thème si le droit et plusieurs thèmes) et « Autres » (aide si `zendeskHelpCenterEnabled`, « Qui sommes-nous » si `whoAreWeEnabled`, annonce du jour si montrée aujourd'hui, mentions légales) ; comptes ; déconnexion confirmée | `user-01-accueil.yaml` (testIDs `account-*`) | | |
| 2 | Version : appui long → détails (type, build, override, plateforme, OS, modèle), ou `DebugOptions` si `appConf.isDebugEnabled` ; défilement en bas | `user-02-version.yaml` | | |
| 3 | Alerte « heures calmes » si `quietHours.enabled` (`/userbook/api/preferences`, erreur = pas d'alerte) | recette : compte avec heures calmes actives | | |
| 4 | Profil : le sien ou celui d'un autre (titre `user-profile-appname` / `-externe`) ; skeleton puis contenu, erreur → `EmptyConnectionScreen` ; famille dédoublonnée et règles d'affichage par type ; « Établissement + n » → structures ; infos perso (copier l'email, appeler) ; humeur avant la famille en 1ᵈ, après « À propos » en 2ᵈ ; humeur / devise soumise au droit `userBookMottoMood` | `user-03-profil.yaml` + recette (parent, élève, enseignant) | | |
| 5 | Édition (description, humeur / devise, centres d'intérêt) : ✓ dans le header, confirmation en quittant avec des modifications, toast, le profil montre la nouvelle valeur au retour | `user-04-edition.yaml` | | |
| 6 | Avatar : changer (caméra frontale ou galerie, upload Espace documentaire), supprimer, chargement, toast d'erreur | recette (appareil réel pour la caméra) | | |
| 7 | Email / mobile : MFA d'abord si la plateforme l'exige, code, profil de la session mis à jour, retour à l'accueil avec toast ; mot de passe (template) | recette (plateforme avec MFA) | | |
| 8 | Langue (« auto », langues triées, « clés » si `I18n.canShowKeys`, confirmation, redémarrage) ; mentions légales (4 PDF, URLs rechargées) ; « Qui sommes-nous » (illustration, citation, noter l'app) | `user-05-langue-mentions.yaml` (testIDs `legal-*`) | | |

`testID` existants (aucun ajouté) : `account-user-image`, `account-username`, `account-profil-type`, `account-see-profil`, `account-configuration`, `account-notifications` (part avec les écrans des notifications push), `account-change-password`, `account-change-email`, `account-change-phone`, `account-change-language`, `account-change-theme`, `account-splashads`, `account-others`, `account-help`, `account-who-are-we`, `account-legal`, `account-add-account`, `account-logout`, `account-version-number`, `account-push-notifications-alert` ; `legal-back` (devient `BackButton`, exception connue), `legal-title`, `legal-user-charter`, `legal-user-cgu`, `legal-user-data-protection`, `legal-cookies`. Les templates d'`auth` gardent les testIDs des anciens écrans email / mobile (`email-*`, `phone-*`).

Après la bascule : `account-notifications` retiré (décision 5) ; `legal-back` → `BackButton` et `legal-title` → `header-title` (header du framework) ; `account-notification-message` (toast après un changement d'email ou de mobile) passe de l'ancien écran MFA d'`auth` à `user` ; **ajoutés** : `user-edit-description-save`, `user-edit-hobbies-save`, `user-edit-moodmotto-save` (bouton ✓ des éditions, `headerAction` exige un `testID`). `tabbar-account` (ancienne config, module caché) n'existe plus : `user` n'a pas d'onglet.

## 4. Dans la bascule

**Emplacement** : les fichiers passent de `src/framework/modules/user` à `src/modules/user` (`git mv`), chemins conservés sous `screens/`, `components/`, `model/`, `service/`, `actions/`. L'accueil provisoire `src/modules/user/screens/home.tsx` est remplacé par l'accueil porté, qui garde ses liens thème et annonce du jour. Restent à l'ancien chemin les seules façades.

**Routes** (ancienne → nouvelle ; geste 5) :

| Ancienne | Nouvelle | Déclaration |
| --- | --- | --- |
| `user` | `user` (décision 6) | écran |
| `user/profile` | `user/profile` (`{ userId? }`) | écran |
| `user/profile/structures` | `user/profile/structures` | modale (`modal`) |
| `user/profile/editDescription` | `user/profile/edit-description` | modale (`fullScreenModal`) |
| `user/profile/editHobbies` | `user/profile/edit-hobbies` | modale (`fullScreenModal`) |
| `user/profile/editMoodMotto` | `user/profile/edit-moodmotto` | modale (`fullScreenModal`) |
| `user/who-are-we` | `user/who-are-we` | modale (`modal`) |
| `user/legal-notice` | `user/legal-notice` | écran |
| `user/lang` | `user/lang` | écran |
| `user/change-password` | `user/change-password` | modale (`fullScreenModal`), template `change-password` d'`auth` |
| `user/change-email`, `user/change-mobile`, `auth/mfa-modal` | décision 8 | templates `verify-email`, `verify-mobile`, `mfa` d'`auth` |
| `user/notifPrefs`, `user/notifPrefs/details` | supprimées | hors périmètre |
| `user/theme` | inchangée | déjà nouvelle |

Télémétrie (`trackView` découpe la route sur `/`) : `editDescription` → `edit-description`, `editHobbies` → `edit-hobbies`, `editMoodMotto` → `edit-moodmotto` ; `auth/mfa-modal` change de module.

**Gestes** :

- 1, 2 : `module-config.ts` et `index.ts` anciens supprimés ; `src/modules/user/index.ts` passe de `EntModule` à **`CoreModule`** (décision 10) : `entTrackingName: 'MyAccount'` (clé déplacée dans la config commune, commit 1), `fileManager.avatar` (image, une seule, caméra / galerie), `screens`, `modals`. Pas de droits (`matchEntcoreApp`, `hasRight`) : un `CoreModule` est toujours disponible. `scope` : rien (les appels passent par `sessionFetch`, pas par `getModuleTransport`). `storageName` disparaît ; `storage.ts` (namespace `user`, vide, sans migration) gardé, non déclaré. Reducer vide (`reducer/index.ts`) : pas de `redux` (aucun lecteur).
- 4 : `navigation/navigator.tsx` supprimé (avec `setModalModeForRoutes`) ; `navigation/index.ts` devient une façade (`userRouteNames` pour `mails` et `timeline`).
- 6 : `computeNavBar` / `navBarOptions` / `screenOptions` → `defineScreen` / `defineModal` avec `options` ; `NativeStackScreenProps` → `StaticScreenProps` ; `useNavigation()`. `legal-notice` : `backButtonTestID` / `titleTestID` de `navBarOptions` à reporter (bouton retour natif : `BackButton`).
- 8 : titre du profil par `setOptions` dans un effet → `options` d'après `route.params.userId` ; bouton ✓ des trois éditions (`NavBarAction` dans `setOptions`) → `useLayoutEffect` + `headerRightActions(headerAction({ icon: 'ui-check', … }))` (dépend de l'état).
- 10 : `usePreventBack` des trois éditions → `useConfirmRemove`.
- Retour des éditions vers le profil : `navigate(profile, { new* }, { pop: true })` depuis une modale peut ouvrir le profil dans un autre onglet ([later.md](later.md)) : décision 7.
- 14 : imports de `~/framework/modules/auth` → `~/modules/auth/hooks`, `store/accounts`, `model`, `service`, `flows` (`confirmLogout`, `changePassword`), `usePlatformLegalUrls` / `usePlatformContext` si ils couvrent les mentions légales et le contexte de la plateforme (à vérifier au geste ; sinon arrêt).
- 16 : `uploadWorkspaceFile` gardé, `ToDo(user-migration)`.
- 18 : `withSession` sur l'accueil, le profil, la langue (rien), mentions légales, « Qui sommes-nous » (`getPlatform`), mot de passe ; sur `connect(` : `withSession(connect(…))`.
- 19 : `notif-handler.ts` vide (`registerNotifHandlers([])`) : supprimé, pas d'`intents.ts`.
- 21 : fichiers morts et cassés supprimés : `screens/space/` (TS2322, TS2339, 2 × TS1205), `screens/account-onboarding/` (TS2339), `screens/notif-prefs/` (TS2345) : aucun importeur (`grep -rn "screens/space\|account-onboarding\|notif-prefs" src`). `PushNotifs*Screen.tsx` (3 erreurs) : supprimés par décision (hors périmètre), plus importés une fois le navigator parti. `model/rights.ts` (gabarit vide du scaffolder) : orphelin qui compile, au backlog.
- Modales globales : `ModalsRouteNames.SplashAds` → le lien `userMenu` de `splashads`, lu par `useUserMenuEntries('others')` (décision 2) ; `DebugOptions` → `~/modules/debug/components`.
- 15 : façades `@deprecated` à l'ancien chemin : `navigation/index.ts` (`userRouteNames.profile`), `screens/profile/edit-moodmotto/index.ts` (`renderMoodPicture`), `screens/home/types.ts` (`ModificationType`) et `actions/index.ts` (`profileUpdateAction`) pour les anciens écrans d'`auth`. Plus de façade pour « Qui sommes-nous » : `appConf` a ses enums (décision 4, commit 1).

**Fichiers touchés hors du module** :

- commit 1, évolution du framework (avant, à part ; décisions 1 à 4 et 10), **fait le 2026-12-15, commité** (`8cba17041`) :
  - `entTrackingName` dans `ModuleConfig` (`src/app/module-toolkit/types.ts`), propriété de `Module` (`index.tsx`) ; le tracker le lit pour tout module (`src/framework/util/tracker/index.ts`, sans `instanceof EntModule`) ;
  - intent `user` : `UserIntentAction` (`'message'`), `IntentUser` (`{ id, displayName, type: AccountType }`), `UserIntent`, `ConfigForIntents.user` ; `hasUserIntent` et `runUserIntents` (`src/app/module-toolkit/intents.ts`, test `intents.test.ts`) ; `useUserIntent(action)` dans `src/modules/user/hooks.ts` (API publique de `user`, comme `useOpenMedia` dans `media` ; d'abord mis dans `open-module.ts` de `navigation-new`, déplacé à la demande du développeur : ce fichier ouvre un module dans son onglet, par `getModuleTarget` et `redirect` ; et `src/app/module-toolkit/hooks.tsx` importerait `navigation-new` à l'exécution, risque de cycle) : la fonction qui pousse les routes dans l'onglet courant (toast d'erreur sans routes), `undefined` si aucun module disponible ne déclare l'action ;
  - liens `userMenu` (décision 2 revue) : route d'un écran **ou d'une modale** du module, sans params obligatoires ; `if?: (session) => boolean`. `ModuleConfigForEntries<Screens, Modals>` remplace `ConfigForEntries<EntryRoute<Screens>>` dans les génériques (avec `NoInfer`, pour que les écrans et modales ne s'infèrent que de `screens` et `modals`). `getUserMenuEntries(modules, section, session)` filtre par `if` ; `useUserMenuEntries(section)` le calcule à chaque rendu, sans mémo ; l'accueil appelle `useIsFocused()` pour se rendre à nouveau quand il reprend le focus. Commentaire de `order` : les liens de `user` sont triés avec les autres ;
  - `splashads` : modale **sans params** (`getCurrentSplashadsUrl(platform, userType)`, écran vide sans page) ; stockage `{ date, available }` (plus d'`url`), écrit à l'affichage (`true`) ou quand la page n'existe pas (`false`), rien sur une erreur réseau ; `page.exists` rend `false` sur une 4xx (au lieu de lever `HTTPError`), sauf 408, 425, 429 (réessayer : erreur, rien d'écrit) ; `isAvailableToday` (remplace `isShownToday`, `available ?? true` pour les anciennes entrées) ; `hasTodaySplashads(session)` ; lien `userMenu` (`route: 'splashads'`, section `others`, ordre 30, `account-splashads`, `user-page-splashads`, `ui-megaphone`, `if: hasTodaySplashads`). `hooks.ts` (`useOpenTodaySplashads`) supprimé : l'accueil provisoire de `src/modules/user` affiche déjà les liens « Autres » par `useUserMenuEntries('others')`. Façades de l'ancien chemin : `showSplashadsOnUserScreen` sur `hasTodaySplashads`, `SplashadsScreenNavParams` vaut `undefined`, `storage.ts` (`readSplashadsData`) supprimé ; l'ancien accueil de `user` ouvre la modale sans params ;
  - `src/framework/util/appConf.ts` : les deux enums de « Qui sommes-nous » ; l'écran ancien les importe de là (`types.ts` et `index.ts` de l'écran ne les exportent plus) ;
  - doc ARCHITECTURE §2.3 (`entTrackingName`, `userMenu`, `intents.user`) ;
- commit 2, bascule : `src/framework/modules/debug/index.ts` et `src/framework/modules/splashads/` (façades « gardées pour l'ancien `user` seulement » : supprimées si plus importées), `src/app/config/modules.ts` (rien : `user` y est déjà). Les fichiers de `src/framework/modules/user` restent dans le module (façades).

**Fait (commit 2, 2026-12-15, non commité)** : la bascule complète. Choix pris pendant les gestes, **à relire** :

- Fichiers déplacés (`git mv`) ; `reducer/index.ts` supprimé (aucun lecteur, importait l'ancien `module-config`) ; `storage.ts` gardé, non déclaré ; `types.ts` des écrans supprimés (types de navigation seulement), sauf `ModificationType` (`home/types.ts`) et `ObjectHobbies` (visibilité typée `HobbieVisibility`, pour rendre les `HobbieItem[]` sans cast).
- Routes : 9 écrans (`user`, `user/profile`, `user/lang`, `user/legal-notice`, `user/theme`, `user/change-email`, `user/change-email-code`, `user/change-mobile`, `user/change-mobile-code`), 7 modales (`user/who-are-we`, `user/profile/structures`, `user/change-password`, `user/mfa` et les trois éditions en `fullScreenModal`).
- **Email / mobile / MFA (décision 8)** : quatre écrans de la pile de l'onglet et une modale. `user/mfa` (template `mfa`, kind `mfa`, `fullScreenModal` comme avant) est ouverte par `navigateAsync` depuis l'accueil et rend `true` une fois l'identité confirmée (`undefined` si l'utilisateur la quitte) ; l'accueil ouvre ensuite `user/change-email` ou `user/change-mobile` (décision 12). Elle remplace l'ancien `mfaRedirectionRoute` (la MFA se remplaçait par l'écran du changement) : une modale (pile racine) ne peut pas se remplacer par un écran d'onglet. Code correct : profil de la session mis à jour (`profileUpdateAction`), `popTo('user')`, toast (`account-notification-message`). Mobile sans vérification (`needRevalidateMobile` absent) : enregistré tout de suite, retour, toast. Titres : `user-page-editemail`, `user-page-editmobile`, `auth-mfa-title`. Plus de bouton « refuser » (pas d'`onRefuse`), confirmation en quittant (`confirmLeaveWhenEdited`).
- Éditions (décision 7) : params réduits à ce que chaque édition lit (`userId` + ses valeurs) ; résultat par `resolve`, gardé par le profil dans son état (`edited`). **« Pas de changement » : `return navigation.goBack()`** : `resolve` fait aussi un `goBack`, l'ancien `goBack()` sans `return` aurait fait un double retour. Conséquence : plus d'enregistrement inutile ni de toast quand rien n'a changé (backlog 11 en partie réglé). Bouton ✓ : `headerAction` (icône `ui-check` / `checkmark`, libellé `common-save`, `testID` ajoutés) dans un `useLayoutEffect`, la fonction d'enregistrement en `useCallback`. **Second appui sur ✓ ignoré** pendant l'enregistrement (`isSendingRef`, mis tout de suite, au contraire de l'état `isSending`, lu par le bouton seulement au rendu suivant) : sans lui, deux PUT, deux toasts et deux `resolve`, donc deux `goBack` (l'ancien `navigate(…, { pop: true })` absorbait le second ; relevé par `/code-review`, corrigé à la demande du développeur, 2026-12-15).
- Profil : titre dans `options` (`isOwnProfile`, session lue par `getSession()` du store des comptes) ; profil d'un proche par `StackActions.push` (la navigation globale n'a pas `push`) ; `withSession(connect(undefined, …))` (plus de `mapStateToProps` : il ne lisait que la session). « Envoyer un message » : `useUserIntent('message')`, la sheet élève / parents / les deux passe des `IntentUser` ; **un proche sans `relatedId` est omis** (un `IntentUser` exige un id). `UserCard` montre le bouton si `onPressInlineButton` est donné (plus de service de `mails`), et nomme son module `'user'` en dur pour `fileManager` (importer l'`index` du module ferait un cycle).
- Accueil : l'ancien accueil porté remplace l'accueil provisoire. Lien du thème dans « Configuration », après la langue ; liens `userMenu` des autres modules : à la fin de « Configuration », triés avec ceux de `user` dans « Autres » (décision 3 ; `sortOtherLinks`, même tri que `getUserMenuEntries`). Déconnexion : `logout` d'`useAuthFlows` dans la confirmation existante (chargement et toast d'erreur gardés ; `track.logout` abandonné, règle des trackers). Lien « Notifications » retiré (décision 5). Navigation globale (`useNavigation()`), qui connaît les modales.
- Mentions légales : `usePlatformLegalUrls`, rechargées à chaque visite (`service.platformConfig.authI18n`, écrites dans le store d'`auth`) ; erreur de rechargement loguée. `EmptyConnectionScreen` sans plateforme retiré : `withSession` la garantit.
- `profileUpdateAction` : `authActions.profileUpdate` (façade redux) → `useAccountsStore.getState().updateProfile` (aucun reducer n'écoute `PROFILE_UPDATE`) ; le thunk ne lit plus `dispatch` ni `getState`. Les écrans de code et du mobile le lancent par `useDispatch`.
- Façades `@deprecated` (4 fichiers à l'ancien chemin) : `navigation/index.ts` (`userRouteNames.profile = 'user/profile'`), `screens/profile/edit-moodmotto/index.ts`, `screens/home/types.ts`, `actions/index.ts`. Supprimés : `framework/modules/debug/index.ts`, `framework/modules/splashads/` (plus d'importeur) et l'enum `ModalsRouteNames.SplashAds` (son `ToDo(user-migration)`).

## 5. Hors de la bascule

### Backlog

| # | Point | Sujet |
| --- | --- | --- |
| 1 | `connect(` : accueil, profil, mentions légales (et `mapStateToProps` qui lit `getSession()`) | `connect` |
| 2 | `handleAction(logoutAction, { track })` de l'accueil : l'accueil provisoire utilise déjà `confirmLogout` ; à unifier (une seule déconnexion) | `try-action` |
| 3 | Bottom sheets : profil (`CustomBottomSheetModal` : copier l'email, appeler sur Android, choix des destinataires d'un message) et `UserCard` (`BottomMenu` caméra / galerie) → `formSheet`, un écran par contenu | `ui` |
| 4 | Retour des éditions par params (`new*`) → store des profils par id (décidé le 2026-11-17 : **zustand**, `createSessionStore`, exception assumée) ; les éditions écrivent, le profil lit | `structure` |
| 5 | Structure du module : `model/` (types + règles : ordre des centres d'intérêt, famille dédoublonnée, qui voit quoi, résumés structures / classes), `service/` (`types.ts`, `adapter.ts`, `getModuleTransport('user')` : `/userbook/…`, `/directory/…`), `actions.ts` ; `hobbiesItems` et `renderEmoji` hors de l'écran (cycle service → écran) | `structure` |
| 6 | `moment` (`birthdate`, `D MMMM Y`) → `Temporal.PlainDate` (décidé le 2026-11-17, comme `media`), format à reproduire avec la locale de l'app | `temporal` |
| 7 | `media-deprecated` (`Image`, `formatSource`) dans le profil et « Qui sommes-nous » → `Image` de `~/modules/media/components` ; `toURISource` de la façade `media` | `dette` |
| 8 | `PageView`, `KeyboardPageView` → fragment / `KeyboardAvoidingView` | `dette` |
| 9 | Styles en ligne (`{ color: theme.color.profileTypes[…] }`, `{ width: widthMood }`…) | `styles` |
| 10 | `useCallback` / `useMemo` manquants ou faux (`moods` recréé à chaque rendu, effets sans dépendances qui appellent `setOptions`), `.bind(this)` dans un composant fonction, `any`, variable `degre` | `performance`, `dette` |
| 11 | Bug : éditions sans modification : `goBack()` **puis** enregistrement quand même (pas de `return`). **`return` ajouté à la bascule** (sinon double retour avec `resolve`) ; reste à valider le comportement voulu (fermer sans toast) | `bugs` (à valider) |
| 12 | Bug ? accueil : l'avatar n'est cliquable (→ profil) que s'il n'y a **pas** de photo (condition inversée) | `bugs` (à valider) |
| 13 | Bug : `profileUpdateAction` avale les erreurs ; le profil ne voit jamais l'échec de l'avatar | `bugs` (à valider) |
| 14 | Bug : édition des centres d'intérêt : `initialHobbies === hobbies` compare des références, et `handleChangeText` modifie l'objet partagé (`newHobbies[category].values = text` sur une copie superficielle) : la confirmation de sortie et « pas de changement » sont faux | `bugs` (à valider) |
| 15 | `setTimeout` pour défiler (détails de version, alerte de la devise, focus des centres d'intérêt) | `ui` (à valider) |
| 16 | `model/rights.ts` (gabarit vide), `storage.ts` vide : à supprimer (`reducer/` supprimé à la bascule) | `dette` |
| 17 | ~~`UserCard` lit le service de `mails`~~ : fait à la bascule (décision 1). Reste : `UserCard` nomme son module `'user'` en dur (`fileManager`) | `structure` |
| 18 | Erreurs `tsc` existantes du module (40, dont 9 TS2322 dans le profil) et ESLint (41) | `erreurs` |
| 19 | ~~Commentaire de `src/util/i18n.tsx`~~ : corrigé à la bascule | `dette` |
| 20 | Zendesk initialisé dans un effet sans dépendances, erreurs montrées en toast technique (« Zendesk health check error… ») | `dette` (à valider) |
| 21 | `useDispatch` dans les écrans de code et du mobile, pour `profileUpdateAction` (un thunk qui ne dispatche plus rien) : à remplacer par une fonction, avec le point 1 | `connect` |
| 22 | « Envoyer un message » : un proche sans `relatedId` est omis de la sheet (avant : envoyé sans id) | `bugs` (à valider) |
| 23 | Cycle `profile/index.ts` ↔ `profile/screen.tsx` (`hobbiesItems`, `renderEmoji`) et `service` → écran du profil (voir 5) ; `renderMoodPicture` dans l'`index` de l'édition | `structure` |
| 24 | Bug : `change-mobile` sans vérification : `goBack()` après l'enregistrement alors que la confirmation de sortie du template (`useConfirmRemove`) est active : l'alerte « quitter sans enregistrer ? » s'affiche après un succès (déjà le cas avant, `usePreventBack` → `useConfirmRemove`) | `bugs` (à valider) |
| 25 | Bug : mot de passe changé mais reconnexion en échec (`ECHANGEPWD_SIGNIN`) : toast d'erreur générique, la modale reste ouverte ; voir le `@todo` de `~/modules/auth/flows/change-password.ts` | `bugs` (à valider) |
| 26 | Bug : avatar : `uploadAvatarError()` rend `undefined`, `dispatch(undefined)` lève l'erreur de Redux ; `sc.url` sur un upload sans résultat | `bugs` (à valider) |
| 27 | Bug : mentions légales : chargement sans fin si `authI18n` échoue et que rien n'est en cache (erreur seulement dans la console) | `bugs` (à valider) |
| 28 | Bug : édition de la description : la confirmation de sortie ignore un changement de visibilité seul | `bugs` (à valider) |
| 29 | « Envoyer un message » : la sheet propose « parents » et « parents et élève » même quand aucun proche n'a d'id (`sendMessage([])`) ; invisible tant que `mails` ne déclare pas l'intent | `bugs` (à valider) |
| 30 | `src/app/override/modules.ts` (overridé, non chargé) `require` encore `~/framework/modules/user`, supprimé : à retirer avec l'override levé | `dette` |

### Noté, non traité

- `~/ui/avatars/Avatar` (et `refreshSelfAvatarUniqueKey`) repose sur `media-deprecated` ; 6 importeurs : chantier transverse « supprimer `media-deprecated` ».
- Commit `902f3e978` de dev/comm (`fix(user)`, IMPULS-6242 : barre d'onglets masquée sur l'écran des notifications envoyées) : **sans objet** ici, le module `home` et sa route `sentNotifications` n'existent pas sur `feat/navigation`. À noter dans [inventaire-dev-comm.md](inventaire-dev-comm.md).
- L'override `neo/test` est actif (développeur) : `src/app/override/modules.ts` n'est pas touché.

## 6. Décisions

Reprises du plan du 2026-11-17 (toujours valables) :

- 2026-11-16 : les écrans des notifications push (`PushNotifs*`, routes `user/notifPrefs*`) ne sont pas portés ; `notifications` les refera et ajoutera son lien par `entries.userMenu` (`user` ne connaît pas `notifications`). Lien « Notifications » de l'accueil retiré en attendant.
- 2026-11-17 : `entries` (dont `userMenu`) et la clé `fileManager` : faits (phase 0).
- 2026-11-17 : emplacement `src/modules/user`.
- 2026-11-17 : alerte « heures calmes » portée dans `user`.
- 2026-11-17 : au nettoyage, tout supprimer : `PushNotifs*`, `notif-prefs`, `space`, `account-onboarding` (le code reste dans git).
- 2026-11-17 : store des profils en zustand, `Temporal` pour `birthdate` : **passés à l'assainissement** (backlog 4 et 6) par la méthode de bascule du 2026-11-19.
- 2026-11-16 (règle) : email / mobile / MFA / mot de passe sur les templates de `src/modules/auth/templates/`.
- 2026-11-17 : « Envoyer un message » masqué tant que `mails` n'est pas migré : **remplacé** le 2026-12-15 (décision 1 ci-dessous).

Prises au relevé de la bascule (2026-12-15, développeur) : **inverser le sens des dépendances** vers les autres modules.

1. **« Envoyer un message » : intent `user`**, à verbe connu. `ConfigForIntents.user?: readonly UserIntent[]`, `UserIntent = { action: 'message'; getRoutes(users: readonly IntentUser[], mode) }`, `IntentUser = { id, displayName, type }` ; `runUserIntents(modules, action, users, mode)` et un hook `useUserIntent(action)` (la fonction qui ouvre les routes, `undefined` si aucun module disponible ne déclare l'action). Le profil affiche son propre bouton (`user-profile-sendMessage`) si l'action existe ; la sheet « élève / parents / les deux » reste dans `user`, portée telle quelle, et passe les utilisateurs choisis à l'intent. `mails` le déclare à sa bascule (son `getRoutes` construit les destinataires). Raison : `user` ne connaît plus `mails` ; comme les autres intents, l'appelant ne sait pas qui répond. Évolution du framework **avant** la bascule, commit à part. En attendant `mails`, pas de bouton, pas de `ToDo` dans `user`.
2. **Annonce du jour : lien `entries.userMenu` déclaré par `splashads`**, forme « route + visibilité » : un lien garde sa `route` (écran **ou modale**, sans params obligatoires) et peut avoir un **`if?: (session) => boolean` synchrone** ; `user` navigue lui-même (`navigation.navigate(link.route)`). Raison : `user` ne connaît plus `splashads`. `DebugOptions` reste importé de `debug` (`~/modules/debug/components`).
   - **Revu le 2026-12-15, pendant le commit 1 (développeur)** : la première forme (hooks `useVisible` et `useParams`, `useParams` qui rend `undefined` pour masquer le lien) est abandonnée : mélange des params et de l'affichage, hooks dans la config (un composant par lien). La modale `splashads` n'a plus de params : elle **recalcule** l'URL (fonction pure : `splashads` de la plateforme + type de compte + langue, `getCurrentSplashadsUrl`), jamais stockée. Le stockage garde le **résultat de la dernière vérification** par plateforme, `{ date, available }` (trouvée et montrée, ou absente : 4xx, sauf 408, 425, 429 ; une erreur réseau n'écrit rien), aussi pour les plateformes « test » (sinon le lien n'y apparaîtrait jamais). Le `if` lit ce résultat, synchrone. Pas de migration : une ancienne entrée `{ date, url }` n'était écrite qu'à l'affichage, elle se lit `available ?? true`. Règle générale (ARCHITECTURE) : ce qui dépend d'une requête est écrit avant dans un store ou un stockage, et lu par le `if`. L'accueil se rend à nouveau quand il reprend le focus (`useIsFocused` dans l'écran, pas dans `useUserMenuEntries`, qui n'est pas mémoïsé : demande du développeur). Le défaut « annonce par plateforme, pas par compte » (second compte, changement de langue) est relevé dans [later.md](later.md), pas corrigé.
3. **Ordre des liens** : les liens propres de `user` ont aussi un `order` et sont triés avec ceux des modules (« Autres » : aide 10, « Qui sommes-nous » 20, annonce du jour 30 par `splashads`, mentions légales 40) : l'ordre actuel est gardé. Le commentaire de `order` change dans le framework (les liens des modules ne passent plus forcément avant).
4. **`appConf`** : `WhoAreWellustrationType` et `WhoAreWeQuoteType` sont définis dans `src/framework/util/appConf.ts` ; l'écran « Qui sommes-nous » les importe de là. Raison : le framework ne dépend plus du module, et `appConf` (chargé au démarrage) ne charge plus l'écran, qui appellera `defineModal` (risque de cycle, framework.md « `export *` »). Configs de marque inchangées (chaînes). Pas de façade.
5. **Notifications push** : décision du 2026-11-16 gardée (écrans supprimés, lien par `entries.userMenu` de `notifications` plus tard ; alerte « heures calmes » dans `user`).
6. **Route d'accueil `user`**, inchangée (avatar du header, anciens écrans qui naviguent vers `'user'`).
7. **Retour des éditions par `navigateAsync`** : le profil ouvre chaque édition par `navigation.navigateAsync`, l'édition rend ses nouvelles valeurs par `useScreenPromise(route).resolve`, le profil les garde dans son état (à la place de `route.params.new*`). Raison : `navigate(…, { pop: true })` depuis une modale peut ouvrir le profil dans un autre onglet, et `redirect` + `getModuleTarget` ne marche pas sans `entries.myApps`. Modèle : `src/modules/media/screens/file-import/`. Le store des profils reste au backlog (point 4).
8. **Email, mobile, MFA, mot de passe dans le même lot que la bascule** : écrans de `user` sur les templates d'`auth`. Deux commits en tout : l'évolution du framework (décisions 1 à 4), puis la bascule complète.
9. ~~`matchEntcoreApp: 'Directory'` repris~~ (tout utilisateur a l'app `Directory`) : **caduque** par la décision 10.
10. **`user` devient un `CoreModule`**, et **`entTrackingName` passe dans la config commune** (`ModuleConfig`) : le tracker le lit pour tout module. Raison : règle « Dépendances entre modules » (décidée le même jour, CONVENTIONS) : `mails` et `timeline` (`EntModule`) ouvrent le profil et importent `renderMoodPicture` ; un `EntModule` peut dépendre d'un `CoreModule`, pas d'un autre `EntModule`. `user` est disponible pour tous (tout le monde a `Directory`), et garde sa télémétrie `MyAccount`. Pas d'intent `profile` : `mails` et `timeline` naviguent vers `user/profile` et importent l'API publique de `user` à leur bascule.
11. **Upload de l'avatar** : `uploadWorkspaceFile` de `workspace` (`EntModule`) gardé avec `ToDo(user-migration)` ; chantier transverse dans [later.md](later.md) : sortir l'envoi vers l'Espace documentaire de `workspace` (vers `media` ou le framework), pour tous ses utilisateurs.

12. **MFA en modale par `navigateAsync`** (2026-12-15, à la relecture de la bascule, développeur) : `user/mfa` redevient une `fullScreenModal`, ouverte par `navigateAsync`, qui rend `true` quand l'identité est confirmée ; l'accueil enchaîne sur l'écran du changement. Raison : la MFA ne sait plus où aller (plus de param `next`, réutilisable avant une autre action sensible), et retrouve sa présentation d'avant. Écartés : `redirect` depuis la MFA (elle garderait `next`) et tout le parcours en modales (`popTo('user')` impossible depuis la pile racine). Différence visible : la modale se ferme, puis l'écran du changement est poussé (avant : remplacé sur place).

### Questions ouvertes

Aucune (toutes tranchées le 2026-12-15, voir plus haut).

## 7. Vérification

| Contrôle | Avant (2026-12-15) | Après |
| --- | --- | --- |
| `tsc` total (comparé fichier par fichier) | 639, dont 40 dans `framework/modules/user`, 0 dans `src/modules/user` | commit 1 : 639, aucune erreur nouvelle par fichier ; typage des liens contrôlé par un fichier temporaire. Commit 2 : **612**, 14 dans `src/modules/user` (anciennes, même fichier relatif, aucune nouvelle), aucune nouvelle hors du module |
| ESLint sur les deux dossiers | 41 erreurs | commit 1 : fichiers touchés sans erreur nouvelle (19 anciennes : `tracker/index.ts` 18, `who-are-we/screen.tsx` 1). Commit 2 : 6, toutes anciennes (lignes inchangées : `_error` de `UserCard`, `session` de `model/rights.ts`, 3 `exhaustive-deps`, `Image` de `react-native` dans l'humeur) |
| `lint-all` (`npx eslint .`) | 1 774 (1 702 erreurs, 72 warnings) | commit 1 : 1 772 (1 700 erreurs, 72 warnings). Commit 2 : 1 738 (1 666 erreurs, 72 warnings) |
| Jest | 651 / 651 (suite `media/source.test.ts` en échec connu) | commit 1 : 658 / 658 (`intents.test.ts`, `if` des liens, `isAvailableToday`), même suite en échec. Commit 2 : 658 / 658, même suite en échec |
| Compteurs de [SUIVI.md](SUIVI.md) | ancien `user` : à faire, 15 écrans anciens, navigation ancienne 28, `connect(` 6, importe `mails` | `user` : basculé, sans test, 16 écrans nouveaux, navigation ancienne 0, `connect(` 1 ; ancien chemin : 4 fichiers (façades), 0 écran. `migration-status --check` : aucune hausse |
| Flows Maestro ou recette manuelle | aucun flow | |
| Parcours joué dans l'app (iOS, Android) | | |

Ce qui ne peut pas encore être joué dans l'app : « Envoyer un message » (attend `mails`), le lien des notifications push (attend `notifications`).

## 8. Mesure

Relevé le 2026-12-15. Questions posées : voir §6.

## 9. Assainissement

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
| | | | | |
