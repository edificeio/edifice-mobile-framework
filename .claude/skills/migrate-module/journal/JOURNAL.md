# Journal des sessions

Entrées les plus récentes **en tête**. Une entrée par session, même courte. Format :

```
## AAAA-MM-JJ — <sujet> (<branche>)
- Fait :
- Décidé :
- En suspens :
- Prochaine étape :
```

---

## 2026-12-17 — Un `title` pour chaque écran basculé (`feat/navigation`)

- Fait : application de la règle « un `title` pour chaque écran, même masqué » ([CONVENTIONS.md](../CONVENTIONS.md) « UI », décision 15 de [mails.md](mails.md)) aux 21 écrans basculés qui n'en avaient pas, relevés par une session d'audit sur les 95 écrans `defineScreen` / `defineModal` (elle en annonçait 27, mais en listait 22, carrousel compris). Avec en-tête : `mails/edit` (« Répondre », « Transférer » selon `type`, sinon « Nouveau message » ; une réponse à tous est une réponse), `mails/original-content`, `scrapbook/details`, `homework/task-list` et `wiki/reader`, `wiki/summary` (nom du module en attendant la donnée ; `title: ''` montrait le nom de la route), `myapps/favorites`, `splashads`. Sans en-tête (feuilles, modales transparentes) : `wiki/pages`, `workspace/download`, `workspace/folder-picker` et `workspace/name-prompt` (selon `action`), `schoolbook/word-reminder`, `schoolbook/word-recipients`, `auth/$add-account`, `auth/manage-accounts`, `auth/switch-account`, `myapps/menu`, `myapps/app-actions` (« Mes Applis »), `myapps/onboarding`, `media/download`. Titre en dur traduit : `auth/load-account` (`auth-login-title`).
- Décidé (développeur) : titre de l'édition selon le type ; nouvelles clés `mails-edit-title` (« Nouveau message ») et `splashads-title` (« Annonce »), dans `fr.json` seulement ; le carrousel (`media/carousel`, titre vide sans `title` en paramètre ou en interface masquée) n'est pas touché ; les titres en dur en anglais du module `debug` restent.
- Vérifié : `tsc` sans erreur dans les 22 fichiers touchés (591 au total) ; ESLint : seule l'erreur ancienne de `mails/edit` (dépendance `allowMultimediaUpload` d'un `useCallback`). Pas testé dans l'app : aucun changement visible, sauf dans le menu du bouton « retour » natif.
- En suspens : traductions des deux nouvelles clés (Phrase).

## 2026-12-17 — `mails` : un titre pour le détail, et pour chaque écran (`feat/navigation`)

- Fait : décision 15 de [mails.md](mails.md). Le détail prend le sujet du mail pour `title` (titre toujours masqué), pour le menu du bouton « retour » natif, qui affichait `mails/details`. Règle générale « un `title` pour chaque écran, même masqué » dans [CONVENTIONS.md](../CONVENTIONS.md) « UI » (avec l'exception `headerTitleCustom` du mode recherche) et le geste 6 de [BASCULE.md](../BASCULE.md).
- Décidé (développeur) : la règle ; le sujet du mail comme titre du détail.
- Vérifié : `tsc` du fichier sans erreur ; ESLint : les deux erreurs anciennes du fichier (dépendances d'un `useCallback`, `_` inutilisé). Pas testé dans l'app.
- En suspens : `mails/edit` et `mails/original-content` sans `title` (point 29 du backlog, clés i18n à créer). Les modules déjà basculés ne sont pas relus pour cette règle.

## 2026-12-17 — `mails` : le mode recherche dans le header (`feat/navigation`)

- Fait : décision 14 de [mails.md](mails.md), point 28 du backlog. Le mode recherche ne masque plus le header : le champ et « Annuler » prennent la place du titre (`headerTitleCustom`, nouvel helper de `navigation-new/header` ; `defaultHeaderTitleOptions` rend le titre par défaut), posés par `setOptions` dans le `useLayoutEffect` du header, comme le mode sélection. Premier essai en item `headerCustom` à gauche : testé par le développeur, iOS 26 le repliait dans le menu « … » de la barre (trop large). `renderTopMode`, la barre d'état forcée en sombre et les styles de l'ancienne barre sont supprimés.
- Décidé (développeur) : le champ de l'app dans le header, plutôt que la barre de recherche native (`headerSearchBarOptions`).
- Vérifié : `tsc` du fichier sans erreur nouvelle (une erreur ancienne en moins), ESLint du dossier : seule l'erreur connue `_rowMap`. Version `headerTitleCustom` pas encore testée dans l'app (l'app du simulateur de Claude a un natif plus ancien que le JS : Worklets 0.13.1 contre 0.14.1). Largeur de l'item à régler à l'œil (marges d'iOS 26 et de la `Toolbar` d'Android).
- Prochaine étape : build et test (iOS et Android) : entrer dans la recherche (focus), saisir, valider, effacer, appui long pendant la recherche, annuler.

## 2026-12-17 — Menus natifs du header : le toucher qui les ferme passait à React Native (`feat/navigation`)

- Fait : troisième bug relevé après la bascule de `mails`. Avec le menu ⋯ du header ouvert, toucher un mail fermait le menu **et** ouvrait le mail. Reproduit sur iOS (simulateur, iOS 26.5) dans `mails` et dans `amodule` (« Compte +1 ») : le bug touche tous les menus natifs du header. L'app Fichiers (UIKit) ne le fait pas. C'est [react-native-screens#4139](https://github.com/software-mansion/react-native-screens/issues/4139), ouverte ; la PR #4193 qui la corrige est ouverte, non relue, et ne couvre ni la barre d'onglets JS ni la fermeture par un toucher dans la barre du header. Correctif : patch natif de `react-native-screens` 4.31.0, inspiré de la PR. Pendant que le menu est ouvert, la vue du gestionnaire de touchers de React Native ne prend aucun toucher ; un observateur sur la fenêtre voit la fermeture et rétablit les interactions. Documentation pour la refaire, sujet par sujet (tout le patch de `react-native-screens`, fichiers, lignes, extraits) : page Confluence, brouillon dans `.claude/confluence/patch-react-native-screens-4.31.0.md` (hors du dépôt versionné).
- Décidé (développeur) : patcher avec la PR plutôt qu'attendre l'upstream ; `yarn install` et `pod install` faits par le développeur (dépendances installées en retard sur `package.json`).
- Vérifié : le patch s'applique au paquet d'origine, `npx patch-package` le reconnaît. Build iOS et test dans l'app par le développeur : le problème semble corrigé. Android non joué (menus par `MenuView`, non touchés par le patch).
- En suspens : [later.md](later.md), « Décisions à revoir » (retirer le patch quand #4139 sera corrigée) et « Bugs et défauts » (`patch-package` incompatible avec Yarn Berry pour créer un patch). Rien n'est commité : le patch, et `package.json` / `yarn.lock` modifiés par l'install du développeur.

## 2026-12-17 — `mails` : barre d'actions du mode sélection (`feat/navigation`)

- Fait : bascule commitée (`283e225ef`) et fix de `SwipeableList` à part (`4dcca9d5f`, retour en haut, types de la v4). Premier bug de la bascule : en mode sélection, la barre d'onglets restait visible. Nouveau hook `useTabBarReplacement(condition, élément)` (`navigation-new/components/tab-bar-replacement/hooks.tsx`) : masque la barre d'onglets par `tabBarStyle` (`display: 'none'`) tant que la condition est vraie et que l'écran a le focus, et rend l'élément dans `TabBarReplacement` (fond, ligne, hauteur de la barre d'onglets, zone sûre), placé par l'écran dans le flux. Style de la barre d'onglets partagé par `getTabBarStyle` (`navigators/styles.ts`), pour la rétablir ; fond partagé par `TabBarBackground`. Hauteur par `useBottomTabBarHeight` : la barre JS masquée (`display: 'none'`, appliqué sans animation) se mesure à 0, la hauteur de la barre affichée est gardée. Masquage dans un `useLayoutEffect` lié à `useIsFocused` (pas `useFocusEffect`, passé une frame trop tard). Le hook est rangé avec son composant (exception à `hooks/`, demande du développeur). La liste des mails l'utilise pour ses actions.
- Décidé (développeur) : décision 12 de [mails.md](mails.md) ; pas de barre dessinée par la prop `tabBar`, que les onglets natifs (`createNativeBottomTabNavigator`) n'auront pas.
- Vérifié : `tsc` 592 sans erreur nouvelle, ESLint des fichiers touchés sans erreur nouvelle. Pas de test unitaire (hook de navigation, non chargeable par Jest). Testé dans l'app par le développeur sur iOS (hauteur, apparition et disparition dans la même frame que la barre d'onglets), avec le header laissé affiché en mode sélection (changement temporaire, hors commit).
- Prochaine étape : le header en mode sélection (masquage ancien à remplacer), puis les bugs suivants de la bascule ; Android à jouer.
- Ensuite (même jour) : header du mode sélection, décision 13 de [mails.md](mails.md). Le header reste et ses items changent par `setOptions` (case à cocher et libellé en `headerCustom` à gauche, « Annuler » à droite, pas de titre) ; `renderTopMode` ne sert plus qu'à la recherche. `tsc` 592 sans erreur nouvelle, ESLint de la liste sans erreur nouvelle. Testé dans l'app par le développeur.

## 2026-12-16 — Bascule de `mails` (`feat/navigation`)

- Fait : relevé repris après `user`, questions tranchées, puis trois commits. (1) `a1900a21d` : `entries.myApps` et `entries.tab` fusionnés en `entries.home: { route, tab? }` (modules basculés, modules de test, docs). (2) `3620a36a2` : `Module.HomeRoute`, membre statique de `Module` (premier écran d'une liste de routes, remplacé par l'accueil du module, params facultatifs), résolu par `getModuleTarget` et par les `run…Intents` en mode `'navigate'` ; `redirectToTab` compare le premier écran de l'onglet par son nom et lui donne les params ; `isAvailable(session)` sur l'intent `user` ; tests `open-module`, `redirect`, `intents`. (3) La bascule, non commitée : `EntModule`, 2 écrans et 4 modales (dont l'import des pièces jointes, sorti des modales globales), en-têtes `headerAction` / `headerMenu`, `withSession`, retours de l'édition par `redirect` + `getModuleTarget`, intents notification et `user` `message`, onglet à la place de `bmodule`. `module-config.ts`, `navigation/`, `notif-handler.ts` supprimés.
- Décidé (développeur) : entrée `home` (décision 11) ; `Module.HomeRoute` créé dans la classe (décision 10) ; importateur gardé dans le module, fusion avec `media/file-import` dans [later.md](later.md).
- Choix pris pendant les gestes, à relire (fiche §4 « Fait (commit 3) ») : libellés des boutons sans clé i18n du module (`ToDo`) ; `testID` ajoutés aux menus ; sortie du mode sélection au blur par une ref ; « Enregistrer le brouillon » ne réenregistre plus à la sortie (ref, pour que `redirect` aboutisse) ; params en `type` (contrainte de `StaticScreenProps`).
- Relecture (développeur) : le retour en haut de la liste ne marchait pas (`scrollToTop` absent de la ref de `react-native-swipe-list-view` v4, `scrollViewRef` inexistant). Corrigé à part dans `SwipeableList` (`4dcca9d5f` : `listViewRef` + `scrollToOffset`, retypage sur la v4, `tsc` 592) ; la liste des mails passe `listViewRef` (avec la bascule).
- Vérifié : `tsc` 611 (base 612), aucune erreur nouvelle par fichier ; ESLint du module 30 (79), toutes anciennes ; `npx eslint .` 1 690 ; Jest 671 / 671 (`media/source.test.ts` en échec connu) ; `migration-status --check` sans hausse ; `testID` existants et clés de stockage inchangés. **Pas testé dans l'app.**
- En suspens : relecture, commit de la bascule (fiche, `later.md`, `STATUS.md`, `inventaire-dev-comm.md` et SUIVI avec, `git add -f` pour `mails.md`), recette §3 dans l'app (surtout : retours de l'édition vers la liste depuis un autre onglet, mode sélection, menus sur Android pour `6ef4214de`, « Envoyer un message » depuis un profil).
- Prochaine étape : jouer `mails` dans l'app ; puis `HtmlContentView` → `RichEditorViewer` ou `timeline` (ouverture des notifications depuis le fil).

## 2026-12-15 — Bascule de `user` (`feat/navigation`)

- Fait : commit 1 commité par le développeur (`8cba17041`). Commit 2, la bascule : fichiers déplacés dans `src/modules/user`, `CoreModule` (`entTrackingName: 'MyAccount'`, `fileManager.avatar`), 9 écrans et 7 modales. Éditions par `navigateAsync` (le profil garde les valeurs rendues), ✓ par `headerAction`, `useConfirmRemove`. Email / mobile / MFA sur les templates d'`auth` : 4 écrans de l'onglet, plus la modale `user/mfa`. « Envoyer un message » par `useUserIntent('message')`, `UserCard` ne lit plus le service de `mails`. Accueil porté (remplace l'accueil provisoire) avec les liens `userMenu` (« Autres » triés avec ceux de `user`), thème, déconnexion par `useAuthFlows`. 4 façades `@deprecated` à l'ancien chemin ; supprimés : façades `debug` et `splashads`, `ModalsRouteNames.SplashAds`, `reducer/`, écrans des notifications push et morts.
- Choix pris pendant les gestes, à relire (fiche §4 « Fait (commit 2) ») : `return` ajouté aux éditions sans changement (sinon double retour avec `resolve`) ; `user/mfa` d'abord écran (glissé du bas, pour garder le `replace`), puis **modale ouverte par `navigateAsync`** qui rend `true` (décision 12 du développeur, à la relecture) ; proche sans `relatedId` omis de la sheet du message ; liens `configuration` des modules à la fin de la section ; `legal-title` → `header-title` ; 3 `testID` ajoutés (✓ des éditions).
- Vérifié : `tsc` 612 (base 639), aucune erreur nouvelle par fichier (comparée par chemin relatif dans le module, et hors du module) ; ESLint du module : 6 erreurs anciennes ; `npx eslint .` 1 738 (base 1 772) ; Jest 658 / 658 (`media/source.test.ts` en échec connu) ; `migration-status --check` sans hausse ; SUIVI régénéré (`user` : basculé, sans test, navigation ancienne 0). **Pas testé dans l'app.**
- En suspens : relecture, commit 2, recette §3 dans l'app (surtout email / mobile / MFA, éditions du profil, liens de l'accueil).
- Prochaine étape : `mails` (`/migrate-module src/framework/modules/mails`), qui déclarera l'intent `user` `message`.

## 2026-12-15 — Relevé de `user` pour la bascule (`feat/navigation`)

- Fait : relevé de l'ancien `user` (`src/framework/modules/user`, 74 fichiers, 15 écrans) et fiche [user.md](user.md) réécrite au format bascule ; le plan de réécriture du 2026-11-17 passe au backlog (store zustand, `Temporal`, sheets). Backlog : 20 points, dont 4 bugs à valider (éditions sans `return`, avatar cliquable seulement sans photo, erreurs avalées de `profileUpdateAction`, comparaison par référence des centres d'intérêt). Base : `tsc` 639 (40 dans `user`), ESLint des deux dossiers 41, `lint-all` 1 774, Jest 651 / 651. Override `neo/test` (développeur) gardé.
- Décidé (développeur) : **inverser le sens des dépendances** vers les autres modules. « Envoyer un message » par un nouvel **intent `user`** (verbe `message`, liste d'utilisateurs), que `mails` déclarera ; l'annonce du jour par un lien `entries.userMenu` de `splashads` (« route + visibilité »), ordres mêlés avec les liens de `user` ; enums de « Qui sommes-nous » dans `appConf` (le framework ne dépend plus du module). Notifications push : décision du 2026-11-16 gardée. Route d'accueil `user` ; éditions par `navigateAsync` ; email / mobile / MFA sur les templates d'`auth`, même lot ; `matchEntcoreApp: 'Directory'` repris.
- Règle ajoutée à [CONVENTIONS.md](../CONVENTIONS.md) (« Dépendances entre modules ») et condition d'arrêt dans [BASCULE.md](../BASCULE.md), à la demande du développeur : un `EntModule` peut dépendre d'un `CoreModule` (de préférence par un intent), pas d'un autre `EntModule` (inverser). Conséquences pour `user` : il devient un `CoreModule` (`entTrackingName` passe dans la config commune, `matchEntcoreApp` abandonné), upload de l'avatar par `workspace` gardé avec `ToDo` (chantier dans [later.md](later.md)).
- Relevé : `902f3e978` de dev/comm (`user`, écran des notifications envoyées du module `home`) sans objet sur `feat/navigation`.
- Commit 1 (évolution du framework), après accord du développeur : `entTrackingName` commun (tracker pour tout module), intent `user` (`runUserIntents`, `useUserIntent`, test), liens `userMenu` vers un écran ou une modale avec `useParams` / `useVisible` (`useUserMenuEntryRoute`), lien de l'annonce du jour déclaré par `splashads`, enums de « Qui sommes-nous » dans `appConf`, ARCHITECTURE §2.3. Détail et choix d'implémentation dans [user.md](user.md) §4. Vérifié : `tsc` 639 sans erreur nouvelle par fichier, typage des liens contrôlé par un fichier temporaire (`@ts-expect-error` sur modale sans params, mauvais params, route inconnue, `myApps` vers une modale), `npx eslint .` 1 772 (base 1 774), Jest 655 / 655 (`media/source.test.ts` en échec connu), `yarn migration-status --check` sans hausse. `yarn lint-all` répond « command not found: eslint » (`npx eslint .` utilisé). Non commité. Pas testé dans l'app (rien de visible : aucun écran ne rend encore les liens ni l'intent).
- Commit 1 revu avec le développeur : liens `userMenu` sans params, avec un `if(session)` synchrone (plus de `useParams` / `useVisible`) ; modale `splashads` sans params, URL recalculée ; stockage `{ date, available }` sans migration (`available ?? true`), aussi pour les plateformes « test » ; `page.exists` rend `false` sur une 4xx ; l'accueil provisoire de `user` affiche les liens « Autres » par `useUserMenuEntries` et appelle `useIsFocused()` pour les relire au retour (dans l'écran, pas dans le hook : demande du développeur). Défaut « annonce par plateforme, pas par compte » relevé dans [later.md](later.md). Revérifié : `tsc` 639 sans erreur nouvelle, typage des liens par fichier temporaire, `npx eslint .` 1 772, Jest 658 / 658 (même suite en échec), `migration-status --check` sans hausse. Pas testé dans l'app.
- En suspens : relecture et commit du commit 1.
- Prochaine étape : la bascule de `user` (commit 2), puis `mails`.

## 2026-12-15 — Relevé de `mails`, arrêté sur `user` (`feat/navigation`)

- Fait : relevé du module et fiche [mails.md](mails.md) (statut `à faire`, relevé). Onglet (`tabbar-mails`), écrans `mails` et `mails/details`, modales `mails/edit`, `mails/signature`, `mails/details/original-content`, plus la modale globale `attachments-import` (un écran du module, déclaré par `~/framework/navigation/modals`). Notifications `MESSAGERIE.SEND-MESSAGE`, visibles rechargés à la connexion, Carbonio. Backlog : 21 points, dont 2 bugs (« Retirer du dossier » proposé pour un mail ouvert par notification ; `session!` du droit de rappel). Base mesurée : `tsc` 639 (38 dans le module), ESLint du dossier 79, `lint-all` 1 774 (par `npx eslint .` : `yarn lint-all` répond « command not found: eslint »), Jest 651 / 651.
- Relevé : le retour d'une modale vers un écran d'onglet par `navigate(…, { pop: true })` peut ouvrir l'écran dans un autre onglet (`blog` aussi) ; `getModuleTarget` ignore un module sans `entries.myApps` ; deuxième convertisseur de menus après `workspace` ([later.md](later.md)).
- Décidé (développeur) : basculer **`user` d'abord** (le détail ouvre le profil de l'ancien `user`) ; retour de l'édition vers la liste par `navigation.redirect` + `getModuleTarget`, et plus généralement les changements d'écran après une création ; **changement de comportement** : en mode sélection, la barre d'onglets reste visible, et quitter l'écran ramène au mode normal (décision 2 de la fiche).
- Règle ajoutée à [CONVENTIONS.md](../CONVENTIONS.md) (« UI », à la demande du développeur) : changer d'écran après une création par `navigation.redirect` + `getModuleTarget`, jamais par `navigate(…, { pop: true })`.
- En suspens : questions 1 (route d'accueil), 2 (modale d'import ; comparée à `media/file-import` à la demande du développeur), 4 (onglet à la place de `bmodule`), 7 (`fromFolder` d'un mail ouvert par notification). Aucun code touché. Fiche à ajouter avec `git add -f`.
- Prochaine étape : la bascule de `user` (spécifiée, [user.md](user.md)), puis reprendre `mails` avec `/migrate-module src/framework/modules/mails`.

## 2026-12-15 — Relecture de `homework-assistance` (`feat/navigation`)

- Fait : écrans en un seul fichier (`screens/home.tsx`, `screens/request.tsx`), règle ajoutée à CONVENTIONS « Dossier d'un écran » (écran sans `styles.ts` ni types à réexporter). `/code-review` sur le travail non commité : 5 constats, 4 corrigés (fiche, décisions 11 et 13) : statut de la réponse d'envoi refusé seulement s'il est explicitement autre que `OK` ; marge du bas sur iOS rétablie ; plantage sur une liste d'établissements vide ; chargement partiel de l'accueil relancé. Valeurs en dur des styles laissées (point 17).
- Décidé (développeur) : rien ne peut être testé dans l'app, aucune plateforme accessible n'a l'app (décision 12) : on avance à l'aveugle.
- Vérifié : `tsc` 639, identique fichier par fichier ; ESLint du dossier 0 ; 19 tests du module ; `migration-status --check` vert. **Pas testé dans l'app.**
- En suspens : commit unique (bascule dans l'index ; une partie de l'assainissement y a été ajoutée par le développeur pendant sa relecture). Recette §3 dès qu'une plateforme sera disponible.
- Prochaine étape : la bascule suivante (`mediacentre`, `form`).

## 2026-12-14 — Bascule de `homework-assistance` (`feat/navigation`)

- Fait : relevé et fiche [homework-assistance.md](homework-assistance.md), puis bascule. `EntModule` sur place (`entries.myApps`, scope `homework-assistance`, `hasRight` sur le droit `send`, `redux` gardé), `module-config.ts` et `navigation/` supprimés. Préfixe d'actions `HOMEWORK_ASSISTANCE_` et accès au state dans `actions/namespace.ts`, comme `homework`. Les deux écrans passent en `defineScreen` + `withSession(connect(…))` + `useNavigation()`. Imports d'`auth` vers `~/modules/auth`. Registre : `src/app/config/modules.ts`.
- Décidé (développeur) : `matchEntcoreApp: 'Homework-assistance'`. L'ancienne valeur `'/homework-assistance'` était une adresse : dans le nouveau système, `matchEntcoreApp` et `hasRight` sont cumulés, donc le module aurait été indisponible. Route d'accueil `homework-assistance`. Recette manuelle au lieu de flows Maestro.
- Vérifié : `tsc` 645 → 641, comparé fichier par fichier : aucune erreur nouvelle, les 4 TS1205 des `index.ts` des écrans sont parties. ESLint du dossier 37 → 32, `lint-all` 1 811 → 1 806, Jest 632 / 632 (échec connu de `media/source.test.ts`). `migration-status --check` vert, puis SUIVI : `basculé, sans test`, navigation ancienne 0. Aucun `testID` ni clé de stockage. **Pas testé dans l'app.**
- En suspens : relecture, recette §3 dans l'app (parent avec enfants, élève, envoi réel), commit unique (fiche à ajouter avec `git add -f`). Backlog : 15 points (fiche §5), dont un bug (un `status` différent de `OK` passe pour un succès).
- Assainissement (`/sanitize-module`, tous les sujets, même commit que la bascule : décision 4 de la fiche ; la bascule est dans l'index, l'assainissement hors de l'index) : `connect` (avec `try-action`), `structure` (service + transport, modèle + actions), `performance`, `styles`, `dette`, `erreurs`. Sans objet : `classes`, `api-publique`, `droits`, `ui` ; `temporal` reporté.
- Décidé (développeur) pour l'assainissement : Redux gardé (`useSelector`, le store reste partagé par les deux écrans, les `Moment` y restent, noté) ; bug du `status` ≠ `OK` corrigé (toast d'erreur) ; `FeedbackMenu` laissé tel quel.
- Vérifié après l'assainissement : `tsc` 641 → 639, aucune erreur nouvelle ; ESLint du dossier 32 → 0 ; `lint-all` 1 806 → 1 774 ; Jest 632 → 648 (16 tests du module) ; `migration-status --check` vert ; aucun `testID` touché. **Pas testé dans l'app.**
- Relevé : `~/framework/util/date` charge React Native, une règle pure qui l'importe ne se teste pas ([later.md](later.md)). Incident : `git rm --cached` a sorti deux fichiers de l'index pendant l'assainissement ; leur version de bascule a été remise.
- En suspens : relecture, recette §3 et §9 dans l'app (parent avec enfants, élève, envoi réel, marge du bas sur iOS), commit unique. Backlog restant : 5 points (fiche §5).
- Prochaine étape : la bascule suivante (`mediacentre`, `form`).

## 2026-12-14 — Bascule et assainissement de `news` (`feat/navigation`)

- Fait : relevé et fiche [news.md](news.md), puis bascule. `EntModule` sur place (`entries.myApps`, scope `actualites`, `redux` gardé), `module-config.ts`, `navigation/` et `notif-handler.ts` supprimés, `intents.ts` (`NEWS` × 4 événements → `news/details` par `infoId` ; `THREAD-SHARED` → `news`). Écrans en `defineScreen` + `withSession` ; menu « options » du détail en `headerMenu` (`testID` `news-details-options`, `news-details-delete`) ; `usePreventRemove` + helpers de l'ancienne navigation → `useConfirmRemove`. `thumbnail-thread` passe au nom `'news'`. Registre : `src/app/config/modules.ts`.
- Décidé (développeur) : route d'accueil `news` inchangée ; recette manuelle au lieu de flows Maestro ; bouton retour personnalisé supprimé, l'accueil recharge toujours les pages déjà vues en une requête (`page` lu par une `ref`). Dans la bascule : le détail ouvert par une notification reçoit `infoId` (comme `schoolbook`) ; `mapDispatchToProps` sans son second paramètre (`ownProps` typé par `withSession`).
- Vérifié : `tsc` 648 → 646, comparé fichier par fichier : aucune erreur nouvelle, 2 parties ; ESLint du dossier 33 → 24 (fichiers touchés : 3, déjà là) ; `lint-all` 1 844 → 1 835 ; Jest 620 / 620 (échec connu de `media/source.test.ts`) ; `migration-status --check`, puis SUIVI : `news` `basculé, sans test`, navigation ancienne 0. **Pas testé dans l'app.**
- Assainissement (`/sanitize-module`, tous les sujets, même commit que la bascule : décision 6 de la fiche ; la bascule est dans l'index, l'assainissement hors de l'index) : `connect` (plus de `connect(`, thunks → `actions.ts`, reducer et `redux` retirés), `structure` (`getModuleTransport('news').accountFetch`, `service/types.ts` + `adapter.ts`, `model/business.ts` remplace `rights.ts`, `audience` par `~/modules/audience`), `performance` (chargement au focus seul par `useEffectEvent` : plus de rechargement au choix d'un fil ni quand l'objet session change), `styles`, `dette`, `erreurs`. Sans objet : `try-action`, `classes`, `api-publique`, `droits`, `ui` ; `temporal` reporté (framework).
- Décidé (développeur) pour l'assainissement : l'échec d'un rafraîchissement garde la liste ; une notification sans id lisible ouvre le détail en erreur, comme avant la migration (revoit la décision 1) ; 4 corrections visibles (index 0 du commentaire, erreur de suppression, un seul chargement au choix d'un fil, détail rechargé si ses params changent). Pris seul, sans effet visible : l'icône du fil d'un détail ouvert par notification reste une URI brute (point 25) ; l'erreur `tsc` de `HorizontalList` reste (framework, [later.md](later.md)).
- Vérifié après l'assainissement : `tsc` 646 → 645, aucune erreur nouvelle ; ESLint du dossier 24 → 0 ; `lint-all` 1 835 → 1 811 ; Jest 620 → 632 (12 tests du module) ; `migration-status --check` vert ; aucun `testID` touché. **Pas testé dans l'app.**
- Revue (`/code-review`) : garde-fou ajouté dans `fetchNextPage` (une seule page suivante à la fois, sinon doublons) ; `PaginatedFlashList` envisagé, bloqué par le total que l'API ne donne pas ([later.md](later.md)) ; rechargement au focus qui pouvait écraser un filtre, corrigé : chaque chargement de la liste remplace les précédents et une réponse en retard est ignorée (fiche, point 29).
- Relecture : `withSession` posé sur la déclaration de la fonction (`const X = withSession<StaticScreenProps<…>>(function ({ session }) {…})`), sans type de props qui ajoute `session`, dans les deux écrans de `news` et dans `myapps/favorites-reorder`, le seul autre écran écrit autrement. L'accueil de `news` avait besoin d'un type de retour explicite : son `return` appelait `renderPage()`, dont les dépendances mènent à `navigation`, typée à partir des routes de tous les modules (cycle qui casse les types des routes de toute l'app, +38 erreurs). La liste est sortie en composant (`NewsHomeList`) : plus de cycle, plus d'annotation. Fragments essayés : sans effet. Règle notée dans CONVENTIONS « Session dans un écran ». L'extraction a montré que l'indicateur de rafraîchissement ne s'affichait jamais, déjà avant la migration (`REFRESH` jamais posé) : corrigé avec un booléen `isRefreshing` tenu jusqu'à la fin du rechargement, qui ne reste pas bloqué si un fil est choisi pendant ce temps (fiche, point 30).
- En suspens : relecture (bascule dans l'index, assainissement hors de l'index), recette §3 et §9 dans l'app (enseignant, élève ou parent ; push `NEWS` réelle ; marge du bas du champ de commentaire sur iOS), commit unique. Backlog restant : 9 points (fiche §5).
- Prochaine étape : la bascule suivante (`mediacentre`, `form`, `homework-assistance`), ou `HorizontalList` (framework).

## 2026-12-14 — Relevé des connecteurs, reporté (`feat/navigation`)

- Fait : relevé des 10 connecteurs de `src/framework/modules/connectors/`, consigné dans [connectors.md](connectors.md) (code, historique git, déclarations natives). Rien n'est basculé ni modifié dans le code.
- Constaté : depuis la v1.17.0, « Mes applis » charge les connecteurs depuis le backend et ouvre leur adresse (développeur) ; le carnet de bord de Pronote est dans le widget. 6 connecteurs (`creativeschool`, `element`, `myClasse77`, `myStage77`, `salvum`, `wekan`) n'ajoutent qu'une URL en dur. 4 font plus : `moodle` ouvre l'app native si elle est installée (schéma `moodlemobile` déclaré dans le manifeste Android et l'`Info.plist`), `peertube` remplace une adresse `/auth` par une URL OAuth2 en dur, encodée deux fois exprès (AMV2-423), `lvs` demande le lien final au serveur (`noRedirect=true`), `pronote` ajoute `mobile.html`, calcule le droit par `casType` et propose le choix de l'établissement (INTEG-1366). `moodle` et `peertube` sont propres à lyceeconnecte.
- Décidé (développeur) : connecteurs **traités plus tard** ; ils sortent de la vague 1 (reste `homework-assistance`). STATUS, later.md et README à jour.
- En suspens : fiche §4 (supprimer les 6 simples ? forme du portage des 4 autres ? `lvs` et `peertube` encore utiles ? rattacher `moodle` et `peertube` à leur marque ?).
- Prochaine étape : `homework-assistance` ou la suite de la vague 3, sur demande.

## 2026-12-14 — État des lieux, `collaborativewall` hors migration (`feat/navigation`)

- Fait : état des lieux au commit `1d7fdc661`. STATUS mis à jour : `nabook`, `scrapbook` et `schoolbook` commités ; push ouvertes par `intents.notification` (B1 levé à moitié, reste le fil) ; chantier intents / redirection noté fait ; nouveaux chantiers transverses `HtmlContentView` → `RichEditorViewer` et synchronisation avec `feat/rn86` ; prochaines étapes revues. SUIVI régénéré.
- Décidé (développeur) : **`collaborativewall` hors migration**. Pas basculé, pas inclus dans l'app : code mort intentionnel en attendant que le client web soit compatible ; ses 2 erreurs `tsc` (depuis `WebResourceViewer`, décision 6 de [scrapbook.md](scrapbook.md), révisée) restent. Écrit dans INTENT §4 et STATUS. Le suivi calculé le compte toujours parmi les modules anciens, comme les `widgets/*`.
- Constaté : 19 modules sur 45 passés ; 21 restent à basculer, plus `timeline` (hors `widgets/*`, `collaborativewall` et ancien `user`). `dev/comm` a 15 commits après `98236fb1f`, dont `c5dac5eee` (notifications ouvertes dans l'onglet de leur module). `feat/navigation` part de `feat/rn86` au 2026-11-27 ; `feat/rn86` a avancé depuis.
- Vérifié : `migration-status` (aucun compteur remonté). Pas de code modifié : `tsc` et `lint-all` non relancés.
- Prochaine étape : vague 1 (connecteurs), sur demande.

## 2026-12-12 — `openUrl` et redirection abandonnée (`feat/navigation`)

- Constaté (revue) : une URL prise par le gestionnaire d'URL faisait résoudre `openUrlAsync` à `true` (et appeler `onSuccess`) dès que la redirection démarrait, même si elle s'arrêtait ensuite parce que l'utilisateur restait sur un écran à `useConfirmRemove`.
- Fait : la redirection dit son issue. `usePendingNavigationStore` garde des étapes `{ run, drop }` (`clearPendingActions` appelle `drop`) ; `runSteps` rend une `Promise<boolean>` (`true` après `then`, `false` si abandon, y compris un `usePreventRemove` sans confirmation) ; `redirect`, `leaveScreens`, `pushInTab` la propagent (typée sur `RedirectToTab`). `UrlHandler` rend `false` (navigateur) ou la promesse de l'ouverture ; `useUrlOpening` rend celle de `redirect` ; `openUrlAsync` la rend telle quelle. Mock du test `linking` adapté. ARCHITECTURE §3.2 et arborescence.
- Vérifié : `tsc` 648 ; `lint-all` 1 844 ; Jest 620 / 620 (échec déjà connu de `media/source.test.ts`). Dans l'app (iOS, Android ; banc retiré : intent d'URL `/banc` et entrée « Mes applis » temporaires sur `amodule`, modale à `useConfirmRemove`) : rester → `onCancel` ; quitter → `onSuccess` et `amodule/details` ouvert dans l'onglet. Pas testé avec Nabook (le compte de test ne l'a pas).

## 2026-12-12 — Ressource ouverte depuis une modale (`feat/navigation`)

- Constaté (revue) : un lien de ressource touché dans un contenu affiché en modale ne faisait rien : `useOpenMedia` poussait les routes de l'intent depuis la modale, et la pile racine n'a pas les écrans des onglets.
- Décidé (avec l'utilisateur) : la ressource s'ouvre dans l'**onglet courant**, pas dans celui du module (`useOpenMedia` sert dans plusieurs onglets : myapps → blog, communautés, homework) ; les modales sont fermées d'abord. Le choix du mode reste à l'appelant de l'intent (`'navigate'` ici).
- Fait : `navigation.pushInTab(routes)` (`useNavigation`, `createPushInTab` dans `util/redirect.ts`) : quitte les modales (confirmations de `useConfirmRemove`), pousse les routes sur la pile de l'onglet courant, ouvre une modale finale par-dessus. `openResource` s'en sert ; tests de `open-media` mis à jour (mock de `~/app/navigation-new`). ARCHITECTURE §2.3 et §3.2.
- Vérifié : `tsc` 648 ; `lint-all` 1 844 ; Jest 620 / 620 (échec déjà connu de `media/source.test.ts`). Dans l'app (iOS, Android, banc retiré) : ressource blog depuis la modale d'`amodule` → modale fermée, Blog dans l'onglet `amodule`, retour vers son accueil ; depuis l'accueil d'`amodule` : inchangé.

## 2026-12-12 — Modale en fin de redirection (`feat/navigation`)

- Constaté (revue) : l'intent de notification de `scrapbook` rend la modale `scrapbook/details` ; `getModuleTarget` la mettait dans la pile de l'onglet, qui n'a pas cette route (la push n'ouvrait pas le scrapbook). Les types laissaient passer : `RedirectRoute` réunissait écrans et modales.
- Décidé (option B, avec l'utilisateur) : la forme onglet de `redirect` accepte une modale **en dernière route** ; `redirectToTab` la met de côté, montre l'onglet avec les écrans, puis ouvre la modale dans la pile racine (dans le même `requestAnimationFrame` pour un onglet dont la pile n'a jamais changé). Écartée : séparer la modale dans `getModuleTarget` et enchaîner deux `redirect` (il ne dit pas quand il a fini).
- Fait : `RedirectScreenRoute` / `RedirectModalRoute` / `RedirectRoutes` (`readonly [...écrans, écran | modale]`) ; `IntentRoutes = RedirectRoutes` ; `ModuleRoutes<Name>` pour `getModuleTarget`, avec `NoInfer` (une route d'un autre module était acceptée, déjà avant). ARCHITECTURE §2.3 et §3.2, BASCULE geste 19.
- Vérifié : `tsc` 648 (inchangé) ; sonde de types (modale avant un écran et route d'un autre module refusées, modale finale acceptée) ; `lint-all` 1 844 (inchangé) ; Jest 620 / 620 (échec déjà connu de `media/source.test.ts`). Dans l'app (iOS, Android, banc retiré) : modale finale vers un autre onglet jamais changé (`requestAnimationFrame`), puis la fermer montre `myapps/home → blog/explorer` ; même onglet (iOS) ; `getModuleTarget('scrapbook', [scrapbook/details])` : modale au-dessus de « Mes applis » → Cahier multimédia. Pas joué : une vraie notification push de scrapbook.

## 2026-12-12 — Bascule de `nabook` (`feat/navigation`)

- Fait : `EntModule` sur place (`entries.myApps`, route `nabook` inchangée, scope et `matchEntcoreApp` `nabook`), écran en `defineScreen` + `withSession` (`refreshOneSessionId`, `session.platform`, `useNavigation().goBack`), `intents.ts` avec le premier `intents.url` (lien qui finit par `nabook`, geste 22). Supprimés : `module-config.ts`, `navigation/` (plus de façade : `linking` ne l'importe plus), `notif-handler.ts` (gabarit vide, sans intent), `screens/home/types.ts`. Registre : `src/app/config/modules.ts`.
- Vérifié : `tsc` identique fichier par fichier (648) ; ESLint du module 25 → 9, toutes déjà là ; `lint-all` 1 860 → 1 844 ; Jest 620 / 620 (échec déjà connu de `media/source.test.ts`) ; `migration-status --check`. Dans l'app (iOS, Android, banc retiré) : écran, erreur et « Retour » ; lien capté sans confirmation dans « Mes applis » (avec un `matchEntcoreApp` temporaire), lien vers le navigateur quand le module n'est pas disponible.
- En suspens : accueil, bienvenue, code élève et lien onelink non joués (aucun compte de test n'a Nabook). Non commité.
- Prochaine étape : relecture, recette avec un compte Nabook, commit de la bascule ; puis `/sanitize-module src/framework/modules/nabook` (backlog §5 : 15 points).

## 2026-12-12 — Intents, redirection, ouverture des URL (`feat/navigation`)

- Fait : `redirect` réécrit (forme écran : retour à l'écran de mêmes params ou ouverture par `navigate` au-dessus du premier écran de l'onglet ; forme onglet `'$tab/x'` avec `{ state: { routes } }` ; modales quittées d'abord ; confirmations de `useConfirmRemove` à chaque étape). `getModuleTarget` / `useModuleTarget` / `createModuleTarget` et `useOpenModule` réécrit dessus, tout dans `navigation-new/hooks/open-module.ts`. Intents : `getRoutes(data, mode)` rend une liste de routes `{ name, params }`, `run*Intents` rendent `{ module, routes }` ; `blogPostRoutes` exporté. Push : `getModuleTarget` + `redirect`. Ressource : routes poussées dans l'ordre. `intents.url` + `runUrlIntents`, `setUrlHandler` dans `linking` (cas Nabook retiré), `useUrlOpening` dans le layout des onglets. Règle ESLint contre `navigate` / `push` vers un onglet. Docs : ARCHITECTURE §2.3 et §3.2, BASCULE (geste 19 réécrit, geste 22), framework.md, fiche nabook, later.md.
- Décidé : routes des intents en objets `{ name, params }` (une seule forme avec `redirect` et `getModuleTarget`) ; dernière étape de la forme écran par `navigate` (jamais deux fois le même écran à la racine d'un onglet) ; gestionnaire d'URL global accepté comme exception, commentée (`openUrl` sans dépendance à React, aucun appelant modifié) ; Nabook s'ouvrira dans « Mes applis », modales fermées (fiche nabook, décision 7).
- En suspens : fil de notifications (mode `'navigate'`), redirections après une création, liens profonds ([later.md](later.md)). Push testée avec des notifications construites, pas avec une vraie notification FCM ; lien de la plateforme hors session non testé dans l'app.
- Prochaine étape : bascule de `nabook` avec son `intents.url` (geste 22), sur demande.

## 2026-12-08 — Bascule de `schoolbook` (`feat/navigation`)

- Fait (non commité, override `neo/test` du développeur gardé) : `schoolbook` en `EntModule` sur place ([schoolbook.md](schoolbook.md) §4) : routes `schoolbook` (accueil), `schoolbook/word-details`, `schoolbook/word-report`, modales `schoolbook/word-recipients` et `schoolbook/word-reminder` (`transparentModal`, à la place des deux `ModalBox`, dans `SchoolbookModalCard` copiée de `workspace`) ; `intents.ts` (`intents.notification` `SCHOOLBOOK`) ; menus d'en-tête en `headerMenu` ; `withSession` autour des `connect`. À la demande du développeur, backlog 3, 5, 7, 8, 9, 14, 15, 18, 19 traités dans la bascule : `model/` (types, règles et droits, 10 tests), plus de `redux`, une seule confirmation de sortie dans l'écran de détail, `useFocusEffect`, `PageView` retiré, `useCallback`, écrans et composants en dossiers. Supprimés : `module-config.ts`, `navigation/`, `notif-handler.ts`, `reducer.ts`, `rights.ts`.
- Décidé (développeur) : route d'accueil sans suffixe ; l'intent lit l'id du mot dans l'URI (param `notification` retiré) ; `HtmlContentView` gardé, à remplacer par `RichEditorViewer` ([later.md](later.md)) ; pas de flow Maestro ; 9 points du backlog dans la bascule ([schoolbook.md](schoolbook.md) décisions 1 à 5). Agent : carte des modales recopiée de `workspace`, mise en commun notée dans [later.md](later.md) (décision 6).
- Vérifié : `tsc` 655 → 651, aucune erreur nouvelle par fichier (un cycle de types créé en route, qui cassait le typage de toutes les routes, corrigé : fiche §4 et §8) ; ESLint du module 12 → 0 ; `lint-all` 1 872 → 1 860 ; Jest 611 / 611 (+10, `media/source.test.ts` en échec, déjà) ; `--check` passe ; aucun `testID` ni storage avant, clés i18n inchangées ; bundle de dev iOS construit. **Pas testé dans l'app.** `/code-review` (high) : aucun bug bloquant, 4 points notés au backlog ([schoolbook.md](schoolbook.md) §5, 20 à 23), dont un bug qui existait déjà (notification sur un autre mot quand le détail est déjà affiché).
- En suspens : relecture humaine ; recettes §3 dans l'app ; commit (fiche à ajouter avec `git add -f`).
- Prochaine étape : relecture (écrans en `useFocusEffect`, confirmation de sortie unique, modales, `intents.ts`), recettes §3 (enseignant avec et sans droit, parent à 1 et à 2+ enfants, élève), commit ; puis `collaborativewall`.

## 2026-12-08 — Bascule de `scrapbook` (`feat/navigation`)

- Fait (non commité, override `neo/test` du développeur gardé) : `scrapbook` en `EntModule` sur place ([scrapbook.md](scrapbook.md) §4) : route `scrapbook` (accueil, template d'`explorer`, `screens/explorer.tsx`) et modale `scrapbook/details` (`fullScreenModal`, param `scrapbookId`) ; `intents.ts` (`intents.notification` `SCRAPBOOK`, `intents.resource` `scrapbook`) ; `scrapbookUriParser` dans le service ; supprimés : `module-config.ts`, `navigation/`, `notif-handler.ts`, `store.ts` (geste 21), `model/`, code mort du service, `screens/home/`, `types.ts` et `styles.ts` orphelins. Hors du module : registre ; façade `createResourceExplorerNavBar` d'`explorer` supprimée (`explorer` basculé, [explorer.md](explorer.md) décision 16) ; `WebResourceViewer` (framework) aux API nouvelles (`useNavigation`, `useSession`, `refreshQueryParamToken`, `webResourceViewerOptions`).
- Décidé (développeur) : route d'accueil sans suffixe ; `headerHeight` supprimé ; points 1, 3 à 6 du backlog et `WebResourceViewer` traités dans la bascule ; `collaborativewall` cassé jusqu'à sa bascule ([scrapbook.md](scrapbook.md) décisions 1 à 6).
- Vérifié : `tsc` 659 → 655, seules nouvelles erreurs : `collaborativewall/screens/viewer/screen.tsx` TS2614, TS2322 (attendues) ; ESLint des fichiers touchés sans erreur ; `lint-all` 1 878 → 1 872 ; Jest 601 / 601 (`media/source.test.ts` en échec, déjà) ; `--check` passe ; `testID` et clés de stockage inchangés ; bundle de dev iOS construit. **Pas testé dans l'app.**
- Fait ensuite (demande du développeur) : `PageView` retiré de `WebResourceViewer`, remplacé par un `View` (`styles.page` avec `flex: 1`) ([scrapbook.md](scrapbook.md) décision 7). `tsc` 655 identique par fichier, ESLint du dossier sans erreur, bundle de dev iOS construit. **Pas testé dans l'app** (fond et plein écran du cahier, écran d'erreur).
- En suspens : forme de l'URI des notifications `SCRAPBOOK` à vérifier (`ToDo(scrapbook-migration)` dans `intents.ts`) ; commit (fiche à ajouter avec `git add -f`).
- Prochaine étape : relecture (`WebResourceViewer`, `intents.ts`, `scrapbookUriParser`), recette §3 dans l'app (« Mes applis » → Cahier Multimédia, dossier, cahier en plein écran, rotation, fermeture), commit ; puis `collaborativewall`.

## 2026-12-08 — État des lieux de la migration (`feat/navigation`)

- Fait : état des lieux à partir des fiches, du journal et du suivi recalculé (16 modules sur 45 passés, HEAD `5f4cd1b45`). STATUS mis à jour : en-tête, statuts « non commité » remplacés par les commits (`audience` `1a6fbb226`, `blog` + `comments` `6a7551f28`, `explorer` `99c334c12`, `wiki` `5fc630a51`, `workspace` `8ad0f4c60`, `splashads` `3e5a402dd`, `debug` `dcd1a5c06`, thème `3c9ff2e89`, `homework` `5f4cd1b45`) ; avancement des vagues (1 et 3 pas commencées, 2 et 4 faites) ; compteurs relevés à nouveau (façades `auth` 307 imports / 221 fichiers, `media-deprecated` 29, ancienne navigation 30, façades `audience` pour `news` et `communities` seulement) ; prochaines étapes réécrites. later.md : 3 lignes réglées retirées (types de `wiki` pris à `explorer`, `native-viewer` sur l'ancienne API `media`, contrat de route d'`explorer`). SUIVI régénéré.
- Relevé : les préalables de `homework` cités avec `dd9922d3b` et `8c9376aea` sont sur la branche sous `77f508b8c` et `874575ebd` (rebase). `.claude/` est ignoré par git : `homework.md`, `workspace.md`, `splashads.md`, `theme.md`, `inventaire-dev-comm.md` ne sont pas commités, `debug.md` est perdue. `origin/dev/comm` (local) a 5 commits après `98236fb1f`.
- Vérifié : documentation seulement, pas de code touché.
- Fait ensuite : les 5 fiches non suivies sont commitées avec `git add -f`.
- Prochaine étape : recettes dans l'app (priorité `homework`, `workspace`, `blog`, `wiki`), puis `scrapbook`.

## 2026-12-08 — `rich-text/native-viewer` sur les API migrées (`feat/navigation`)

- Fait (non commité, demande du développeur) : le lecteur de contenu riche sans WebView (`src/framework/components/inputs/rich-text/native-viewer`, utilisé par `RichEditorViewer` et `comments`) était cassé par la migration : `openMedias(navigation, …)` n'existe plus dans la façade `~/framework/modules/media` (toucher une image, une pièce jointe ou un média plantait), `openUrl` ne renvoie plus de promesse, `selectors.session` ne prend plus d'argument. Passé à `useOpenMedia().openMedias`, `useSession()` (`~/modules/auth/store/accounts`), types et pont `Image` de `~/modules/media` ; `sessionImageSource` retiré de l'aperçu d'image (le pont `Image` signe, origine de la plateforme seulement) ; `NavigationRootParams` et `react-redux` retirés.
- Vérifié : `tsc` 663 → 660 (les 3 erreurs du dossier), aucune nouvelle par fichier ; ESLint du dossier sans problème ; `lint-all` 1 880 inchangé ; pas de test Jest sur `rich-text` ; bundle de dev iOS construit. **Pas testé dans l'app.**
- Fait ensuite (demande du développeur) : `MediaButton` (`framework/components/media/button`, aperçu des vidéos, audios et iframes, importé par `native-viewer` et `htmlParser`) passe au pont `Image` de `~/modules/media/components` (au lieu de `media-deprecated`) et à `MediaType` de `~/modules/media/types`. Le poster est signé seulement pour l'origine de la plateforme, et a maintenant un placeholder et une icône de repli en cas d'erreur. Prop `referer` jamais lue, laissée. `tsc` 660 identique par fichier, ESLint du dossier sans problème, `lint-all` 1 880, bundle construit. **Pas testé dans l'app.**
- Fait ensuite (demande du développeur) : `src/framework/components/media/` vidé et supprimé : `MediaButton` et `MediaIcon` déplacés dans `src/modules/media/components/button/` (`button.tsx`, `icon.tsx`, un `styles.ts`, `types.ts`, comme `components/image/`) ; `MediaButton` exporté (nommé) par `~/modules/media/components`, `MediaIcon` interne ; `Image` importé de `components/image` (pas du barrel, qui exporte le bouton) ; 3 importeurs rebranchés, sans façade ; `MediaIconProps.icon` typé `SvgIconName` (erreur `tsc` antérieure) ([media.md](media.md) §1). `tsc` 660 → 659, aucune nouvelle par fichier ; ESLint de `src/modules/media` sans problème ; `lint-all` 1 880 → 1 878 ; bundle de dev iOS construit. **Pas testé dans l'app.**
- Prochaine étape : jouer dans l'app un contenu riche avec image, pièce jointe, vidéo (avec poster), audio et lien (commentaire, ou billet de `blog`).

## 2026-12-08 — Bascule de `homework` (`feat/navigation`)

- Fait (non commité, override `neo/test` du développeur gardé) : `homework` en `EntModule` ([homework.md](homework.md) §4) : `module-config.ts`, `navigation/`, `notif-handler.ts`, `selectedDiary` (action et reducer) supprimés ; `actions/namespace.ts` (préfixe `HOMEWORK_`, `getHomeworkState`) ; `intents.ts` ; liste des devoirs en template `templates/task-list/` (charge les devoirs et le cahier au montage et quand `diaryId` change) ; 5 écrans `defineScreen` et la modale `homework/create` (`defineModal`) ; `HomeworkExplorer` exporté pour l'accueil ; `homework` dans `src/app/config/modules.ts` et à la place de `cmodule` dans la liste `'1D'` de `tabs.ts`. `ToDo(homework-migration)` : workflow de `timeline`, `popToTop` de `homework/select`, `createdEntryId` mort, libellé du menu « … ».
- Vérifié : `tsc` 677 → 663, aucune erreur nouvelle par fichier (le template porte les erreurs de `SectionList` déplacées) ; ESLint du module 15 → 6 (antérieures) ; `lint-all` 1 889 → 1 880 ; Jest 601 / 601 (`media/source.test.ts` en échec, déjà) ; `--check` passe ; `testID` inchangés, 3 ajoutés ; bundle de dev iOS construit. **Pas testé dans l'app.**
- Relevé : un import par défaut qui perd un namespace de types rend des params `any` et relâche le typage de toutes les routes (une erreur disparaît ailleurs) ; `StackNavigation` ne connaît pas les modales (`RootNavigation` pour la classe du template) ([homework.md](homework.md) §8). Backlog : 3 points ajoutés (19 à 21), 8 et 9 réglés.
- En suspens : flows Maestro proposés, pas écrits ; commit de la bascule (les préalables sont commités : `dd9922d3b`, `8c9376aea`).
- Prochaine étape : relecture (template, accueil, `setOptions` gardés, `RootNavigation`), recette §3 dans l'app (1D et 2D, un et plusieurs cahiers, enseignant et élève), commits.

## 2026-12-07 — Préparation de la bascule de `homework` (`feat/navigation`)

- Fait (non commité, override `dev/default` appliqué par le skill) : fiche [homework.md](homework.md) (relevé, comportements, gestes, backlog de 18 points) ; `dayselector` mort et dépendant de `homework` noté dans [later.md](later.md). `explorer` : prop facultative `onOpenFolder` du template (`templates/resource-explorer/types.ts`, `screen.tsx`), garde `isFocused` gardée dans le template ([explorer.md](explorer.md) décision 15).
- Décidé (développeur) : route d'accueil `homework` sans suffixe ; faire évoluer `explorer` avant la bascule, par `onOpenFolder` plutôt qu'une prop de route ([homework.md](homework.md) décisions 1 et 2).
- Vérifié : `tsc` 677 identique par fichier ; ESLint d'`explorer` sans erreur ; pas de test Jest sur `explorer`. **Pas testé dans l'app** (sans effet tant que personne ne passe `onOpenFolder`).
- Décidé ensuite (2026-12-08, développeur) : le cahier passe par les params (`diaryId`), plus par Redux (`selectedDiary` supprimé, intent de notification sans store) ; onglet en 1D (`levels: ['1D']`), libellé = nom de l'app du serveur, sans `labelI18n` ; d'où `entries.tab.levels` dans le framework avant la bascule ([homework.md](homework.md) décisions 3 à 5, STATUS, later.md).
- Décidé ensuite (2026-12-08, développeur) : la liste des devoirs devient un template (`templates/task-list/`), utilisé par l'accueil (un cahier) et par l'écran `homework/task-list`, qui charge aussi le cahier (titre, droits) ; onglets par niveau du thème : une liste de l'app plutôt que `entries.tab.levels` dans les modules ([theme.md](theme.md) D9 révisée, [homework.md](homework.md) décisions 5 et 6).
- Fait ensuite (2026-12-08, non commité) : `src/app/config/tabs.ts` (onglets par niveau, ordre d'affichage ; aujourd'hui les mêmes 4 onglets dans les deux niveaux) ; `getTabModules` résolu une fois au chargement (`loader.tsx`, `console.warn` pour un nom sans `entries.tab`), `useTabModules` le lit ; `useOpenModule` ne saute vers un onglet que s'il est dans cette liste ; `entries.tab.order` supprimé (type, `myapps`, modules de test, `order: 0` de l'ancien `timeline`) ; ARCHITECTURE à jour ; lignes de later.md retirées (sujet repris, `order` jamais lu).
- Vérifié : `tsc` 677 identique par fichier ; ESLint des fichiers touchés identique à `HEAD` (38, modules de test) ; Jest 601 / 601 (`media/source.test.ts` en échec, déjà) ; bundle de dev iOS construit. **Pas testé dans l'app** (onglets inchangés attendus : `amodule`, `bmodule`, `cmodule`, `myapps`).
- Fait ensuite (2026-12-08, demande du développeur, non commité) : `useCanOpenModule` fusionné dans `useOpenModule`, qui accepte tout nom et renvoie `false` sans naviguer si le module ne peut pas être ouvert ; `useOpenApp` (`myapps`) l'appelle et ouvre l'adresse de l'app sinon ; type `AllModulesWithMyAppsEntryNames` supprimé (plus lu) ; ARCHITECTURE à jour. `tsc` 677 identique par fichier, ESLint des fichiers touchés sans erreur, Jest 601 / 601. **Pas testé dans l'app** (ouvrir une app de « Mes applis » : module, onglet, ou navigateur).
- En suspens : flows Maestro proposés, pas écrits ; commit des onglets par niveau.
- Prochaine étape : relecture et commit des onglets par niveau, accord sur la fiche, puis la bascule.

## 2026-12-07 — Écran `file-import` vers `media` (`feat/navigation`)

- Fait (non commité, override `neo/test` du développeur gardé) : framework : `handlers` de `navigateAsync` (fonctions de l'appelant gardées hors des params, typées des deux côtés, `ScreenPromiseParams<Params, Result, Handlers>`) ; écran `rich-text/file-import` déplacé et assaini en modale `media/file-import` (`withSession`, `useConfirmRemove`, `headerRightActions`, pont `Image`, styles, performance), ouvert par `RichEditorForm` avec `navigateAsync` ; ancienne route `ModalsRouteNames.FileImport` supprimée ([media.md](media.md) §5). Corrige l'ajout de photos dans l'éditeur riche de `blog` (la route n'existait plus).
- Décidé (développeur) : une seule PR ; `handlers` type-safe plutôt qu'une fonction dans les params ; en-tête identique ([media.md](media.md) §5).
- Vérifié : `tsc` 683 → 678, aucune erreur nouvelle par fichier ; ESLint des dossiers touchés 18 → 14 (antérieurs) ; `lint-all` 1 897 → 1 893 ; Jest 601 / 601 (`media/source.test.ts` échouait déjà) ; `--check` passe. **Pas testé dans l'app.**
- Relevé : effet mort `importResult` dans `RichEditorForm` ([later.md](later.md)).
- Corrigé ensuite (validé par le développeur) : « Réessayer » ne relançait pas l'envoi (bug antérieur, [media.md](media.md) §5, décision 4) ; `tsc` identique par fichier.
- Commits : `840a4ebe2` (handlers), `e4a90dad8` (écran).
- Fait ensuite (demande du développeur) : dépendances à `workspace` relevées (migrés : `media`, `support` ; non migrés : `homework`, `mails`, ancien `user` ; framework : `rich-text`, `htmlParser`) ; `computeVideoThumbnail` remonté de `workspace/util.ts` (supprimé) dans `src/modules/media/util.ts`, 3 importeurs du framework rebranchés, sans façade. `tsc` identique par fichier (678), ESLint des fichiers touchés identique à `HEAD` (23, antérieurs), Jest 601 / 601.
- Fait ensuite (demande du développeur) : écrans anciens hors modules relevés : seul `PDFReader` (`framework/components/pdf`) ; supprimé avec `ModalsRouteNames.Pdf`, appelants (`user/legal-notice`, `SingleMediaCard`) passés à `useOpenMedia().openPdf`, sans URL rien ne s'ouvre (comme `openPDFReader`). `tsc` 678 → 677 (TS2554 de `SingleMediaCard` partie), aucune nouvelle ; ESLint : 2 erreurs antérieures (`legal-notice`, `connect`) ; Jest 601 / 601 ; `--check` : `legacyLines` 56 049 → 56 050 (la ligne `useOpenMedia()` dans l'écran ancien `legal-notice`), SUIVI régénéré. **Pas testé dans l'app.**
- Fait ensuite (vague 0, demande du développeur) : `media` : le carrousel masque son en-tête par `...headerLeftActions(), ...headerRightActions()` sans items (au lieu de `headerLeft: () => <Fragment />`, `unstable_headerLeftItems: () => []`, `headerRight` / `unstable_headerRightItems` à `undefined`) : sans effet visible, `media` passe à `basculé, sans test` ; ligne retirée de [later.md](later.md). `explorer` : rien à faire, sa `bascule incomplète` est voulue (façade gardée pour `scrapbook` et `homework`, décision 10), déjà commité (`99c334c12`). `support` : reste la recette dans l'app. `tsc` 677 identique par fichier ; ESLint de `media` sans erreur ; Jest 601 / 601 ; `--check` passe, SUIVI régénéré. **Pas testé dans l'app** (masquer / montrer l'en-tête d'un média en le touchant).
- Prochaine étape : relecture ; recette de [media.md](media.md) §5 sur iOS et Android ; « Mentions légales » (ancien `user`, pas joignable tant que `user` n'est pas basculé).

## 2026-12-07 — Assainissement de `workspace` (`feat/navigation`)

- Fait : tous les sujets enchaînés (`/sanitize-module`, plan d'ensemble), une PR par sujet, rien de commité ([workspace.md](workspace.md) §9) : `connect` (absorbe `try-action`), `classes`, `structure` service + `transport` (`namespace API`, un `adapter.ts` testé, `getModuleTransport('workspace')`), `structure` modèle (`model/` + `business.ts` testé, `store/` réduit aux deux types d'actions lus, `actions.ts` avec la session en paramètre), `performance`, `styles` (composants en dossiers), `dette`, `erreurs`, `api-publique` (`uploadWorkspaceFile(s)`, `discardUploadedFiles`, `util.ts` ; 11 importeurs rebranchés dans `support`, `user`, `homework`, `rich-text`, `htmlParser`), `ui` (`WorkspaceModal` → `workspace/folder-picker` (d'abord `workspace/destination`, renommé sur demande), `workspace/name-prompt` (d'abord `workspace/name`, renommé sur demande), `workspace/download` en `transparentModal`).
- Décidé : décisions 6 à 9 de la fiche (modales maintenant ; test de cache mort retiré ; toasts d'erreur, sélection vidée sur échec, index de `SHARE`, désélection fonctionnelle ; points d'entrée publics). Pris sans effet visible et signalés : `jest.config.js` transforme `query-string` (ES modules) pour les tests ; thunks morts non portés par `structure` ; arbre des dossiers plus trié en place ; `fetchWorkspaceFilesAction` relit le store après la requête. Écart visible : fond des modales à `UI_VALUES.opacity.modal` (0,4) au lieu de 0,7.
- Vérifié : `tsc` 687 → 683, aucune erreur nouvelle par fichier, module 5 → 1 (TS2344, framework) ; ESLint du module 6 → 0 ; `yarn lint-all` 1 904 → 1 897 ; Jest 569 → 601 tests (adapter 14, règles 18), suite `media/source.test.ts` toujours en échec (déjà avant) ; `migration-status --check` passe, SUIVI régénéré ; `testID` seulement ajoutés. **Pas testé dans l'app.**
- En suspens : jouer les recettes de §9 sur iOS et Android ; `temporal` (`displayPastDate`) ; TS2344 (classes de fichiers du framework).
- Revue (`/code-review`) : 7 points, 6 corrigés (fiche, décision 10 : 2 plantages, destination par défaut, rechargement du dossier d'arrivée, clés du sélecteur, toasts d'envoi) ; valeurs en dur des styles des modales laissées. `tsc` 683, ESLint du module 0, 601 tests.
- Prochaine étape : relecture PR par PR, puis parcours dans l'app.

## 2026-12-07 — Bascule de `workspace` (`feat/navigation`)

- Fait (non commité, override `neo/test` du développeur gardé) : fiche [workspace.md](workspace.md) ; `workspace` en `EntModule` sur place ([workspace.md](workspace.md) §4) : `index.ts` (`matchEntcoreApp`, `fileManager`, `entries.myApps`), `intents.ts` (deux `notificationIntent`), écran `workspace` en `defineScreen` + `withSession(connect(…))`, en-tête par `headerRightActions(headerMenu(…))` dans un `useLayoutEffect` (`MenuAction` traduits par `toHeaderMenuAction`, `testID` ajoutés), carrousel par `useOpenMedia().openCarousel`, préfixe `WORKSPACE_` local au reducer, imports d'`auth` repointés, ligne dans `src/app/config/modules.ts`. Supprimés : `module-config.ts`, `navigation/`, `notif-handler.ts`, `screens/file-preview/`. `hasRight` non porté (toujours vrai avec `matchEntcoreApp`).
- Décidé (développeur) : route `workspace` sans suffixe ; nombre sélectionné en titre du retour natif sur iOS (`headerBackTitle`, `headerBackButtonDisplayMode: 'default'`), en item après le retour sur Android ; `file-preview` supprimé (geste 21) ; pas de flows Maestro avant ([workspace.md](workspace.md) §6).
- Vérifié : `tsc` 697 → 687, aucune erreur nouvelle par fichier ; ESLint du module 11 → 6 (déjà là) ; `lint-all` 1 909 → 1 904 ; Jest 569 / 569 (`media/source.test.ts` échouait déjà) ; `--check` passe ; `testID` seulement ajoutés ; `SUIVI.md` régénéré (15 / 45). **Pas testé dans l'app.**
- Fait ensuite (décision du développeur) : `cli/migration-status.js` ne compte plus un `headerLeft` / `headerRight` remis à `undefined` dans `setOptions` ; seul `workspace` change (`basculé, sans test`, 190 fichiers sur l'ancienne navigation), `--check` passe.
- Prochaine étape : relecture ; recette §3 dans l'app (iOS et Android, surtout le nombre sélectionné) ; commit unique de la bascule.

## 2026-12-05 — Assainissement de `splashads` (`feat/navigation`)

- Fait (plan d'ensemble, non commité à la demande du développeur) : `structure` (service + transport) : `service.ts`, `deviceFetch` arrêté après 2 s ou à la fin de la session ; `structure` (modèle + actions) : `model/index.ts`, `model/business.ts` + 13 tests, `storage.ts` interne ; `temporal` : `moment` → `Temporal`, format stocké identique ; `performance` (écran) ; `dette` (log, cast, langues explicites) ; `api-publique` : `useOpenTodaySplashads` (`hooks.ts`), accueil de `user` rebranché, façades réécrites. Sans objet : `connect`, `try-action`, `classes`, `styles`, `ui`, `droits`. `erreurs` était dans le commit de bascule `395daa7b7`.
- Décidé (développeur) : `deviceFetch` ; langues à l'identique ; `temporal` maintenant ; un hook pour « Mon compte » ; rien commité pendant l'assainissement ([splashads.md](splashads.md) §6).
- Vérifié (override `dev/default`) : `tsc` 697 → 697, identique par fichier ; ESLint du module 0 ; `lint-all` 1 910 → 1 910 ; Jest 556 → 569 (`media/source.test.ts` échouait déjà) ; `migration-status --check` passe ; `testID` et clé de stockage inchangés. **Pas testé dans l'app.**
- Prochaine étape : relecture, découpage en commits par sujet ; recette §3 (1, 2, 3, 5, 7) avec le serveur local de test.

## 2026-12-04 — Navigation donnée à `onSessionStart`, bascule de `splashads` (`feat/navigation`)

- Fait : `onSessionStart(session, { signal, navigation })` n'est appelé qu'une fois la navigation prête. `SessionNavigation` et `SessionStartOptions` (`src/app/module-toolkit/types.ts`) ; `createSessionLifecycle` : démarrage en attente tant que la navigation n'est pas donnée, abandonné si la session finit avant, `attachNavigation` (renvoie de quoi la reprendre) ; flows : `attachNavigation` transmis ; `AppNavigation` : `onReady(navigation)` donne le conteneur ; `AppStartupHandler` : `useNavigationReady` (cache le splash, donne la navigation aux flows, la reprend au démontage). 5 tests dans `lifecycle.test.ts` ; `myapps/session.test.ts` passe la navigation. ARCHITECTURE §6, `framework.md`.
- Décidé (développeur) : la navigation passe par `onSessionStart` plutôt qu'une référence globale, un provider `sessionEffect` ou le déplacement du cycle de session dans un provider ([splashads.md](splashads.md) §6, 1). Branchement par `startup.tsx` et non dans `AppNavigation`, pour ne pas importer les flows d'`auth` dans la racine de `navigation-new` (risque de cycle, voir 2026-11-27).
- Vérifié (override `dev/default`, appliqué par le skill) : `tsc` 704, identique par fichier ; ESLint des fichiers touchés sans erreur ; `lint-all` 1 910 → 1 910 ; Jest 551 → 556 (`media/source.test.ts` échouait déjà). **Pas joué dans l'app** : au lancement avec une session restaurée, puis à la connexion, rien ne doit changer (`myapps` charge toujours ses favoris, l'enregistrement push a lieu).
- Commit dédié du framework : `71a2e8f0c` (amendé : `useNavigationReady(onReady)` reçoit la fonction à appeler, demande du développeur).
- Fait ensuite (non commité) : bascule de `splashads` ([splashads.md](splashads.md) §4) : `CoreModule` dans `src/modules/splashads` (`git mv`), modale `splashads` (`fullScreenModal`, `withSession`), `onSessionStart` → `checkAndShowSplashAds` (`actions.ts`) avec `navigation` et `signal` ; délai de la requête recréé à chaque appel (régression : le registre charge le fichier au démarrage) ; appel retiré de `timeline` ; écran retiré de l'ancien navigateur des modales (enum gardée pour l'ancien `user`) ; façades `@deprecated` ; registre. Lève le blocage B3.
- Décidé (développeur) : `src/modules/splashads`, `CoreModule`, route `splashads`, affichage indépendant de `timeline` et de l'accueil ([splashads.md](splashads.md) §6).
- Vérifié (bascule) : `tsc` 704 → 700, aucune erreur nouvelle par fichier ; ESLint du module 1 → 0 ; `lint-all` 1 910 → 1 908 ; Jest 556 ; `SUIVI.md` régénéré (`splashads` `basculé, sans test`, 14 / 45) ; `--check` échoue (58 448 → 58 456 lignes anciennes) à l'identique sur `HEAD` (`suivi.json` du 2026-11-27). **Pas testé dans l'app.**
- Relevé : `journal/debug.md`, référencé par STATUS, n'est pas dans le dépôt (non commité avec `debug`).
- Fait ensuite (demande du développeur) : « Annonce du jour » sur l'accueil provisoire de `src/modules/user` (import direct de `~/modules/splashads/storage`, `testID` `account-splashads`) ; `tsc` 700, ESLint du fichier sans erreur.
- Prochaine étape : relecture de la bascule ; dans l'app, jouer le lancement et la connexion (rien ne change pour `myapps` et les notifications push), puis la recette §3 de `splashads` sur une plateforme avec `splashads` ; commit unique de la bascule (fiche et suivi compris).

## 2026-12-03 — Mise à jour depuis dev/comm (`feat/navigation`)

- Traités : `19ad93683` (+ merge `6f857d53a`) noms d'app insensibles à la casse (timeline, push) ; `a904736ce` sources d'image comparées par valeur (`src/modules/media`) ; `faf0974d8` nouvelle palette `apps` (couleurs des applis, jours des devoirs), complétée depuis `complementary` ; releases `be82f69ee` / `170642722` non reprises.
- Reportés : messages flash de la home (étape 3) ; `useEntApp` sensible à la casse pour les notifications (étape 2).
- Écart validé par le dev : `palette.apps` complétée couleur par couleur et nuance par nuance depuis `complementary` (au lieu du `??=` de dev/comm).
- Commits du midi : `5178477db` tuiles de la home des communautés en `accent` (fait) ; bouton « voir plus » du widget cantine reporté à l'étape 3 (widget absent ici) ; release `98236fb1f` non reprise.
- Détail et point de synchronisation (`98236fb1f`) : [inventaire-dev-comm.md](inventaire-dev-comm.md), « Suivi de dev/comm ».
- Vérifié : `npx tsc --noEmit` 704 erreurs (aucune nouvelle, aucune dans `src/app/theme`) ; lint sans nouvelle erreur sur les fichiers touchés ; Jest `theme`, `myapps`, `media`, `notifications` passent, sauf `media/source.test.ts` (échec antérieur). Après `5178477db` : 705 erreurs, la nouvelle dans `framework/util/appConf.ts` (TS2352 sur `matomo: undefined`), due à l'absence d'override (fichiers de `src/app/override` restaurés), pas au lot ; lint propre sur `home-screen-tiles`.

## 2026-12-02 — Mise à jour depuis dev/comm (`feat/navigation`)

- Traités (dev/comm rebasée, nouveaux SHA) :
  - `82f0481ac` : même patch que `f7081d9be`, déjà inventorié ; reste pour l'étape 2 ;
  - `67893049c` : framework (`buttons/default`) et `myapps` faits ; home reportée ;
  - `e010a1cb6` (ex-`b1b71c086`, corrigé par push-force pour déplacer l'image par défaut) : ligne de navigation sans token, image surchargée par la marque, `!theme.is1D`.
  - `b557ea068` : couleur des boutons du navBar (`navBar.actionTint`, nouvel export `navBarActionColor`, appliqué dans `navigation-new` par plateforme) et couleurs du sélecteur de jours ; `WeekPicker` (widgets) reporté à l'étape 3.
- `navigation-new` : `hasNavigationLine` devient `isLegacyTheme` (= `theme.is1D`, exporté par `~/app/theme`), logique inversée : le thème 2D est le cas normal, le 1D (ancienne génération) une surcharge isolée, à supprimer avec les thèmes 1D.
- Détail et point de synchronisation (`b557ea068`) : [inventaire-dev-comm.md](inventaire-dev-comm.md), « Suivi de dev/comm ».
- Relevé puis corrigé sur dev/comm : l'image par défaut `assets/images/navigation/navigation-line.svg` manquait au commit ; ici, le fichier est présent et identique, à ajouter au commit.
- Vérifié : `tsc` identique à la fin du lot 8, lint propre sur les fichiers touchés, Jest 551. Après `b557ea068` : aucune erreur de lint ajoutée sur les fichiers touchés. **Correction** : les contrôles `tsc` de cette mise à jour étaient faux (`yarn -s ts-all` échoue sous Yarn Berry, compté « 0 ») ; recompté avec `npx tsc --noEmit` : 706 erreurs sur la branche, dont `tabsOptions` (type de `commonScreenOptions`, antérieur ; **corrigé** : `NativeStackNavigationOptions & BottomTabNavigationOptions`, 705 erreurs restantes) et 2 dans `mails` (`navBarActionColor` redevenu un `ColorValue` ; **corrigé** par `?.toString()` ; 704 erreurs restantes, dont `labelVisible` sur le `HeaderBackButton` de `mails/details`, antérieur et masqué jusque-là).

## 2026-12-01 — Étape 1 du portage de dev/comm : thème 1D / 2D et design system (`feat/navigation`)

- Fait (non commité, rien de joué dans l'app sauf le démarrage avec neo/test) : lots 1 à 8 de [theme.md](theme.md).
  - `src/app/theme/` (multi-thèmes de l'override, niveau, moods, tokens, stockage par index sous les clés de dev/comm, `setTheme`, `applyAccountTheme`).
  - Thème du compte appliqué dans `setActiveAccount`.
  - Écran `user/theme`.
  - Navigation selon le thème (`BarBackground`, status bar, tab bar).
  - Composants du framework, modules basculés et anciens modules.
  - `appConf.level` supprimé.
  - 28 tests (thème, `canSwitchTheme`) ; faux Jest globaux (`react-native-restart`, stockage du thème).
- Décidé : D1–D17 de [theme.md](theme.md) §7. Les plus structurants :
  - index gardé pour compatibilité avec la config de dev/comm (identifiant stable = prochain chantier) ;
  - choix automatique jamais enregistré ;
  - commits des setups, puis thème, puis arrêt du flow si redémarrage ;
  - status bar du thème seulement sous un navBar.
- Vérifié :
  - `tsc` : aucune nouvelle erreur par fichier (5 de moins) ;
  - lint : aucune nouvelle erreur par fichier et par règle ;
  - Jest 520 → 551 (`media/source.test.ts` échouait déjà) ;
  - code review à chaque lot, puis d'ensemble.
- En suspens :
  - parcours à jouer ([theme.md](theme.md) §9, « Clôture ») ;
  - loader de l'en-tête de `blog` sur un navBar foncé ;
  - en-tête des sheets ;
  - clés i18n hors `fr` (Phrase).
- Prochaine étape : jouer les parcours dans l'app, puis commits (un par lot), puis étape 2 (module notifications).

## 2026-11-27 — Crash au démarrage : cycle d'imports dans `navigation-new` (`feat/navigation`)

- Constat (développeur, simulateur) : « undefined is not a function » à `defineScreen(` dans `requirements/screens/reset-password.tsx` (×11), puis « Cannot read property 'name' of undefined » dans `src/app/module-toolkit/loader.tsx` (conséquence).
- Cause : depuis `d8dd372f7` (« chore: tidy up navigation »), `src/app/navigation-new/index.tsx` fait `export * from './navigators'` avant `export * from './screen'`. Un `export *` est évalué tout de suite (les inline requires de Metro ne diffèrent que les imports utilisés dans une fonction) : `root-stack` charge `~/modules/auth/requirements` (import non inliné), dont les écrans appellent `defineScreen` de la racine encore à moitié évaluée. Pas lié à `debug`.
- Fait (non commité, changement du framework à part) : A′, `navigators/` n'est plus réexporté par la racine (aucun importeur ne s'en servait) ; commentaire dans l'index ; ARCHITECTURE §3.2, `framework.md` (« Signaux connus »), [later.md](later.md) (deux défauts de conception).
- Vérifié : simulation de l'évaluation à partir d'un bundle de dev (`npx react-native bundle --dev true`, scripts dans le scratchpad) : avant, 6 réentrées dans la racine depuis `requirements` (la première est la pile du crash) ; après, aucune. `tsc` 709, identique par fichier ; ESLint de l'index 0 ; Jest 520 ; `--check` vert. **Pas encore rejoué dans l'app.**
- Ensuite (développeur) : relancé dans l'app, le crash a disparu. Revue des réexports restants (détecteur sur le bundle, depuis chaque module de `src/` pris comme premier chargé, validé sur l'état d'avant) : aucun cycle ne revient dans `navigation-new`. Fragilité latente corrigée à la demande du développeur : `getTabScreenName`, `TabScreenName` et `GUEST_START_SCREEN` déplacés dans `navigators/names.tsx` (imports de types seulement) ; `hooks/open-module.ts` ne dépend plus de `tabs.tsx` (qui charge `myapps`). `$tabs` reste en clair (CONVENTIONS « Routes écrites en clair »). Revérifié : `tsc` 709 identique par fichier, ESLint des fichiers touchés sans erreur nouvelle (`react-hooks/exhaustive-deps` de `root-stack.tsx`, ligne 91, déjà sur `HEAD`), Jest 520, `--check` vert, bundle : 0 cycle. ARCHITECTURE §3.2 à jour.
- Prochaine étape : commit du correctif du framework avant ceux de `debug`.

## 2026-11-27 — Assainissement de `debug` : tous les sujets (`feat/navigation`)

- Fait (non commité, par-dessus la bascule) : `structure` (+ `api-publique` absorbé : `components/index.ts`, `components/options/`, `components/log-item/`, `model/` testé, `util.ts`, écrans en dossiers), `performance`, `styles`, `dette` (`PageView`, boucle du journal, `Log.share()`, `testID`), `erreurs` (« Close » en `TerciaryButton`). Sans objet : `connect`, `try-action`, `classes`, `ui`, `temporal`, `droits`.
- Décidé (développeur) : journal relu chaque seconde (le direct reste) ; `TerciaryButton` pour « Close » ; `Log.share()` (titre Android « Share log file ») ; « Platform : undefined » laissé ([debug.md](debug.md) §6).
- Vérifié (override `neo/test`, mis par le développeur) : `tsc` 709, identique par fichier après chaque sujet ; ESLint du module 1 → 0 ; `lint-all` 1 979 → 1 978 ; Jest 513 → 520 (7 tests `debug`), la suite `media/source.test.ts` échouait déjà ; `--check` vert ; `testID` seulement ajoutés. **Pas testé dans l'app.**
- Relevé : [debug.md](debug.md) §5 « Noté, non traité » (relecture après « effacer » qui recrée le fichier par `console.error`, côté `~/app/log`).
- Prochaine étape : relecture PR par PR (fiche §9), recettes §9 dans l'app, commits (bascule, puis un par sujet).

## 2026-11-27 — Bascule de `debug` (`feat/navigation`)

- Fait (non commité, renommages indexés par `git mv`) : `debug` en `CoreModule` dans `src/modules/debug` ([debug.md](debug.md) §4) : modales `debug/infos`, `debug/log`, `debug/network` en `defineModal` (`fullScreenModal`), `DebugOptions` sur les nouvelles routes, `useSession()` dans `InfosScreen`. Supprimés : `module-config.ts`, `components/index.ts` (mort, TS1192), `types.ts` (types d'`audience` recopiés, mort). Façade `src/framework/modules/debug/index.ts` (`DebugOptions`, pour l'ancien `user`). Hors du module : registre, import du template `platforms` d'`auth`, écrans et enum retirés de l'ancien navigateur des modales globales.
- Décidé (développeur) : emplacement `src/modules/` en exception pour `debug` seulement ; `useSession()` sans `withSession` (écran ouvert déconnecté) ; `types.ts` supprimé ; `debug` est un `CoreModule` toujours présent, d'autres modules peuvent en dépendre ; le registre ne compte plus dans le seuil « plus de trois fichiers hors du module » (BASCULE).
- Vérifié : `tsc` 713 → 709, aucune erreur nouvelle par fichier ; ESLint du module 6 → 1 (déjà là) ; `lint-all` 1 984 → 1 979 ; Jest 513 / 513 (la suite `media/source.test.ts` échouait déjà) ; `SUIVI.md` régénéré (`debug` `basculé, sans test`, navigation ancienne 0) ; `--check` vert après régénération (il échouait déjà sur `HEAD`, `suivi.json` en retard) ; aucun `testID` ni clé de stockage. **Pas testé dans l'app.**
- Prochaine étape : relecture, recette §3 de la fiche sur un build où `isDebugEnabled` est vrai, commit unique de la bascule.

## 2026-11-26 — Revue de `wiki`, hauteur de la liste des pages (`feat/navigation`)

- Fait (non commité) : revue du commit `94c41f16c` (7 points, aucun corrigé sur décision du développeur, sauf la sheet). Hook `useSheetMaxHeight` ajouté à `~/app/navigation-new/sheet` ; la sheet `wiki/pages` l'utilise : à la hauteur des pages, puis la liste défile ([wiki.md](wiki.md) décision 15). Signal ajouté à [framework.md](../framework.md).
- Fait ensuite (développeur) : outils des sheets sortis de `layout.tsx` vers `src/app/navigation-new/sheet.tsx` (`SheetView`, `useFormSheetStyleFix`, `useSheetMaxHeight`, `sheetSpacingStyles`, `AndroidSheetGrabber`, `sheetPresentations`) ; importeurs (`wiki`, `auth`, `myapps`) repointés vers `~/app/navigation-new/sheet`. `ViewProps` de `SheetView` pris à `react-native` (il venait de `react-native-svg`).
- Fait ensuite (développeur) : outils des modales de la navigation dans `src/app/navigation-new/modal.tsx` : `modalPresentations`, `useIsModal`, `IsModalProvider` (de `layout.tsx`), `modalOptions`, `modalCloseButtonOptions` et son icône (de `options.tsx`, qui exporte `androidHeaderRightSpacerStyle` pour eux). Importeurs repointés : `screen.tsx`, l'index (`useIsModal`), `auth` (`add-account`), `media` (carrousel). `defineModal` déplacé aussi dans `modal.tsx` (exporté par l'index, importeurs inchangés). Arbre de `navigation-new` à jour dans `.claude/docs/ARCHITECTURE.md`.
- Fait ensuite (développeur) : `src/app/navigation-new` rangé en sous-dossiers : `navigators/` (`root-stack`, `tab-stack`, `tabs`), `screen/` (code commun aux écrans : `screen.ts`, `modal`, `sheet`, `options`, `layout`), `hooks/` (`navigation.ts`, ex-`hooks.ts`, `promise`, `confirm-remove`, `telemetry`, `open-module`) ; `header/` inchangé ; restent à la racine `index.tsx`, `types.ts`, `theme.ts`, `native-modal.tsx`. Imports repointés (dont `wiki`, `auth`, `myapps`, `media`, `comments`, `homework`, `timeline`, notifications, ancienne navigation). Chemins à jour dans ARCHITECTURE, CONVENTIONS, `framework.md`, STATUS, `later.md` ; les fiches gardent les chemins de leur date.
- Puis (développeur) : un `index.ts` dans `screen/`, `hooks/` et `navigators/` (`header/` avait déjà le sien), qui exportent tout leur dossier ; `index.tsx` les réexporte tous (`export *`), avec `types.ts` et `native-modal.tsx` (pas `theme.ts`). Essayé puis abandonné (développeur, trop complexe) : une racine limitée à ce qu'utilisent les modules. Plus aucun import d'un fichier de `navigation-new` hors du dossier (15 fichiers rebranchés) : les modules importent `~/app/navigation-new` ; l'ancienne navigation, le conteneur de `auth` et les notifications importent de l'index d'un sous-dossier (et `theme`). Dans le dossier, les fichiers s'importent directement (pas d'index, pour éviter les cycles). Règle dans ARCHITECTURE §3.2. Vérifié (avant les wildcards du développeur) : `tsc` identique par fichier (741), ESLint des fichiers touchés sans erreur nouvelle, 7 tests, `--check` vert.
- Vérifié : `tsc` 741, aucune erreur nouvelle ; ESLint de `layout.tsx` et du module 0 ; `lint-all` 1 922, inchangé ; `--check` vert. **Pas testé dans l'app** : la marge sous le haut de l'écran est estimée (la hauteur maximale de la sheet native n'est pas donnée au JS).
- Relevé : [later.md](later.md), même défaut possible dans `account-list-sheet` (`auth`).
- Prochaine étape : jouer la liste des pages avec 3 pages puis plus de 20, sur iOS et Android ; commit du framework à part, avant celui de `wiki`.

## 2026-11-25 — Assainissement de `wiki` : tous les sujets (`feat/navigation`)

- Fait (non commité, par-dessus la bascule, décision 6) : `structure` (service + modèle + actions, une PR : adapter, `getModuleTransport('wiki')`, scope `userbook`, `model/pages.ts` et `model/business.ts` testés, `actions.ts`, `store/`, accueil en `screens/explorer.tsx`), `performance`, `styles`, `dette` (bug de la racine vide, bouton « créer » seulement avec le droit, squelette inutile de `ResourceHeader`, `PageView`, doublon d'`index`, `!`, code mort, paquet `set.prototype.isdisjointfrom` retiré), `erreurs`, `api-publique` (plus de façade d'`audience` ni de `media`), `ui` (modale `wiki/pages` en `formSheet` par `navigateAsync`, titres par `useLayoutEffect`). Sans objet : `connect`, `try-action`, `classes`, `temporal`, `droits`.
- Décidé (développeur) : décisions 6 à 13 de la fiche ; règle générale « titre lu dans le store par `useLayoutEffect`, jamais `getStore()` dans les options » ajoutée à CONVENTIONS « UI ». Pris seul, sans effet visible : erreurs de `ref` liées à `useLayout` laissées (framework), cast expliqué pour les commentaires supprimés.
- Vérifié : `tsc` 747 → 741, aucune erreur nouvelle par fichier (`wiki` : 7 → 1, celle de `useLayout`) ; ESLint du module 20 → 0 ; `lint-all` 1 942 → 1 922 ; Jest 489 → 513 (24 tests `wiki`) ; `--check` vert ; `testID` inchangés. **Pas testé dans l'app.**
- Relevé : [later.md](later.md), `useLayout` typé avec le composant `View` ; type des commentaires supprimés de `comments`.
- Relecture (2026-11-26, développeur) : composants propres à `wiki` préfixés par `Wiki`, sauf `IconChip` ; les dossiers gardent leur nom, sans préfixe (fiche décision 14). Règle générale ajoutée à CONVENTIONS « Nommage et rédaction ». Revérifié : `tsc` identique par fichier (741, l'erreur de `useLayout` suit son fichier), ESLint du module 0, 24 tests `wiki`, `--check` vert.
- Prochaine étape : relecture PR par PR (fiche §9), recettes §9 dans l'app, commits (bascule, puis un par sujet).

## 2026-11-25 — Bascule de `wiki` (`feat/navigation`)

- Fait (non commité) : `wiki` en `EntModule` sur place ([wiki.md](wiki.md) §4) : `index.ts`, `intents.ts` (`resource` → `wiki/summary`, deux `notificationIntent`), écrans `wiki/explorer`, `wiki/summary`, `wiki/reader` en `defineScreen`, `withSession` sur l'accueil, store sans slice `explorer`, imports `auth` repointés, types du modèle écrits dans `wiki` (décision 3), façade `navigation/index.ts`. Supprimés : `module-config.ts`, `navigator.tsx`, `notif-handler.ts`, `screens/create/`, `image-input`, `image-input-button`, `resource-thumbnail-loader`. Ligne dans `src/app/config/modules.ts`.
- Décidé : rien de nouveau (fiche validée avant). Ajouts découverts : `useNavigation<StackNavigation>()` pour `replace`, titre masqué tant que la donnée n'est pas chargée (modèle `blog`).
- Vérifié : `tsc` 771 → 747, aucune erreur nouvelle par fichier ; ESLint du module 58 → 20 erreurs ; `lint-all` 1 980 → 1 942 ; Jest 489 / 489 ; `--check` vert ; `SUIVI.md` régénéré (`wiki` `basculé, sans test`, navigation ancienne 0). **Pas testé dans l'app.**
- En suspens : bug possible de l'écran vide à la racine (fiche §5, 16) ; `explorer/templates/resource-explorer/deprecated.ts` cite encore `wiki` dans son `ToDo` (plus importé par `wiki`).
- Prochaine étape : relecture, recette §3 dans l'app, commit unique de la bascule.

## 2026-11-25 — Fiche de bascule de `wiki`, correction du template d'`explorer` (`feat/navigation`)

- Fait : fiche [wiki.md](wiki.md) réécrite au format de la bascule (relevé, 7 comportements, gestes, backlog de 15 points) ; questions tranchées. Préalable fait à part, non commité : le template d'`explorer` lit la route de l'écran par `useRoute` (plus de prop `route`), l'écran déclare `StaticScreenProps<NavParams | undefined>` ; `NavParams` en `type` ; contournement de `blog` retiré.
- Décidé (développeur) : route d'accueil `wiki/explorer` ; `explorer` corrigé avant `wiki`, route lue par `useRoute` dans le template (après deux versions retirées à la relecture : prop `routeName`, puis `route` en prop avec `name: string`) ; types cassés par `explorer` / `comments` corrigés dans la bascule ; orphelins supprimés dans la bascule ([wiki.md](wiki.md) §6, [explorer.md](explorer.md) décision 14).
- Vérifié : `tsc` 771 → 771, identique par fichier ; nom de route typé essayé en chemin (`keyof AllModulesNavigationParams`, routes du template) : types des modules circulaires (TS2456, TS4109) ; ESLint `explorer` et `blog` 0 ; `lint-all` 1 980 → 1 980 ; Jest 489 / 489 (suite `media/source.test.ts` en échec au chargement, avant comme après). **Pas testé dans l'app.**
- En suspens : `yarn migration-status --check` échoue déjà sur `HEAD` (`suivi.json` d'avant le rebase : lignes, écrans et navigation anciens remontés par upstream) ; `SUIVI.md` à régénérer avec la bascule de `wiki`. Relevé : types de compte des auteurs de commentaires ([later.md](later.md)).
- Règle générale (développeur) : un template lit la route de son écran par `useRoute`, jamais en prop ; [CONVENTIONS.md](../CONVENTIONS.md) « Trois types de composants » mis à jour.
- Prochaine étape : relecture et commit de la correction d'`explorer` ; puis `/migrate-module src/framework/modules/wiki/` pour la bascule.

## 2026-11-25 — Rebase de la branche de migration sur `feat/rn86` (`009dddad9`)

- Fait : rebase des 40 commits, conflits résolus étape par étape (i18n déplacé, `myapps`, `auth` (`AccountTypeText` dans `src/modules/auth/components`), `explorer`, `audience`). Dernière étape, `blog` : les 8 commits d'upstream portés sur le module assaini ([blog.md](blog.md), décision 18) ; `comments` basculé pour les réponses ([comments.md](comments.md)).
- Décidé (développeur) : billet repris de la version d'upstream (commentaires), refait aux gestes de la bascule ; `comments` basculé maintenant plutôt que reporté.
- Vérifié (étape `blog`) : `tsc` sans erreur dans `blog` ; erreurs restantes de `comments` et `wiki` : celles d'upstream ; Jest `blog` 45 / 45 ; ESLint `blog` 0. **Pas testé dans l'app.**
- Relevé : [later.md](later.md), visualiseur natif de texte riche sur l'ancienne API `media`.
- Prochaine étape : finir le rebase, relancer `yarn migration-status`, recette `blog` (fiche §9, « Rebase »).

## 2026-11-24 — Assainissement de `blog` : tous les sujets (`feat/ia/migration-outillage`)

- Fait (non commité, tout dans l'arbre, décision 7) : `connect` (`create-post`, `edit`), `classes` (`BlogPostDetailsScreen` en fonction, `hooks.ts`), code mort (slices `blogs` / `folders` / `tree`, 7 actions, dont la seule qui importait `workspace`, placeholder `explorer`…), `structure` service (`types.ts` `namespace API`, `adapter.ts`, `getModuleTransport('blog').accountFetch`), `api-publique` (`util.ts`, import d'`audience` rebranché), `structure` modèle (`model/`, `business.ts` à la place de `rights.ts`, `actions.ts`, `store/`, `screens/select/`, `timeline-workflow.ts`), `performance`, `styles`, `dette` (bugs 15, 16, 17, 19 ; `KeyboardAvoidingView` ; façades), `erreurs`.
- Décidé (développeur) : plan d'ensemble sans patch ni commit ; bugs 15, 16, 17, 19 corrigés ; `KeyboardPageView` remplacé ; `referrer` gardé, typé ; billet en fonction ; workflow de `timeline` dans `timeline-workflow.ts`, à reprendre par une entrée `create`. Annoncé : `try-action` et `droits` sans objet, `temporal` reporté, `ui` abandonné, `accountFetch`. Pris seul : fiche §6, 14 (erreurs avalées gardées, rechargement au retour après un `blur`, audience en parallèle).
- Décidé (développeur, après la relecture) : adresses dans `service/resource-uri.ts` (propre à `blog`, décision 16) ; `withSession` posé à la définition de l'écran, avec son `displayName` (décision 17), généralisé : geste 18 de BASCULE réécrit, modèle `amodule.tsx` (l'ancien modèle `support` n'a plus de `connect(` ni cette forme). Écrans déjà migrés alignés : `support/create-ticket`, `myapps` (`home`, `favorites`, `app-actions`), `audience/reactions`.
- Vérifié : `tsc` 767 → 743, aucune erreur nouvelle (module à 0) ; ESLint du module 36 → 0 ; `lint-all` 2120 → 2084 ; Jest 456 → 489 ; `--check` vert ; `testID` et clés i18n inchangés. **Pas testé dans l'app.**
- Relevé : `BottomEditorSheet` ne transmet pas son `ref`, `moment` dans les composants du framework ([later.md](later.md)) ; erreurs avalées du module (fiche §5, 23).
- Relecture (`/code-review`, 10 retours) : tous corrigés (décision 15), dont les erreurs avalées (backlog 23, visible). Revérifié : `tsc` 743 identique par fichier (module à 0), ESLint du module 0, Jest 489, `--check` vert.
- Prochaine étape : relecture du diff (le billet d'abord), recette de la fiche §9 dans l'app, commit.

## 2026-11-24 — Bascule de `blog` (`feat/ia/migration-outillage`)

- Fait : bascule de `blog` sur place, d'après la fiche écrite par la session précédente ([blog.md](blog.md)), non commitée. `index.ts` en `EntModule` (`entries.myApps: blog/explorer`, `intents.resource` et deux `intents.notification`, premiers du dépôt) ; `module-config.ts`, `navigation/` et `notif-handler.ts` supprimés ; six écrans en `defineScreen` / `defineModal` (`fullScreenModal`), `withSession` partout, classe du billet gardée derrière un écran fonction ; en-têtes en `headerRightActions` / `headerMenu` ; `usePreventBack` → `useConfirmRemove` ; écran d'accueil sur le nouveau template d'`explorer` ; ligne dans `src/app/config/modules.ts` ; colonne « Notif. » de `cli/migration-status.js` qui compte aussi `notificationIntent(`.
- Découvert pendant la bascule (fiche §4, « Ajouts découverts ») : params des routes en `type` (comme `audience`) ; reducer Redux 5 qui doit accepter toute action ; `route.name` et `NavParams` du template d'`explorer` incompatibles avec `StaticScreenProps` (contourné dans `blog`, noté dans `later.md`) ; `label` et `testID` obligatoires sur les items d'en-tête (5 `testID` ajoutés).
- Vérifié : `tsc` 780 → 767, 14 erreurs de `blog` parties, une nouvelle (`create-post`, révélée par le typage de la session, backlog 20) ; ESLint du module 50 → 36, aucune nouvelle ; `lint-all` 2134 → 2120 ; Jest 456 / 456 ; `migration-status --check` sans hausse ; `testID` existant (`header-post-create`) gardé, aucune clé de stockage. **Pas testé dans l'app.**
- En suspens : relecture du développeur ; recette de §3 dans l'app (accueil, liste, billet, commentaires, création, modification) ; `explorer` et `audience` à jouer avec `blog` ; titre vide du billet à vérifier (nom de route affiché ?).
- Décidé (développeur, après la bascule) : intents sortis dans `intents.ts` ([blog.md](blog.md) décision 6), puis généralisé à tous les modules : CONVENTIONS « Structure d'un module », geste 19 de BASCULE, ARCHITECTURE §2.3, `framework.md`.
- Prochaine étape : relecture, test dans l'app, commit unique de la bascule (fiche et suivi compris).

## 2026-11-24 — Intents des modules à la place des anciens intents (`feat/ia/migration-outillage`)

- Fait (commit `59804c2fd`, puis repris) : les anciens intents (`registerIntent` / `openIntent` / `INTENT_TYPE`) sont retirés. D'abord remplacés par une entry `entries.resource`, puis déplacés dans une nouvelle clé de module **`intents`** (`ConfigForIntents`, `src/app/module-toolkit/types.ts` ; `Module.intents`) : des tableaux de callbacks, à la différence d'`entries` (des objets avec une `route`). Un callback renvoie `true` s'il prend la main, `false` pour laisser l'intent compatible suivant.
  - `intents.resource` : `{ resourceType, callback(resource: ResourceMedia, navigation) }`. `ResourceMedia.resourceType` (nouveau, nom technique de l'app : `'blog'`…) est rempli par `explorer` (`resourceType` de l'API) et `communities` (`appName` de l'API). `useOpenMedia` exporte `openResource`, qui essaie les intents des modules disponibles pour l'utilisateur (`runResourceIntents`, `src/app/module-toolkit/intents.ts`), sinon le navigateur.
  - `intents.notification` : `{ type, eventType: string | string[], callback(notification, navigation) }`, déclaré par `notificationIntent` (notification `IAbstractNotification` restreinte au `type` / `event-type` de l'intent). Déclaré seulement, pas encore lu (chantier notifications, `later.md`, fiche `timeline`).
  - `src/app/intents.ts` renommé `src/app/ent-app-names.ts` (noms d'apps lus par `explorer`). `ToDo(<module>-migration)` de `blog`, `scrapbook`, `wiki` réécrits pour `intents.resource`.
- Cycle de types : un callback écrit dans la config rendait circulaires les types de tous les modules (via `RootNavigation`), d'où plus d'auto-complétion. `navigation` est une `IntentNavigation` (interface qui étend `RootNavigation`) et `intents` n'est pas générique. `entries` garde `Entries & ConfigForEntries<…>` : ses clés se complètent (ce n'était pas le cas avant).
- Décidé (utilisateur) : `intents` en tableaux ; `boolean` renvoyé ; `resourceType` comme nouveau champ de `ResourceMedia` ; notification : type seul, `IAbstractNotification` restreinte, fonction d'aide ; modules disponibles pour l'utilisateur seulement ; renommage d'`intents.ts` ; note « à confirmer » sur la décision 2 de `blog`. Décidé seul : valeurs de `resourceType` (`resourceType` d'`explorer`, `appName` de `communities`) ; ordre d'essai (modules, puis tableaux).
- Docs : ARCHITECTURE §2.3, `framework.md`, BASCULE (geste 19), `inventaire.md`, STATUS (B1, B5, chantier notifications), `later.md`, fiches `timeline` (décision), `blog`, `wiki`, `media`.
- Vérifié : voir la fin de session. Pas joué dans l'app : aucun module chargé ne déclare d'intent.
- Prochaine étape : la première bascule concernée (`blog`) déclare son `intents.resource`.

## 2026-11-23 — Assainissement d'`audience` : plan d'ensemble (`feat/ia/migration-outillage`)

- Fait : analyse de tous les sujets (`/sanitize-module src/modules/audience`, `tous`), décisions écrites dans la fiche ([audience.md](audience.md) §6, 4 à 11 ; §9). Aucun code écrit.
- Décidé (utilisateur) : un seul commit avec la bascule ; barre séparée (`AudienceBar` + `Audience` public aux props inchangées) ; `getModuleTransport('audience').sessionFetch` (pas `accountFetch`) ; importeurs du framework rebranchés, modules anciens sur les façades ; `POST` / `PUT` inversés du bouton notés, pas corrigés ; choix de la réaction converti en `transparentModal`.
- Décidé seul (à relire) : squelette de la barre rafraîchi à l'arrivée des types (pas de préférence du développeur) ; types de réactions passés au bouton en prop ; règle de `blog` gardée avec son `ToDo`.
- Suite (même jour) : retour du choix par `navigation.navigateAsync` (développeur, fiche §6, 12). Essai jetable du geste continu (`ToDo(audience-migration): EXPERIMENT`, bouton posé sur l'accueil de test) : **sur iOS, le geste survit à l'ouverture d'une `transparentModal`** (le bouton garde le toucher : mouvements et relâchement reçus). Essai Android par le développeur : fonctionne aussi bien. Geste gardé (fiche §6, 13) ; plus de question ouverte.
- Reprise et fin (même jour) : tous les sujets faits dans l'arbre de travail (fiche §9) ; l'essai est remplacé par l'implémentation. `model/` + `service/` (`namespace API`, adapter, `getModuleTransport('audience').sessionFetch`) + `actions.ts` ; barre séparée (`AudienceBar`, `AudienceReactButton`, `Audience` public) ; `connect` remplacés par des hooks ; sélecteur `audience/react` (`transparentModal`, `navigateAsync`, geste par `useReactionPickerGestureStore`) ; `PageView` retiré ; importeurs du framework rebranchés. Décisions prises seul : fiche §6, 14 (à relire).
- Vérifié : `tsc` 790 → 780 (aucune nouvelle) ; ESLint du module 14 → 0 ; `lint-all` 2153 → 2134 ; Jest 447 → 453 ; `--check` vert. iOS (accueil de test, ressource fictive) : barre, ouverture et position du sélecteur, modale « Réactions ». Pas joué : réagir pour de vrai, Android.
- En suspens : relecture ; essai Android (position du sélecteur, geste, toucher) ; `POST` / `PUT` inversés (noté).
- Retours du développeur (même jour) : icônes figées à la fermeture du sélecteur (capture de `react-native-screens`), page qui défilait pendant « maintenir puis glisser » (`PanResponder` → gestes natifs de `react-native-gesture-handler`). Puis **retour au `Modal` de react-native pour le sélecteur** (fiche §6, 15) : `audience/react` et son store retirés, `ui` abandonné. Signaux ajoutés à `framework.md`.
- Framework : **`NativeModal`** (`src/app/navigation-new/native-modal.tsx`), le `Modal` de react-native qui se ferme quand son écran perd le focus et rend le retour Android obligatoire ; utilisé par le sélecteur de réactions (fiche §6, 16). Pas d'autre utilisateur pour l'instant ; les autres `Modal` de react-native du dépôt (`src/ui/Modal.tsx`, `backdropModal.tsx`…) ne sont pas touchés.
- CONVENTIONS « UI » (accord du développeur) : `Modal` de react-native qui n'est pas une étape de navigation → `NativeModal`, ligne du tableau et règle sous le tableau.
- En suspens : jouer le sélecteur en `Modal` sur iOS et Android (le simulateur n'a pas rechargé le code ; chaque redémarrage à froid a perdu la session, cause non étudiée).
- Prochaine étape : relire, jouer le sélecteur, puis un seul commit (bascule + assainissement, fiche et suivi compris).

## 2026-11-23 — Bascule d'`audience` (`feat/ia/migration-outillage`)

- Fait : fiche [audience.md](audience.md), puis bascule (non commitée). Tout `src/framework/modules/audience` déplacé dans `src/modules/audience` (`service.ts`, `types.ts`, `components/`, `screens/`) ; l'ancien `index.ts` réparti en `actions.ts` (`markViewAudience`, `computeAudienceRefererFromResourceUri`, `ToDo` sur le code de `blog`) et `hooks.ts` (`useAudience`) ; `module-config.ts` et l'ancien `new Module(...)` supprimés. Écrans `reactions` et `views` en `defineModal`, déclarés en `modals` du `CoreModule` (`audience/reactions`, `audience/views`), `withSession` sur `reactions` ; barre `Audience` qui navigue vers ces routes ; façades d'`auth` (`getValidReactionTypes`, types) remplacées. Routes `Audience*` retirées de l'ancien registre des modales globales (`src/framework/navigation/modals/index.ts`, `navigator.tsx`). 5 façades `@deprecated` aux anciens chemins.
- Décidé (utilisateur) : tout le code dans `src/modules/audience` avec façades (contre la recommandation « écrans seuls ») ; routes retirées de l'ancien registre.
- Décidé seul (à relire) : `actions.ts` / `hooks.ts` pour le contenu de l'ancien `index.ts` ; params des écrans en `type` et `mapDispatchToProps` simplifié (typage, fiche §4).
- Vérifié : `tsc` 792, identique par fichier (chemins déplacés) ; ESLint du module 26 → 13 (déjà présentes) ; `yarn lint-all` 2166 → 2153 ; Jest 447/447 ; `--check` vert, `audience` en `basculé, sans test`, fichiers sur l'ancienne navigation 221 → 216 ; `testID` et clés i18n inchangés. **Pas testé dans l'app** (aucun consommateur chargé).
- En suspens : relecture ; régression possible de la barre (types de réactions lus par `connect` dans un store zustand, fiche §5, 2) ; STATUS B3 corrigé (`audience` n'attendait pas `debug` / `splashads`).
- Prochaine étape : relire le diff, commiter la bascule (fiche et suivi compris) ; puis `news` ou `blog`, qui rendront `audience` jouable.

## 2026-11-23 — Bascule d'`explorer` (`feat/ia/migration-outillage`)

- Fait : fiche [explorer.md](explorer.md) réécrite en fiche de bascule (l'ancien plan du 2026-11-18 écarté), puis bascule (non commitée). `index.ts` en `CoreModule` (`scope: ['explorer']`, `redux: { reducer }`), `module-config.ts` et `store.ts` supprimés ; store d'`explorer` dans `store/` (rangement de `myapps`), données par app puis par dossier, action `EXPLORER_LOAD_PAGE` et sélecteur `selectExplorerFolder` qui prennent l'app ; `ExplorerApp` (modèle) et `toExplorerApp` (service, nom ENT depuis `application`) ; template `ResourceExplorer` : prop `route`, `useNavigation()` / `useIsFocused` dedans, plus de `navigation` / `moduleConfig` / `selectors` ; `explorerScreenHeader` (options de `defineScreen`) ; `createResourceExplorerNavBar` en façade `@deprecated` sur le nouveau store (`deprecated.ts`, réexporté au même chemin) ; ligne dans `src/app/config/modules.ts`. CONVENTIONS : « Trois types de composants » (écran, template, composant d'interface).
- Décidé (utilisateur) : un seul store, celui d'`explorer`, par app (repris de l'ancien plan) ; le template reçoit la `route` et navigue lui-même (remplace « template sans navigation ») ; consommateurs cassés jusqu'à leur bascule ; en-tête `explorerScreenHeader` + façade `@deprecated` qui prend le `context` ; clé d'une app = nom converti par le service depuis `application` (`name` de l'`EntApp`) ; les trois types de composants.
- Décidé seul (à relire) : `~/app/intents` n'arrête pas la bascule (table de noms seulement) ; erreur levée au chargement pour une application sans app connue ; `appName` gardé à l'identique par un cast `as string` (`ToDo`) ; commentaires reformulés pour que `cli/migration-status.js` ne compte pas `defineScreen(` comme un écran.
- Vérifié : `tsc` 770 → 797, aucune erreur nouvelle dans `explorer` (les 5 de `model/index.ts` restent) ; +29 / −2 chez les 4 consommateurs, listées dans la fiche §7 (accepté) ; ESLint du dossier 2 → 0 (`eslint --fix`) ; `yarn lint-all` 2168 → 2166 ; Jest 447/447 ; `yarn migration-status --check` vert, `explorer` en `bascule incomplète` (la façade) ; pas de `testID` ni de storage. **Pas testé dans l'app** (aucun consommateur chargé).
- En suspens : relecture ; bug du reducer porté tel quel (le contenu d'un sous-dossier perdu au rechargement du parent, fiche §5, 13) ; composants d'interface qui naviguent déjà (`auth`, framework) pas encore notés dans `later.md`.
- Prochaine étape : relire le diff, commiter la bascule (fiche et suivi compris) ; puis `scrapbook` ou `wiki`, qui se mettront aux nouveaux contrats.
- Ensuite (utilisateur) : `model/index.ts` d'`explorer` vérifié (code mort, cassé depuis `972cccdc3` qui a séparé `folders` / `resources`, importé nulle part) et **supprimé dans la bascule** (fiche, décision 11). `tsc` 797 → 792, plus aucune erreur dans `explorer` ; ESLint du dossier 0 ; `--check` vert. Les types de `wiki` pris à l'ancien modèle (`Resource`, `ResourceHistory`, des `any` silencieux) notés dans `later.md`.
- Ensuite (utilisateur) : règle générale ajoutée, geste 21 de BASCULE : un fichier mort (importé nulle part) **et** cassé (erreurs `tsc`) est supprimé pendant la bascule ; un fichier mort qui compile reste au backlog. « Ne pas faire » et `inventaire.md` alignés.
- Ensuite (utilisateur) : le template ne convertit plus l'app (`toExplorerApp`) : il donne son `context` tel quel au GET et au sélecteur ; `resources.get` convertit et renvoie `{ app, ...page }` (erreur levée avant la requête pour une application sans app connue), `selectExplorerFolder(context, folderId)` convertit aussi ; `explorerScreenHeader` aligné (fiche, décision 12). `tsc` 792, identique par fichier ; ESLint du dossier 0 ; `--check` vert. Pas testé dans l'app.
- Ensuite (utilisateur) : table des noms d'apps déplacée de `src/app/intents.ts` (`newEntAppNameFromOldMap`, `NewEntAppName`, seul `explorer` les lisait) vers le service d'`explorer` (`explorerAppFromEntApplication`, lue par `toExplorerApp`) ; `ExplorerApp` écrit dans le modèle (fiche, décision 13). `tsc` 792, identique par fichier ; ESLint 0 ; `--check` vert.

## 2026-11-19 — Revue et harmonisation de `myapps` (`feat/ia/migration-outillage`)

- Fait : revue de `src/modules/myapps` face aux règles des deux skills (rien pour la bascule), puis harmonisation avec les décisions prises pour `auth` (non commité). Écrans en dossiers (`screen.tsx` + `index.ts`), `menu` et `app-actions` compris ; `screens/sheet.tsx` → `components/sheet/` ; slide de l'onboarding → `components/my-apps-onboarding-slide/` ; `index.ts` dans chaque composant, imports par le dossier ; `utils.ts` → `util.ts` ; styles de `MyAppsCard` dans `styles.ts` ; actions qui reçoivent la session (hooks publics : callbacks avec la session ; `home`, `app-actions`, `favorites` sous `withSession`) ; `headerTitle: () => ''` dans `myapps/favorites`. Fiche [myapps.md](myapps.md) (en-tête, §5.2, §7, §9), CONVENTIONS, BASCULE, `modules-de-reference.md`, STATUS, `later.md` alignés.
- Décidé (utilisateur) : un composant partagé par plusieurs écrans du module (`Sheet`) **n'est pas un template** : il va dans `components/`, chaque écran a son dossier (CONVENTIONS « Dossier d'un écran ») ; pour le reste, les décisions d'`auth` (erreurs non traitées, `ToDo` laissés).
- Décidé seul (à relire) : nom du dossier `components/sheet/` (le composant s'appelle `Sheet`) avec `options.ts` pour `sheetOptions` ; `infoMessageItem` (style du seul menu) dans `screens/menu/styles.ts` ; `MyAppsOnboardingSlide` dans `components/my-apps-onboarding-slide/` avec le type `OnboardingSlide` ; fond de `MyAppsCard` par `getCardBackgroundStyle` (`styles.ts`) au lieu d'un `StyleSheet` recréé par couleur ; les hooks publics prennent la session dans leurs callbacks (plutôt que de la lire eux-mêmes) ; CONVENTIONS ne cite plus `myapps` comme exception à « l'action reçoit la session ».
- Vérifié : `tsc` 770, identiques par fichier et par code ; ESLint du module : 1 erreur préexistante (`I18n` inutilisé, `service/index.ts`) ; Jest 447/447 ; `testID` inchangés ; `yarn migration-status --check` vert. **Pas testé dans l'app.**
- Prochaine étape : relire, jouer les flows `myapps-*` et la recette de la fiche §9, puis commiter (séparément d'`auth`).

## 2026-11-19 — Revue et assainissement de `auth` (`feat/ia/migration-outillage`)

- Fait : revue de `src/modules/auth` et de `src/framework/modules/auth` face aux règles des deux skills, puis assainissement décidé avec le développeur (non commité). `useConfirmRemove` dans les templates `verify-email` / `verify-mobile` ; template `mfa` : timers nettoyés, **bug corrigé** (pour `email` / `mobile`, `onVerified` appelé deux fois : timer et fin d'animation) ; `service/types.ts` en `namespace API`, formats identiques au modèle déplacés dans `model/index.ts` et aliasés, `SignInResult` dans le modèle, le modèle n'importe plus le service ni le template d'activation ; `use-sign-in.ts` → `sign-in/hooks.ts`, `hooks/remove-account.ts` → `screens/hooks.ts`, `account-list` hors de `components/index.ts` ; `PictureCard` déplacé dans `src/modules/auth/sign-in/components/` ; `PageView` / `KeyboardPageView` remplacés (`introduction`, `forgot`, `change-password`) ; `media-deprecated` et la façade `framework/modules/media` → `~/modules/media` ; façades sans importeur supprimées (`framework/modules/auth/model/business.ts`, `model/error.ts`) ; styles de `LargeButton` dans `styles.ts`. Fiche [auth.md](auth.md) réécrite (§3, §5, §6, §9), STATUS, `later.md`, `modules-de-reference.md` alignés.
- Décidé (utilisateur) : l'import de `~/app/navigation/types` d'`auth` attend une **grande phase de nettoyage après toutes les migrations** (nouvelle section de `later.md`) ; `headerTitle: () => ''` permis pour masquer le titre (CONVENTIONS « UI », BASCULE geste 6) ; `namespace API` = formats du backend, un format identique au modèle est écrit dans le modèle et aliasé par `API` (CONVENTIONS « Structure d'un module ») ; `debug` sera migré (son `DebugOptions` reste importé) ; marqueurs `TODO(auth-migration)` laissés ; classes et `moment` reportés (`later.md`) ; erreurs `tsc` / ESLint non traitées.
- Décidé seul (à relire) : `module-config.ts` de `framework/modules/auth` gardé (il nomme les types d'actions de `redux/actions.ts`, encore dispatchées pour `viescolaire`) ; l'ancien `templates/change-password` lit `~/modules/auth/model/error` ; noms des types déplacés dans le modèle inchangés (`IEntcore*`, `IUserRequirements`…), noms `API.*Response` pour les alias ; `KeyboardPageView` remplacé par la même structure (`KeyboardAvoidingView` + `ScrollView`, `SafeAreaView` gardé pour `forgot`).
- Vérifié : `tsc` 770, identiques par fichier et par code (les 2 TS2540 de `PictureCard` suivent le fichier) ; ESLint des deux dossiers : 1 erreur préexistante ; Jest 447/447 ; `yarn migration-status --check` vert. **Pas testé dans l'app** (recette dans la fiche §5).
- En suspens : `model/business.ts` lit le store (backlog) ; relecture et recette.
- Prochaine étape : relire le diff, jouer la recette de la fiche §5, puis commiter.

## 2026-11-19 — Assainissement de `support`, tous les sujets (`feat/ia/migration-outillage`)

- Fait : premier passage de `/sanitize-module`, par un agent, sur `src/framework/modules/support`, en huit patchs non commités (`sanitize-patches/01` à `08`) : `connect` (avec `try-action` et le reducer `ticket` mort : plus de Redux dans le module) ; `structure` en deux PR (service : `service/api.ts`, `service/adapter.ts`, `getModuleTransport('support').accountFetch` ; puis `model/` avec `business.ts` et `actions.ts`, `rights.ts` supprimé) ; `performance` ; `styles` (équivalents exacts seulement) ; `dette` (texte de l'alerte de sortie, libellé des catégories par « Mes applis ») ; patch du framework (`nativeInfo` du `LocalFile` de `src/framework/util/fileHandler/index.ts`) ; `erreurs` (absorbé). Fiche [support.md](support.md) §5, §6, §9.
- Décidé (utilisateur) : `droits` et `ui` abandonnés ; `connect` + `try-action` + Redux mort en une PR ; `structure` en deux PR ; pas de nouveaux flows Maestro, recette par PR dans la fiche ; `accountFetch(session, …)` ; `actions` de `BottomMenu` jamais mémoïsées ; patch du framework pour `LocalFile` ; styles : équivalents exacts seulement ; texte de l'alerte et libellés des catégories corrigés ; `PageView` / `KeyboardPageView` et `DropDownPicker` notés.
- Décidé seul (à relire) : `SyncedFileWithId` de `~/framework/util/fileHandler` dans tout le module dès `connect` (sans le cast de `mapDispatchToProps`, l'autre classe donnait une erreur nouvelle) ; types `TicketDraft` et `TicketAttachment` dans `model/index.ts` dès la PR du service ; `actions.ts` en fonction async simple (`sendSupportTicket`), le module n'ayant plus de store ; condition Android du style de la liste des catégories gardée dans l'écran (un `Platform.select` dans `styles.ts` aurait mis `position: undefined` sur iOS).
- Vérifié : `tsc` 778 → 770, aucune erreur nouvelle par fichier et par code (−5 dans le module, −3 ailleurs grâce au patch du framework) ; ESLint du dossier 0 ; Jest 431 → 447 ; `yarn migration-status --check` vert à chaque patch ; `testID` inchangés. **Pas testé dans l'app.**
- En suspens : relecture des huit patchs ; recette par patch dans l'app (fiche §9) ; les deux classes `LocalFile` / `SyncedFileWithId` du framework (`fileHandler/index.ts` et `fileHandler/models`) restent.
- Prochaine étape : relire, jouer la recette, puis commiter un patch par PR.
- Ensuite (utilisateur) : les huit patchs appliqués à l'arbre de travail (la fiche reprise du worktree, qui avait déjà la bonne phrase sur `hasRight`) ; `screens/create-ticket/types.ts` supprimé (un seul type, utilisé par un seul fichier). Retours de l'essai intégrés aux skills : mode « plan d'ensemble » (`/sanitize-module <chemin> tous`), ordre par défaut des sujets, statuts `absorbé par <sujet>` et `sans objet`, base `tsc` d'un sujet = état après le précédent, mesures dans le scratchpad, `yarn migration-status` seulement en fin de session, total de `yarn lint-all` comparé à la base, une entrée de JOURNAL par session ; CONVENTIONS : actions qui **reçoivent la session** en paramètre (décidé), dossier d'un écran (avec template : un fichier ; sans template : `screen.tsx` + `index.ts` qui réexporte, décidé), droits par fonction dans `model/business.ts`, section « Styles » (équivalents exacts, style de plateforme dans le JSX), mock Jest d'un service exporté par défaut ; `framework.md` : `PageView`, `BottomMenu`, les deux classes `LocalFile` ; `inventaire.md` : recettes de vérification ; gabarit : §5 « Backlog » / « Noté, non traité », colonne « Recette » en §9 ; `cli/migration-status.js` ne compte plus les tests (`support` : 534 lignes). La doc de migration n'est pas formatée par Prettier (décidé).
- Ensuite (utilisateur) : le fichier des types de l'API d'un service s'appelle `service/types.ts`, jamais `service/api.ts` (fichier de types du dossier, CONVENTIONS « Types »). `src/modules/myapps/service/api.ts` et `src/framework/modules/support/service/api.ts` renommés `types.ts`, imports corrigés ; CONVENTIONS, `sanitize-module`, `inventaire.md`, `modules-de-reference.md` et les fiches (`myapps`, `support`, plans de `wiki`, `explorer`, `user` : plus de renommage `types.ts` → `api.ts`) mis à jour.
- Ensuite (utilisateur) : dans `support`, `PageView` remplacé par un fragment (le layout de la nouvelle navigation donne déjà fond, taille et `ErrorBoundary`), `KeyboardPageView` par `KeyboardAvoidingView` (`~/framework/components/keyboard`, iOS seulement comme avant), `pageGutterSize` par `UI_SIZES.spacing.medium`. Règle écrite dans `framework.md` et le sujet `dette` de `sanitize-module`. Vérifié : `tsc` 770, rien dans `support` ; ESLint du dossier propre ; Jest 16/16. **Pas testé dans l'app** : la marge du bas sur iOS (le `SafeAreaView` de `KeyboardPageView` disparaît).
- Ensuite (utilisateur) : `docs/ARCHITECTURE.md` (les deux générations) fusionné dans `.claude/docs/ARCHITECTURE.md` (qui ne décrivait que l'ancien système), numérotation des sections gardée (les fiches et les skills citent §2, §3.2, §6) ; `AGENTS.md` (inexistant) remplacé par `CLAUDE.md` ; §7 renvoie aux vrais documents. Dossier `docs/` retiré : les autres fichiers étaient vides (`TESTS.md` : « Pas de tests. »). Liens mis à jour (`CLAUDE.md`, INTENT, `framework.md`, `journal/README.md`) ; aucun lien cassé.
- Ensuite (utilisateur) : INTENT revu et réécrit sans détails techniques (pourquoi, quoi, comment, quand ; les gestes renvoient à BASCULE, les sujets à `sanitize-module`). Ajouts : la raison des deux étapes et de la migration sur place ; « la migration ne change rien pour les utilisateurs, un changement visible ne vient qu'avec l'assainissement, validé ». Retirés : identifiants de code, listes d'API, dates de décision, notice du script (reportée dans `migrate-module/SKILL.md`, « Le suivi calculé »). Numéros des §4 et §8, cités ailleurs, gardés.
- Ensuite (utilisateur) : INTENT §4 « En profiter pour relever bugs et défauts de conception » et règle §5.3 « tout noter » : propre au module → fiche §5 (corrigé en assainissement) ; au-delà ou plus tard → `later.md`, nouvelle table « Bugs et défauts de conception relevés », remplie avec les 5 relevés de la session (`BottomMenu`, classes de fichiers en double, `auth`, carrousel de `media`, `SCREENS.md`). Consigne ajoutée aux deux skills.
- Ensuite (utilisateur) : inventaire des modules restants et ordre de migration écrits dans [STATUS.md](STATUS.md) (« Ordre de migration ») : 5 blocages (notifications : 17 modules ; widgets ; modales globales ; navigation circulaire `viescolaire`, `mails` ↔ `user` ; intents, non vérifiés), difficulté par module, 7 vagues (0 à 6). Questions ouvertes 3 (gestionnaires de notifications débranchés pendant la bascule, recommandé, non décidé) et 4 (widgets) ajoutées ; prochaines étapes réécrites (vague 0). Relevé fait par un script du scratchpad, pas versionné.
- Ensuite (utilisateur) : questions ouvertes 1 à 4 tranchées. (1) Ouverture des notifications par une clé de config de module `notifications`, lue par le module `notifications` (fiche `timeline` §7, `later.md`, ARCHITECTURE). (2) Reste d'`audience` migré avant tous ses consommateurs. (3) `notif-handler` débranché pendant la bascule, rebranché avant la livraison : geste 19 de BASCULE ; condition d'arrêt retirée ; `cli/migration-status.js` ne compte plus les `notif-handler` comme navigation ancienne (222 fichiers au lieu de 238). (4) Widgets d'accueil hors de la migration, faits à part par l'équipe : geste 20, INTENT « Hors des deux étapes ». STATUS : ordre de migration ajusté (30 modules, vague 6 retirée, rebranchement des handlers avant la livraison), chantier « Ouverture des notifications » ajouté, prochaines étapes mises à jour.

## 2026-11-19 — Revue de `support`, deux skills (bascule / assainissement), suivi déplacé (`feat/ia/migration-outillage`)

- Fait : revue de `support` face au nouveau framework et confrontation du skill `migrate-module` avec INTENT / BASCULE (issus d'une formation). `docs/migrations/` déplacé dans le skill : règles à la racine de `.claude/skills/migrate-module/`, suivi et gabarits dans `journal/` ; copie en double `docs/migrations/migration-status.js` supprimée ; chemins corrigés (`cli/migration-status.js`, `.maestro/`, `docs/ARCHITECTURE.md`, un commentaire de `src/modules/notifications/hooks.ts`). INTENT, BASCULE (17 gestes), CONVENTIONS, gabarit de fiche (§9 « Assainissement »), `later.md` réécrits. `migrate-module` réécrit pour la bascule seule ; nouveau skill `sanitize-module` (un sujet par PR, phases d'une réécriture complète). `support` aligné : route `support/create-ticket`, `useConfirmRemove`, `ToDo(support-migration)` sur les imports de `workspace`. Compteur : `~/framework/navigation` compté, `setOptions` seulement avec un contenu ancien, `bascule incomplète` seulement pour la navigation ancienne ou l'import des routes d'un module ancien.
- Décidé (utilisateur) : deux skills, bascule puis assainissement ; dans la bascule, tout ce qui ne marche pas dans la nouvelle navigation (`setOptions` en entier, `usePreventBack` → `useConfirmRemove`, routes renommées `<module>/<dossier de l'écran>`, suffixe de la route d'accueil demandé au développeur) ; conversions d'UI en assainissement ; **plus de passage de Redux à zustand** (exception `user` gardée) ; sur place, jamais de déplacement vers `src/modules/` sauf dossier existant ; façade pour les importeurs de `module-config.ts` / `navigation/` ; `setOptions` permis avec les nouveaux items pour un bouton qui dépend de l'état ; import du code d'un module ancien permis avec `ToDo`, navigation ou state : arrêt ; Maestro recommandé, pas bloquant ; module ajouté au registre quelle que soit la marque (liste par marque dans `later.md`) ; tout le suivi dans le skill `migrate-module`.
- Vérifié : `tsc` 778 erreurs, identiques par fichier et par code avant / après (le texte de certaines erreurs d'autres modules change : il cite l'union des routes) ; ESLint sur `support` : 3 erreurs, 3 avertissements, les mêmes ; `yarn migration-status --check` vert après régénération (navigation ancienne 219 → 238 : nouvelle règle de comptage, pas du code nouveau) ; `myapps` et `support` passent `basculé, testable` ; aucun lien Markdown cassé dans les fichiers déplacés. **Pas testé dans l'app** (route renommée, `useConfirmRemove`).
- En suspens : `auth` importe encore `~/app/navigation/types` ; `media` (carrousel) masque ses boutons par `setOptions({ headerLeft, headerRight })`, signalé par la nouvelle règle ; `.claude/rules/SCREENS.md` et `CLAUDE.md` §5 décrivent la création d'écran à l'ancienne ; le commit `4307c0738` (`chore(support)`) touche aussi `src/app/store/index.tsx`.
- Prochaine étape : relire les deux skills ; rejouer `support-01` et la recette de `support` dans l'app ; premier vrai essai de `/migrate-module` sur un module.
- Ensuite (utilisateur) : ajouts aux deux skills. Bascule : geste 18, `withSession` (`~/modules/auth/hoc`) sur **tout** écran qui lit la session (`getSession()` / `assertSession()`, `sessionScreen`, ancien chemin de `withSession`), appliqué à `support` (session passée à `mapStateToProps`). Assainissement : nouveaux sujets `try-action` (supprimer `tryAction`, tracking gardé), `performance` (`useCallback` / `useMemo`), `styles` (styles statiques dans `styles.ts`), `erreurs` (`tsc` / ESLint du modèle et du reste du code) ; `api-publique` élargi (types, hooks, utilitaires). Pendant la bascule, DESIGN-SYSTEM et les règles d'écriture de COMPONENTS / SCREENS ne s'appliquent pas au code porté (CONVENTIONS « Portage »). Vérifié : `tsc` 778, identiques par fichier et par code ; ESLint `support` 2 erreurs, 3 avertissements. **Pas testé dans l'app.**
- Ensuite (utilisateur) : sujet `try-action` corrigé : l'option `track` est supprimée avec `tryAction`, sans appel de remplacement à `Trackers`, qui n'est plus compatible avec la stack Firebase. Remplace « tracking gardé » de la ligne précédente.

## 2026-11-19 — Intention, suivi calculé, tests Maestro, bascule de `support` (`feat/ia/migration-outillage`)

- Fait : [INTENT.md](../INTENT.md) (contexte, migration en deux étapes, règles de conduite, définition de « terminé ») ; [BASCULE.md](../BASCULE.md) (patron de l'étape 1) et [\_template-bascule.md](_template-bascule.md) ; `yarn migration-status` (`cli/migration-status.js`) qui génère [SUIVI.md](SUIVI.md) et `suivi.json`, avec `--check` qui échoue si un compteur de l'ancienne génération augmente ; suite Maestro dans `.maestro/` (connexion, six flows `myapps`, guide), script `yarn e2e` ; bascule de `support` sur place ([support.md](support.md)) : 11 fichiers, +47 / −79.
- Décidé : rien. Tout ce qui est écrit ici est une proposition à relire ; les choix pris pour `support` sont des choix par défaut ([support.md](support.md) §6).
- Vérifié : `yarn migration-status` (8 modules sur 41 sur la nouvelle génération, 97 écrans anciens) ; `tsc`, ESLint et Jest sur `support` le 2026-11-18, avant sa remise sur place. **Pas testé dans l'app. Aucun flow Maestro n'a tourné.**
- En suspens : `support` importe l'ancien `workspace` pour l'envoi des pièces jointes (aussi importé par `blog`, `homework`, `mails`, `user`) ; `support` n'a aucun `testID` ; trois `testID` ont changé avec la migration (`header-back` → `BackButton`, `network-welcome-version` → `network-welcome-subtitle`, `network-version-number` disparu), à l'encontre de la règle « `testID` inchangés ».
- Prochaine étape : faire passer `.maestro/flows/00-connexion.yaml` puis `myapps-01-liste.yaml` sur un build de l'ancienne génération ([.maestro/README.md](../../../../.maestro/README.md)) ; jouer `support` dans l'app ; trancher les questions ouvertes de [support.md](support.md).

## 2026-11-18 — Révision de la cible d'`explorer` (`feat/navigation`)

- Fait : [explorer.md](explorer.md) §1, §3, §4 n° 4 et 10, §5, §6 (phases 2 à 4), §7 ; [wiki.md](wiki.md) §5.1, §5.2, §7. Aucun code modifié.
- Décidé (utilisateur) : `explorer` garde dans **son** store (`state.explorer`) l'inventaire des dossiers et ressources **par app** (nom ENT : `Wiki`, `Blog`, `Cahier de texte`, `Cahier Multimédia`) ; API publique en **fonctions qui prennent l'app** (`loadExplorerPage`, `selectExplorerFolder`, `resourceExplorerScreenOptions`, prop `app` du template), pas de fabrique ; contexte de l'API (`application` / `resource_type`) dans le service d'`explorer`. Remplace « un slice par consommateur ». Flux des noms d'apps détaillé ([explorer.md](explorer.md) §5.4) : l'ancien nom (`wiki`) ne sort pas du service ; `appName` d'une ressource = nom ENT de l'app demandée (`item.application` non lu).
- Vérifié : rien à lancer (documentation seule).
- En suspens : validation du plan ; règle « mapping de noms d'apps hors de l'adapter de l'API = anti-pattern » proposée pour CONVENTIONS, sans réponse.
- Prochaine étape : phase 1 (déplacements) d'`explorer`, après validation.

## 2026-11-17 — Spécification d'`explorer` (`feat/navigation`)

- Fait : fiche [explorer.md](explorer.md) (inventaire, consommateurs `wiki` / `blog` / `homework` / `scrapbook`, dépendances, comportements, cible, plan en 5 phases). Override `dev/default` gardé (déjà actif). Aucun code modifié.
- Décidé (utilisateur) : sur place ; `CoreModule` sans `redux` (state par consommateur, fabrique préfixée par son nom) ; sous-dossier par callback `onOpenFolder` ; titre lu dans le store depuis la fonction `options` de `defineScreen` ; **pas de façade** (ancien template et anciennes fabriques supprimés, les 4 consommateurs cassent jusqu'à leur migration) ; conversion des noms d'apps de `/explorer` dans l'adapter d'`explorer`, `newEntAppNameFromOldMap` retiré d'`intents.ts` (un mapping de noms d'apps hors de l'adapter de l'API qui l'impose est un anti-pattern) ; corrections §4 n° 6, 7, 8.
- Vérifié : base tsc 776 (5 dans `explorer`, orphelin `model/index.ts`), eslint 2 090 / 88, `yarn test` 431/431.
- En suspens : validation du plan.
- Prochaine étape : phase 1 (déplacements) d'`explorer`.

## 2026-11-17 — Spécification de `wiki` (`feat/navigation`)

- Fait : fiche [wiki.md](wiki.md) (inventaire, consommateurs, dépendances, comportements, cible, plan par phases). Override `dev/default` appliqué par le skill. Aucun code modifié.
- Décidé (utilisateur) : migration sur place ; `explorer` puis `audience` migrés d'abord, migration de `wiki` **arrêtée** en attendant ; orphelins non portés (`wiki/create`, `image-input`, `resource-thumbnail-loader`, pas de `fileManager`) ; corrections §4 n° 3, 4, 7 ; `testID` de l'en-tête abandonnés au profit du header du framework ; **jamais `headerTitle`** pour un titre lu dans le store (perd le titre natif).
- Vérifié : base tsc 776 erreurs (22 dans `modules/wiki`), eslint 2 090 / 88, `yarn test` 431/431.
- En suspens : question 7 de la fiche (moyen d'afficher un titre lu dans le store sans `headerTitle`) ; validation du plan.
- Prochaine étape : `/migrate-module src/framework/modules/explorer`, puis `audience`, puis reprise de `wiki`.

## 2026-11-17 — Points d'entrée `entries` et clé `fileManager` (`feat/navigation`)

- Fait : phase 0 du plan de `user`, à part : `ModuleConfig.entry` / `tab` remplacés par `entries` (`myApps`, `tab`, `userMenu`), `route` obligatoire sans params ; `getUserMenuEntries` / `useUserMenuEntries` pour les liens de l'accueil de `user` ; clé `fileManager` enregistrée au chargement des modules. `myapps`, modules de test, tabs, `useOpenModule` adaptés. Doc : ARCHITECTURE, [myapps.md](myapps.md), [user.md](user.md) §9, signaux du skill. Détail dans [user.md](user.md) §9.
- Décidé (utilisateur) : **migration de `user` reportée** ; seules ses évolutions du framework sont faites maintenant.
- Vérifié : tsc 776 (inchangé), eslint 2 090 / 88 (inchangé), `yarn test` 431/431 (+3). **Pas testé dans l'app.**
- En suspens : test dans l'app (onglets, ouverture des modules depuis « Mes applis ») ; champs d'un lien `userMenu` gardés comme proposés (à revoir avec le premier consommateur).
- Prochaine étape : tester dans l'app ; reprise de `user` à la phase 0 bis.

## 2026-11-17 — Spécification de `user` (`feat/navigation`)

- Fait : premier essai du skill `migrate-module`. Fiche [user.md](user.md) : inventaire de `framework/modules/user` (écrans, consommateurs, dépendances), comportements à conserver, cible, plan par phases. Override `dev/default` appliqué par le skill. Aucun code modifié.
- Décidé (utilisateur) : écrans des notifications push hors périmètre (repris par `notifications`, supprimés au nettoyage) ; points d'entrée des modules regroupés dans `entries` (`myApps` ex-`entry`, `tab`, `userMenu` = tableau de liens dans l'accueil de `user`, `create` plus tard), `route` obligatoire et sans params ; emplacement `src/modules/user` ; store Redux des profils ; clé `fileManager` dans `ModuleConfig` ; alerte « heures calmes » portée ; « Envoyer un message » masqué ; `debug` et `splashads` migrés d'abord ; `birthdate` en `Temporal`.
- Vérifié : base tsc 776 erreurs (39 dans `modules/user`), eslint 2 090 erreurs / 88 warnings, 428 tests.
- En suspens : validation du plan ; champs d'un lien `userMenu` à confirmer en phase 0.
- Prochaine étape : phase 0 (`entries`, `fileManager`) après accord sur le plan.
- Ensuite (utilisateur) : skill `migrate-module` mis à jour avec les décisions de ce plan : `entries` et `fileManager` (inventaire, signaux de `framework.md`, phase 3), module déjà commencé dans `src/modules/` → on continue là, phase « 0 bis » pour les modules à migrer d'abord, nettoyage du code orphelin et hors périmètre, questions de forme quand une réponse ouvre une évolution du framework, valeurs renvoyées par params → store, `Temporal` recommandé.
- Retours (utilisateur) sur le skill : l'emplacement du module est **toujours demandé** (pas de règle « on continue dans `src/modules/` ») ; migrer d'abord un autre module est **toujours demandé**, et s'il est gros, le skill propose d'arrêter la migration en cours pour faire le préalable d'abord.
- Relecture (utilisateur) : store des profils de `user` en **zustand** (`createSessionStore`) au lieu de Redux (fiche §4 n°4, §5, §7) ; plus de clé `redux` dans la config de `user`.

## 2026-11-16 — Skill `migrate-module` (`feat/navigation`)

- Fait : skill `.claude/skills/migrate-module/` (lancé à la main) : préparation, inventaire du module, état des dépendances transverses, fiche + plan par phases, exécution phase par phase avec relecture. Registre des modules de référence (`myapps`, `auth`), enrichi à la main après relecture. Mention dans [README.md](README.md). Aucun code modifié.
- Décidé (utilisateur) : un module migré reste dans `src/framework/modules/` sauf réécriture quasi complète ; le développeur prend les décisions, le skill propose.
- En suspens : skill pas encore essayé sur un module.
- Prochaine étape : premier essai sur un module (relecture du skill au passage).

## 2026-11-11 — Détails de `GET /api/me/applications` (`feat/ia/vmou`)

- Décidé (utilisateur) : on ne change rien, comme le client web (détection des bibliothèques par l'adresse, `libraries` et `isExternal` ignorés, pas de repli sur les anciennes routes).
- Fait : sujet retiré de [later.md](later.md) ; [myapps.md](myapps.md) mis à jour (§3.1, §5.3, décisions, §9). Aucun changement de code.
- Ensuite (utilisateur) : les 3 commentaires qui renvoyaient à ce sujet de `later.md` disent maintenant que c'est voulu, comme le client web (`model/classification.ts`, dont le `ToDo(myapps-migration)` retiré ; `service/api.ts` : `isExternal`, `libraries`). Aucun changement de comportement.

## 2026-11-11 — Recherche de `MyAppsFilters` (`feat/ia/vmou`)

- Décidé (utilisateur) : pas de barre de recherche native du header ; la recherche de `MyAppsFilters` reste telle quelle, elle suit le design fourni. Aucun changement de code.
- Fait : sujet retiré de [later.md](later.md) ; [myapps.md](myapps.md) §4 n° 13 et décisions mis à jour.

## 2026-11-10 — Clé i18n du libellé d'un onglet (`feat/ia/vmou`)

- Décidé (utilisateur) : `tab.labelI18n` facultatif ; ordre : sa traduction, sinon `appName` de l'app du module (`myapps`), sinon `name` ; règle isolée dans une fonction.
- Fait : `ConfigForTab.labelI18n`, `getTabLabel` (dans `src/app/navigation-new/tabs.tsx`, à la demande de l'utilisateur ; sans test, Jest ne chargeant pas `tabs.tsx`), utilisé par `TabLabel` et l'ancienne `main-navigation`. Doc : ARCHITECTURE §2.3, §9 de [myapps.md](myapps.md).
- Vérifié : tsc 767, eslint propre, `yarn test` 411/411. **Pas testé dans l'app.**

## 2026-11-10 — Libellés des apps et des onglets : `appName` (`feat/ia/vmou`)

- Décidé (utilisateur) : afficher uniquement `appName` (traduit par le serveur selon `Accept-Language`), tabBar comprise ; plus de traductions locales ni de règles de correspondance. Le changement de langue redémarre l'app (`sessionSetup` relancé) ; cas ajouté dans [later.md](later.md).
- Fait : `EntApp.label` = `appName` ; `getAppLabel`, `getModuleLabel`, `Translate` et la plomberie `translate` supprimés ; libellé d'un onglet = celui de son app, sinon le nom du module. Sujet « Libellés de tous les onglets » retiré de `later.md`. Détail : §9 de [myapps.md](myapps.md).
- Vérifié : tsc 767, eslint propre, `yarn test` 411/411 (7 tests des règles supprimées retirés). **Pas testé dans l'app.**

## 2026-11-10 — Libellé de l'onglet `myapps` (`feat/ia/vmou`)

- Décidé (utilisateur) : `matchEntcoreApp: 'Portal'` sur `myapps` (droit universel, toujours renvoyé par le serveur) ; sujet retiré de [later.md](later.md).
- Fait : `hasRight: () => true` retiré ; `getModuleLabel` normalise les noms pour la clé i18n (`myapps-app-portal`), alias supprimé. Détail : §9 de [myapps.md](myapps.md).
- Vérifié : tsc 767, eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**

## 2026-11-10 — `myapps` phase 7 : nettoyage (`feat/ia/vmou`)

- Fait : suppression de `src/framework/modules/myapps` (plus aucun import extérieur) et de la modale `ModalsRouteNames.FavoritesManagement` de l'ancienne navigation. Détail : §9 de [myapps.md](myapps.md).
- Vérifié : tsc 767 (−10, code ancien supprimé), eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**
- Prochaine étape : tester `myapps` (phases 4 à 6) dans l'app ; module suivant selon STATUS (`user`).

## 2026-11-10 — « Scroll to top » sur appui du header (iOS 27) (`feat/ia/vmou`)

- Constaté : depuis iOS 27 sur iPhone (iPadOS 26), UIKit remonte le contenu de l'écran quand on appuie sur la barre de navigation (titre, zone vide : voulu par Apple). Les items natifs consomment l'appui, pas les vues React du header (pas de gesture recognizer) : appuyer sur un bouton `custom` remontait la liste. Indépendant de la liste (ScrollView, FlatList, FlashList). Problème connu : facebook/react-native#56061.
- Fait : `ScrollToTopGuard` (`react-native-screens/experimental`) autour des éléments React des items iOS du header (`navigation-new/header/index.tsx` : `headerCustom` et boutons à icône SVG). Son natif n'est compilé qu'avec le projet « gamma » de react-native-screens : le patch de react-native-screens compile maintenant `ios/gamma/scroll-to-top-guard/` seul (podspec) et retire son stub (`RNSGammaStubs`). `pod install` fait ; build iOS Debug réussi. `scrollsToTop` laissé par défaut (appui sur la barre d'état et le titre conservés).
- Remarque : `patch-package` ne sait pas régénérer le patch avec yarn berry (`--ignore-scripts` refusé) : les diffs ont été ajoutés à la main au fichier de patch (vérifié par `git apply --check -R`).
- **Pas testé dans l'app** (test par l'utilisateur) : sur iOS 27, un appui sur un bouton du header ne doit plus remonter la liste, un appui sur le titre ou la barre d'état si.

## 2026-11-10 — `myapps` phase 6 : ouvrir une app (`feat/ia/vmou`)

- Fait : `useOpenApp()` (module ouvrable, sinon `openUrl(getAppUrl(…))`), appelé par `MyAppsHomeScreen` ; `getAppModules` ne garde que les modules dotés d'une `entry` (carte cohérente avec l'ouverture). Détail : §9 de [myapps.md](myapps.md).
- Constaté : aucun module nouveau n'a de `matchEntcoreApp`, donc toutes les apps s'ouvrent dans le navigateur pour l'instant.
- Vérifié : tsc 776, eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**
- Prochaine étape : tester les phases 4 à 6, puis phase 7 (nettoyage).

## 2026-11-10 — Items du header complets (`feat/ia/vmou`)

- Décidé (utilisateur) : items de react-navigation (`unstable_header*Items`) comme contrainte, les quatre types (button, menu, spacing, custom) ; champs communs aux deux plateformes, ceux d'iOS dans `ios` ; `testID` obligatoire sur chaque action et chaque entrée de menu ; icône SVG (rendue en React) ou paire `{ ios, android }` (natif sur iOS) ; espacement fixe `spacing.minor` ; helpers `headerAction()`, `headerMenu()`, `headerSpacing()`, `headerCustom()` (+ `menuAction()`, `menuSubmenu()` pour les entrées).
- Fait : `src/app/navigation-new/header/` (`types.ts`, `items.ts`, `menu.ts` + test, `components.tsx`, `index.tsx`) ; menus Android (et iOS avec icône SVG) par `MenuView` de `@react-native-menu/menu`, entrée identifiée par son `testID`. Appelants : `myapps` (accueil en `headerCustom`, favoris : bouton natif `checkmark` / `ui-check`), `amodule` (avatar + vitrine des quatre types). Doc : ARCHITECTURE §3.2, CONVENTIONS.
- Constaté : native-stack inverse lui-même l'ordre des items de droite pour iOS (rien à faire) ; react-native-screens ne donne pas d'identifiant aux entrées d'un menu natif iOS (`identifier:nil`) : leur `testID` y est sans effet (suivi possible : étendre le patch).
- Vérifié : tsc 776, eslint propre, `yarn test` 418/418 (4 nouveaux). **Pas testé dans l'app** : vitrine d'`amodule` à vérifier sur iOS et Android.
- Ensuite (utilisateur) : `headerRightActions` liste ses items **de droite à gauche** (le premier au bord de l'écran, comme `rightBarButtonItems` d'UIKit) ; `headerLeftActions` de gauche à droite. Appelants remis dans cet ordre (`myapps` : menu au bord, comme l'ancien écran).
- Ensuite : bouton texte seul sur Android (marge de 12dp, une ligne, ripple sur tout le bouton) ; « Modifier » dans la vitrine d'`amodule`.
- Ensuite (utilisateur) : header du carrousel de `media` (`screens/carousel/navbar.tsx`) passé aux items : menu natif « options » (entrée « partager », `ellipsis` / `ui-options`) au bord, puis « télécharger » (`arrow.down.to.line` / `ui-download`), natifs sur iOS. `PopupMenu` et l'ancien `headerAction` n'y servent plus. `media-navbar-share` est maintenant le `testID` de l'entrée du menu (avant : l'enveloppe du bouton) ; le menu s'ouvre par `media-navbar-options`. Libellé du menu pour les lecteurs d'écran : « Partager » faute de traduction de « options » (`ToDo(media)`). L'ancien carrousel (`framework/components/carousel`, ancienne navigation) n'est pas touché. tsc 776, eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**

## 2026-11-09 — Boutons du header dans `navigation-new` (`feat/ia/vmou`)

- Fait : `src/app/navigation-new/header.tsx` : `headerLeftActions(...actions)` / `headerRightActions(...actions)` donnent les champs d'un côté pour les deux plateformes (Android `headerLeft` / `headerRight` en ligne, boutons de 48dp avec le ripple natif ; iOS un item `custom` par action). Une action = objet (`icon` : `SvgIconName` ou élément, `accessibilityLabel`, `testID`, `onPress`, `disabled`) ou fonction qui rend un composant à hooks affichant un `HeaderActionButton`. Règles reprises d'`amodule` et de `modalCloseButtonOptions`. Utilisé par `myapps` (accueil, favoris) et `amodule`. Doc : ARCHITECTURE §3.2, CONVENTIONS (conversions d'UI).
- Choix : bouton désactivé à demi-opacité ; marge de `spacing.minor` entre les boutons et le titre sur Android (comme la croix des modales).
- En suspens : `media/screens/carousel/navbar.tsx` utilise encore `headerAction` (bouton enveloppé dans un `PopupMenu`) ; libellés d'accessibilité des boutons onboarding / menu de `myapps` sans traduction (`ToDo(myapps-migration)`).
- Vérifié : tsc 776, eslint propre, `yarn test` 414/414. **Pas testé dans l'app.**

## 2026-11-09 — `myapps` phase 5 : modales (`feat/ia/vmou`)

- Décidé (utilisateur) : le filtre de `myapps/home` devient un param (`{ filter? }`) pour que le bouton du menu le connaisse (le menu se réduit sur le filtre Favoris, comme l'ancien).
- Fait : `myapps/menu`, `myapps/app-actions` (`formSheet`), `myapps/favorites` (`defineModal`, `useConfirmRemove`), `myapps/onboarding` (`transparentModal`) ; `MyAppsMenuItem` ; onboarding automatique par le state de session ; boutons du header et appui long branchés ; §4 n° 4-9 et 11 faits ; `hasHelpUrl` supprimé. Détail : §9 de [myapps.md](myapps.md).
- Vérifié : tsc 776, eslint propre, `yarn test` 414/414. **Pas testé dans l'app** (points à vérifier listés au §9).
- Prochaine étape : tester les phases 4 et 5 dans l'app, puis phase 6 (ouvrir une app).

## 2026-11-09 — Requêtes signées typées par les scopes d'un module (`feat/ia/vmou`)

- Décidé (utilisateur) : factory `getModuleTransport('<module>')` (« transport » plutôt que « fetch » : elle donne aussi les consommateurs d'API ; pas un hook : types seulement, appelable dans les services, thunks et hooks de session) ; opt-in, les appels existants ne changent pas ; les API dont le chemin ne commence pas par leur scope (`/api/me/applications`, sous `portal`) restent sur les fonctions du transport.
- Fait : paramètre de type `Scope` (7e, défaut `never`) sur `Module` / `CoreModule` / `EntModule` et leurs configs, `scope?: readonly Scope[]`, `ModuleScope<T>` ; `src/framework/util/transport/module-transport.ts` (`getModuleTransport`, `ModuleTransport`, `ScopedPath`) ; utilisé pour les préférences de `myapps`. Doc : ARCHITECTURE §2.3, CONVENTIONS « Données et état ».
- Vérifié : tsc 776 (aucune nouvelle erreur, pas de circularité de types), eslint propre, `yarn test` 414/414 (tests de types par `@ts-expect-error` dans `module-transport.test.ts`).
- En suspens : les sources d'images signées (`Image` de `media`) ne sont pas couvertes.
- Ensuite : module `auth` passé sur `getModuleTransport('auth')` (tous ses `tokenFetch` : `service/validation.ts`, `requirements.ts`, `userinfo.ts`, `token.ts`, chemins sous `auth`, `directory`, `userbook`). Ses `platformFetch` (non signés) ne changent pas. tsc 776, eslint propre, `yarn test` 414/414. **Pas testé dans l'app.**
- Ensuite : scope `portal` retiré d'`auth` (aucune requête d'auth dessous ; `myapps` le déclare, le jeton ne change pas). `infra` reste : seul module à le déclarer, utilisé par le tracker (`/infra/event/mobile/store`). `userinfo` : peut-être exigé par `/auth/oauth2/userinfo`, à tester avant de le retirer.

## 2026-11-07 — Rozenite : stores dans React Native DevTools (`feat/ia/vmou`)

- Fait : `@rozenite/metro` (Metro enveloppé par `withRozenite`, actif avec `WITH_ROZENITE=true`, script `yarn start:rozenite`), `@rozenite/redux-devtools-plugin` (enhancer en `__DEV__` dans `src/app/store`), `rozenite-zustand-devtools` (stores zustand listés dans `src/app/debug/devtools.ts`, hook dans `App`). Doc : ARCHITECTURE §6 bis.
- Vérifié : bundle iOS de dev avec Rozenite (2 plugins chargés), tsc 776, `yarn test` 413/413. **Pas testé dans les DevTools.**
- Ensuite : plugins React Navigation (`navigation-new/index.tsx`), Storage (MMKV de l'app, clés de secrets masquées), File System (`react-native-fs`) et Require Profiler (Metro + hook) ; hooks regroupés dans `useRozeniteDevTools` (`src/app/debug/devtools.ts`). Bundle de dev : 6 plugins chargés. Doc : ARCHITECTURE §6 bis.

## 2026-11-07 — `myapps` : suites de la revue du modèle (`feat/ia/vmou`)

- Décidé (utilisateur) : ouverture = module ouvrable sinon `/auth/redirect` (plus de distinction `web` / `connector`) ; `applications` transmis sans vérification ; modules typés `AllModulesNames` ; `EntApp.icon` et `User-Agent` gardés tels quels (on évite de transformer les données du serveur) ; `EMPTY_PREFERENCES` et palette du thème : pas de problème ; état « en cours » : hors périmètre.
- Fait : `ListedApp.hasModule` ; `toListedApps` + `filterApps` / `hasAppsToList` ; suppression de `AppOpeningStrategy`, `getAppOpeningStrategy`, `EntApp.isConnector`, `AppModule`. Détail : §8 et §9 de [myapps.md](myapps.md).
- Vérifié : tsc 776, eslint propre, `yarn test` 411/411. **Pas testé dans l'app.**
- Ensuite (utilisateur) : plus de signature manuelle de l'icône du workspace (`Image` signe) ; `getAppUrl` : pas de `/auth/redirect` pour une adresse de la plateforme.
- Prochaine étape : phase 5 (modales).

## 2026-11-07 — `myapps` : relecture de la phase 4 (`feat/ia/vmou`)

- Décidé : hooks d'un composant dans `hooks.ts` ; favoris dans l'ordre des préférences ; `ListedApp.opening` au lieu de `module` ; tablette hors sujet (`CLAUDE.md` créé).
- Fait : corrections de la revue (icônes en URL, séparateur FlashList 2, query des images, pictogramme web, accessibilité, clavier, mémoïsation, code mort). Détail : §9 de [myapps.md](myapps.md). Revue du modèle : 8 points fragiles en §8, à discuter.
- Vérifié : tsc 776, eslint propre, `yarn test` 423/423. **Pas testé dans l'app.**
- Prochaine étape : discuter les points du modèle (§8), puis phase 5.

## 2026-11-07 — `myapps` phase 4 : `MyAppsHomeScreen` (`feat/ia/vmou`)

- Fait : `src/modules/myapps/screens/home/` (écran + boutons du header en composants, options statiques) ; `components/` (`MyAppsList`, `MyAppsCard`, `MyAppsFilters`, `MyAppsFilterCell`, portés tels quels, anciens `testID` conservés) ; `filterApps` renvoie des `ListedApp` ; `hasAppsToList` / `useHasAppsToList`. Détail : §9 de [myapps.md](myapps.md).
- Choix d'implémentation : `useScrollToTop` ; recherche fermée à la perte de focus ; focus de la recherche sans délai (à vérifier).
- En suspens (`ToDo(myapps-migration)`) : appui sur une app (phase 6), appui long et boutons du header (phase 5).
- Vérifié : tsc 776 (aucune nouvelle), eslint propre, `yarn test` 422/422. **Pas testé dans l'app.**
- Prochaine étape : phase 5 (modales).

## 2026-11-07 — Contrainte pour `timeline` : notifications à part (`feat/ia/vmou`)

- Décidé : les notifications sortent de `timeline` dans le module `notifications`, consommé par `timeline` et par le futur module `home` (développé par ailleurs), qui ont tous deux un fil de notifications.
- Fait : fiche [timeline.md](timeline.md) (contrainte, §5.1) ; question d'architecture n° 1 de [STATUS.md](STATUS.md) complétée.
- Prochaine étape : phase 4 de `myapps`.

## 2026-11-06 — Icônes typées, puis annulé (`feat/ia/vmou`)

- Décidé : une icône `Svg` est typée `SvgIconName`. Règle dans [CONVENTIONS.md](../CONVENTIONS.md).
- Fait : `EntAppDisplay.icon`, `DEFAULT_APP_ICON`, surcharges d'icônes de `myapps` et des notifications ; `getAppSvgIcon` (via `svgExists`) ; `media/resource-display` et `communities` sans cast.
- Constaté : `EntApp.icon` n'est pas toujours un `Svg` (image du workspace, URL : ancien `resolveAppIcon`) ; il reste une référence `string`, à traiter avec `MyAppsCard` en phase 4. Le modèle ne peut pas vérifier les noms (`svgExists`) : la liste des SVG ne se charge pas sous Jest (imports ESM) ; la vérification est dans les hooks.
- Vérifié : tsc 775 (aucune nouvelle), eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**
- **Annulé** à la demande de l'utilisateur (le typage venait d'une erreur de sa part) : icônes de nouveau en `string`, règle « Icônes » retirée de CONVENTIONS. Au passage, `community-card-small` utilise `useModuleAppDisplay('communities')` (on est dans ce module) : tsc 776, erreur voulue.

## 2026-11-06 — `EntAppImage` et `ModuleImage` (`feat/ia/vmou`)

- Décidé : un composant par source du nom : `EntAppImage` (nom d'app ENT venu du serveur, `useEntAppDisplay`) et `ModuleImage` par-dessus (module connu du code, `AllModulesNames`). Règle « app ENT ou module » dans [CONVENTIONS.md](../CONVENTIONS.md).
- Fait : `src/framework/components/picture/ent-app-image/` (corps de l'ancien `ModuleImage`, styles déplacés) ; `module-image` réduit à `EntAppImage` + `useModuleAppName` (exporté par les hooks de `myapps`).
- Vérifié : tsc 775 (aucune nouvelle ; les 2 erreurs préexistantes du rendu de remplacement ont suivi le code), eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**

## 2026-11-06 — Noms de modules typés (`feat/ia/vmou`)

- Décidé (utilisateur) : `useModuleAppDisplay`, `useModuleApp` et `useModuleAppName` n'acceptent qu'un `AllModulesNames` ; `ModuleWithRights` prend `Pick<AnyModule, 'name'>`. On ne doit pouvoir obtenir qu'un module qui existe. Dans les tests, les noms de modules restent fictifs (les modules de test `amodule`… disparaîtront) : on surcharge les types.
- Fait : `useModuleApp` / `useModuleAppName` typés ; `src/app/module-toolkit/rights.test.ts` surcharge le type de `isModuleAvailableForUser` (nom quelconque).
- `ModuleImage` (`src/framework/components/picture/module-image`) prend une prop `moduleName: AllModulesNames` (ex-`appName: string`) ; ses appelants `wiki` passent `moduleName`.
- Conséquence : tsc 775 au lieu de 768. Erreurs **voulues** : 7 appels avec un module non migré (5 de `useModuleAppDisplay`, 2 de `ModuleImage` dans `wiki`), corrigés au fil des migrations. Ne pas les traiter comme des régressions.

## 2026-11-06 — Types rangés dans les fichiers de types (`feat/ia/vmou`)

- Décidé : un type utile à plusieurs fichiers va dans le fichier de types de son dossier (`types.ts`, `model/index.ts`…) ; un type interne reste dans son fichier, non exporté, voire sans nom. Règle dans [CONVENTIONS.md](../CONVENTIONS.md).
- Fait : `src/app/module-toolkit/types.ts` (`ModulesMap`) ; `src/modules/myapps/model/index.ts` (`Translate`, `AppConfig`, `MyAppsFilter`) ; `src/modules/myapps/hooks/types.ts` (`MyAppsDispatch`, `EntAppDisplay`). Restés locaux : `LoadedModules`, `ModuleWithRights`, `LabelSourceData`, `FilterAppsContext` ; dépendances de `createMyAppsSessionHooks` sans nom.
- Vérifié : tsc 768, eslint propre, `yarn test` 418/418.
- Ensuite : `ModulesMap` → `AllModulesMap` (comme `AllModulesArray`) ; l'ancien type objet `AllModulesMap` → `AllModulesByName`.
- Puis : la Map devient un objet typé `AllModulesByName` (`useModulesByName()`, ex-`useModulesMap()` ; `getModuleByName` pour un nom quelconque) ; le type `AllModulesMap` est supprimé.
- Enfin : `AllModulesByName` → `AllModulesRecord`, `useModulesByName` → `useModulesRecord`. Le tableau des modules du contexte est en lecture seule (`Readonly<AllModulesArray>`, figé), comme `useModules()`.

## 2026-11-06 — Modules par nom en O(1) (`feat/ia/vmou`)

- Décidé : un module se lit par son nom dans une Map, pas par `modules.find(…)`. Règle dans [CONVENTIONS.md](../CONVENTIONS.md).
- Fait : `ModuleContext` (`src/app/module-toolkit/loader.tsx`) contient `{ modules, byName }`, construits une fois ; `useModulesMap()`, `useModule(name)` ; utilisés par `useModuleAppName` (`myapps`) et `src/app/navigation-new/open-module.ts`.
- Vérifié : tsc 768, eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**
- Prochaine étape : phase 4 de `myapps` (écran).

## 2026-11-06 — `myapps` : `useTabLabel` supprimé (`feat/ia/vmou`)

- Décidé : `useTabLabel` redondant avec `useModuleAppDisplay` (même libellé, écrit avant lui) : supprimé.
- Fait : `TabLabel` (`src/app/navigation-new/tabs.tsx`) lit `useModuleAppDisplay(module.name).label`.
- Vérifié : tsc 768, eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**
- Prochaine étape : phase 4 de `myapps` (écran).

## 2026-11-06 — Couleurs de la palette typées (`feat/ia/vmou`)

- Décidé : un nom de couleur de la palette est typé `ThemeColorName` (`keyof palette.complementary` + `primary` / `secondary`), pas `string`. Règle dans [CONVENTIONS.md](../CONVENTIONS.md).
- Fait : `src/app/theme.ts` (`ThemeColorName`, `isThemeColorName`, `getThemeColorShades`) ; `myapps` (`EntApp.color`, `getAppColor` qui écarte une couleur inconnue, `getAppShades`) ; surcharges de `src/modules/notifications/hooks.ts`.
- Vérifié : tsc 768 (aucune nouvelle), eslint propre, `yarn test` 418/418. **Pas testé dans l'app.**
- Prochaine étape : phase 4 de `myapps` (écran).

## 2026-11-06 — `myapps` : relecture de la phase 3 (`feat/ia/vmou`)

- Décidé : `useEntAppDisplay(entAppName)` / `useModuleAppDisplay(moduleName)` → `{ colors: IShades, icon, label }`, couleurs **primaires** par défaut, au lieu de `useAppTheme` / `useAppBadge` ; un badge est un objet construit par l'appelant ; `useNotificationEntApp` (+ `useNotificationEntAppDisplay`) dans le module `notifications` ; `selectAggregatedApps` gardé seulement pour l'ancien code de `framework/modules/myapps` jusqu'à la phase 7.
- Fait : `src/modules/myapps/hooks/display.ts`, `src/modules/notifications/hooks.ts` ; consommateurs migrés (`module-image`, `blog`, `homework`, `news`, `communities` ×3, `timeline/notification-top-info`, `main-navigation`) ; façades `use-app-theme.ts`, `use-app-badge.ts` supprimées.
- Vérifié : tsc 768 (aucune nouvelle), eslint propre sur le nouveau code, `yarn test` 417/417. **Pas testé dans l'app.**
- En suspens : rien n'est commité depuis la phase 0.
- Prochaine étape : phase 4 (écran).

## 2026-11-06 — `myapps` phase 3 : API publique (`feat/ia/vmou`)

- Fait : hooks `src/modules/myapps/hooks/` (`useEntApps`, `useEntApp`, `useAppModules`, `useModuleApp`, `useTabLabel`, `useFavorites`, `useShowAllApps`, `useFilteredApps`, `useAppTheme`, `useAppBadge`) ; règles `getModuleLabel`, `getAppModules` ; libellés des onglets dans `src/app/navigation-new/tabs.tsx` ; façades `@deprecated` de `framework/modules/myapps` (hooks et sélecteurs) réécrites sur le nouveau state ; `media/hooks/resource-display.ts` lit `useEntApp`. Détail : §9 de [myapps.md](myapps.md).
- Gardé tel quel : thème par défaut = les gris de l'ancien module (pas des nuances, `ToDo(myapps-migration)`) ; recherche par nom de module limitée aux modules chargés (les modules non migrés gardent le thème par défaut, comme avant).
- Vérifié : tsc sans nouvelle erreur (769), eslint propre, `yarn test` 417/417. **Pas testé dans l'app.**
- En suspens : rien n'est commité depuis la phase 0.
- Prochaine étape : phase 4 (écran).

## 2026-11-06 — `myapps` phase 2 : chargement (`feat/ia/vmou`)

- Fait : `src/modules/myapps/session.ts` (`createMyAppsSessionHooks`) : `sessionSetup` charge les apps (bloquant, écrit au `commit`), `onSessionStart` les préférences (échec → `status: 'error'`, rien d'écrit après la fin de la session). Branché dans `index.ts` (`getStore().dispatch`, `I18n.get`). `ToDo` retiré de `src/modules/auth/flows/start-session.ts`. Règle `session.ts` ajoutée à [CONVENTIONS.md](../CONVENTIONS.md) (choix de Claude, à valider).
- Vérifié : tsc sans nouvelle erreur (769), eslint propre, `yarn test` 413/413. **Pas testé dans l'app.**
- En suspens : rien n'est commité depuis la phase 0.
- Prochaine étape : tester la connexion dans l'app (state `myapps` dans Reactotron), puis phase 3.

## 2026-11-06 — `myapps` : relecture de la phase 1 bis (`feat/ia/vmou`)

- Décidé : règles du modèle regroupées par objectif (`model/display.ts`, `opening.ts`, `classification.ts`, `favorites.ts`, `onboarding.ts`) au lieu de `model/rules/` ; `filterApps` dans le modèle (`classification.ts`) ; `use-cases.ts` remplacé par `actions.ts` (actions de l'utilisateur : les thunks y passent) ; `store/actions.ts` → `store/action-creators.ts` (types d'actions et action creators Redux seuls). Règles générales mises à jour dans [CONVENTIONS.md](../CONVENTIONS.md).
- Fait : code et tests réorganisés en conséquence (aucun changement de comportement).
- Vérifié : tsc sans nouvelle erreur (769), eslint propre, `yarn test` 408/408 (83 pour `myapps`). **Pas testé dans l'app.**
- En suspens : rien n'est commité depuis la phase 0.
- Prochaine étape : phase 2 (chargement).

## 2026-11-06 — `myapps` phase 1 bis : code conforme à la conception (`feat/ia/vmou`)

- Fait : `model/` (types seuls) + `model/rules/` (un fichier par règle, avec tests ; `business.ts` supprimé) ; `service/api.ts` (`namespace API`), `service/adapter.ts` (hydratation `toEntApps`, `toPreferences` / `fromPreferences`) ; store `apps` + `preferences.favorites`, `refreshMyApps({ translate })` ; `filterApps(apps, filter, { favorites, getModule, showAllApps })` avec filtre `display` et tri. Framework : `isModuleAvailableForUser`, `useUserAvailableModules`. Détail : §9 de [myapps.md](myapps.md).
- Corrigé : les apps `display: false` sont gardées (elles étaient filtrées à la réception).
- Vérifié : tsc sans nouvelle erreur (769), eslint propre (hors erreur préexistante de `loader.tsx`), `yarn test` 408/408 (83 pour `myapps`). **Pas testé dans l'app.**
- En suspens : rien n'est commité depuis la phase 0.
- Prochaine étape : phase 2 (chargement).

## 2026-11-06 — `myapps` : conception des données revue (`feat/ia/vmou`)

- Fait : conception consolidée avec l'utilisateur et écrite dans [myapps.md](myapps.md) (§5.2 à §5.7, décisions §7, phase 1 bis en §6). Règles générales ajoutées à [CONVENTIONS.md](../CONVENTIONS.md) (règles arbitraires mises en valeur, `namespace API` dans `service/`, service qui hydrate, ce qui va dans le state). Sujet transverse « changement de langue sans redémarrage » et `isExternal` ajoutés à [later.md](later.md). **Aucun code modifié.**
- Décidé : `EntApp` hydraté par le service et stocké ; réponse `API.EntAppResponse` ; ni favoris ni module dans l'app (combinés à la lecture) ; `AppOpeningStrategy` / `getAppOpeningStrategy` au lieu de séparer apps et connecteurs ; toutes les apps stockées, `display` gardé et filtré à l'affichage ; `model/rules/`, un fichier par règle ; `favorites` partout sauf dans l'API ; `isModuleAvailableForUser`, `useUserAvailableModules` ; langue : rien pour l'instant.
- Constaté : le code actuel filtre sur `display` à la réception (`buildUserApps`), contrairement à l'ancien agrégat.
- En suspens : la phase 1 n'est toujours pas commitée.
- Prochaine étape : phase 1 bis (reprise du code de la phase 1), puis phase 2.

## 2026-11-06 — `myapps` phase 1 : structure revue (`feat/ia/vmou`)

- Demandé à la relecture : `business.ts` mélangeait règles, utilitaires et use-cases ; `MyApp` mal nommé ; le modèle contenait le type du state Redux.
- Fait : `model/business.ts` ne garde que les règles ; `use-cases.ts` (`buildUserApps`, ex-`aggregateApps`, `filterApps` + `MyAppsFilter`) ; `util.ts` (`normalizeString`, `toKebabCase`, `getAppTestID`) ; `service/adapter.ts` (`parsePreferences`) ; `reducer/` → `store/` avec `state.ts` (`MyAppsState`) ; format stocké de l'onboarding dans `storage.ts` (la règle prend la version vue) ; `MyApp` → `UserApp`. Règle générale « Structure d'un module » ajoutée à [CONVENTIONS.md](../CONVENTIONS.md).
- Vérifié : tsc sans nouvelle erreur (769), eslint propre, `yarn test` 398/398.
- En suspens : le nom `UserApp` est mon choix (la question a été interrompue) : à confirmer. (Remplacé par `EntApp` le 2026-11-06, entrée ci-dessus.)
- Prochaine étape : phase 2 (chargement).

## 2026-11-04 — `myapps` phase 1 : modèle, service, reducer, storage (`feat/ia/vmou`)

- Fait : `src/modules/myapps/` passe en `EntModule` avec `model/` (types + règles pures, 59 tests), `service/` (`/api/me/applications`, préférences), `reducer/` (Redux, `createSessionReducer`, thunks `refreshMyApps` / `toggleFavorite` / `saveFavorites`, 9 tests), `storage.ts` (déplacé, l'ancien devient façade). Supprimés : `store.ts`, l'ancien `service.ts`. Détail et écarts volontaires : §9 de [myapps.md](myapps.md).
- Hors module : `configureStore` sans `preloadedState` ; reducers de modules à typer sur toute action (règle dans [CONVENTIONS.md](../CONVENTIONS.md)) ; anciens sélecteurs `myapps` protégés contre le nouveau state (sinon `media/resource-display.ts` plantait).
- Vérifié : tsc sans nouvelle erreur (769 contre 776 avant la phase 0), eslint propre, `yarn test` 393/393. **Pas testé dans l'app.**
- Prochaine étape : phase 2 (chargement).

## 2026-11-04 — `myapps` phase 0 : droits, `entry`, `useOpenModule` (`feat/ia/vmou`)

- Fait : `isModuleAvailable` (`src/app/module-toolkit/rights.ts`, 14 tests) et `useAvailableModules` ; onglets masqués par un `if` par écran d'onglet (navigation toujours statique) ; clé `entry?` sur `ModuleConfig` (écran sans params obligatoires, vérifié par le type), `tab.route` facultatif qui en hérite ; `useOpenModule` / `useCanOpenModule` (`src/app/navigation-new/open-module.ts`), nom typé sur les modules qui ont une `entry` ; `myapps` déclare `entry: 'myapps/home'`. Doc : ARCHITECTURE §2 et §3.2.
- Vérifié : tsc sans nouvelle erreur (776 avant / après, les mêmes), eslint propre sur les fichiers touchés, `yarn test` 325/325. **Pas testé dans l'app** (simulateur).
- Choix d'implémentation : sans session, `useAvailableModules` ne renvoie rien, mais les onglets ne sont pas filtrés (évite un navigateur d'onglets vide pendant la déconnexion) ; `useOpenModule` ne marche que depuis un écran des onglets.
- Prochaine étape : `myapps` phase 1.

## 2026-11-04 — Spec `myapps` validée (`feat/ia/vmou`)

- Décidé : `useOpenModule` (+ `canOpenModule`) devient l'API publique du framework pour ouvrir un module (§5.6 de [myapps.md](myapps.md)). Pas de retour forcé à `entry` pour un onglet déjà ouvert : le fonctionnel ne permet pas ce cas.
- Reporté ([later.md](later.md)) : bibliothèques, langue d'`appName`, disponibilité de `GET /api/me/applications`. En attendant : comportement actuel.
- Prochaine étape : `myapps` phase 0 (`isModuleAvailable`, `entry`, `useOpenModule`).

## 2026-11-04 — Questions `myapps` tranchées (`feat/ia/vmou`)

- Décidé : route d'entrée = clé `entry` **facultative** sur la config de module, dont `tab.route` hérite (pas l'inverse) ; favoris « après succès » partout ; libellés d'onglets (`myapps` par l'i18n, les autres par `useTabLabel`) acceptés mais à revoir ; recherche native du header plus tard.
- Reçu : la forme de `GET /api/me/applications` (intégrée en §5.3 de [myapps.md](myapps.md)) : `libraries` devient booléen, nouveau champ `appName` (libellé traduit).
- Créé : [later.md](later.md), qui reprend les sujets reportés de STATUS et ajoute les « décisions à revoir ».
- En suspens : `useOpenModule` comme API publique du framework (avis favorable, conditions en §8 Q1) ; bibliothèques, langue d'`appName`, disponibilité de l'API sur toutes les plateformes (§8 Q2).
- Prochaine étape : valider ces points, puis phase 0.

## 2026-11-04 — Conventions + spec `myapps` v2 (`feat/ia/vmou`)

- Fait : [CONVENTIONS.md](../CONVENTIONS.md) (règles pour toute la migration) ; [myapps.md](myapps.md) réécrite (v2).
- Décidé (règles générales) : bottom sheet `@gorhom/bottom-sheet` → écran `formSheet` (exemple `src/modules/auth/screens/switch-account.tsx`) ; `react-native-modal` → écran `transparentModal` ; signaler les cas où react-navigation ferait mieux ; ne pas traduire les noms de composants.
- Décidé (`myapps`) : Redux conservé ; `GET /api/me/applications` remplace `/applications-list` + `/myApps/config`, préférences à part ; apps en `sessionSetup` **bloquant**, préférences en `onSessionStart` ; plus de `buildAppLookupMap` / `AllModules()` (hooks de module) ; stockage par le framework de storage et ses hooks, clés inchangées ; `isModuleAvailable` en phase 0 ; `EntModule` + `hasRight: () => true` ; ordre d'onglet 40 ; onboarding corrigé (version, une fois par session) ; délais supprimés à l'essai.
- En suspens : forme de `GET /api/me/applications` (absente du repo) ; route d'entrée d'un module (explication + 3 propositions, recommandation : clé `entry`) ; autres questions en §8 de la fiche.
- Prochaine étape : obtenir la réponse de l'API, trancher la route d'entrée, puis phase 0.

## 2026-11-04 — Revue du suivi par l'utilisateur (`feat/ia/vmou`)

- Décidé :
  - **reportés** : notifications (ouverture, redirection), intents, modal / FormSheet « as promise ». Ils ont leur propre section dans [STATUS.md](STATUS.md) ;
  - `framework/util/media-deprecated` sera supprimé entièrement, au profit de `src/modules/media` ;
  - la série `docs-temp/auth/` est abandonnée ; la doc auth sera écrite dans `docs/` ;
  - le TODO du transport (refresh impossible → `logout`) devient une tâche indépendante ;
  - terminologie : « requirements », jamais « prérequis ».
- Corrigé : `audience` n'est **pas** migré (seule la partie issue de `auth` l'est) ; il passe dans les modules anciens.
- Ajouté : une section « Questions ouvertes » dans STATUS ; une section « Ancienneté de conception à corriger au passage » dans le gabarit et dans [myapps.md](myapps.md) (§4, dont un bug sur la version de l'onboarding). Dans `myapps`, les intents sont sortis du périmètre et ses questions passent en §8.
- Prochaine étape : trancher les questions d'architecture 2 et 3 de STATUS, et celles de [myapps.md](myapps.md) §8.

## 2026-11-04 — Mise en place du suivi + spec `myapps` (`feat/ia/vmou`)

- Fait : création de `docs/migrations/` (README avec protocole inter-sessions, STATUS, JOURNAL, gabarit) ; fiches `auth` et `media` reprises des notes des sessions d'octobre ; spécification de `myapps` (inventaire de l'ancien module, consommateurs, comportements à conserver, cible, plan en 8 phases).
- Constaté : l'app ne charge plus aucun module ancien (`AllModules()` renvoie `[]`) ; `useAppTheme` renvoie donc toujours le thème par défaut ; `src/modules/myapps/service.ts` ne compile pas ; `framework/modules/timeline/index.tsx` utilise une API `EntModule` obsolète ; la série `docs-temp/auth/` n'est pas dans ce checkout.
- Décidé : rien côté code. Organisation du suivi : voir [README.md](README.md).
- En suspens : les 6 questions ouvertes de [myapps.md](myapps.md) §7.
- Prochaine étape : trancher ces questions, puis phase 0 / 1 de `myapps`.

## 2026-10-29 — Migration `media` (reconstitué)

- Fait : module `src/modules/media` (carrousel, PDF, téléchargement, composants signés), façades `@deprecated`. Détail : [media.md](media.md).

## 2026-10-26 → 2026-10-27 — Modèle cible `auth` (reconstitué)

- Fait : champ `startup`, transport (`accountFetch`, refresh unique, annulation par session), cycle de session des modules (`sessionSetup`, `onSessionStart`, `onSessionRelease`), notifications par session, `createAuthFlows` / `useAuthFlows`. Détail : [auth.md](auth.md).

## Octobre 2026 — Migration `auth` phases 1 à 6 (reconstitué)

- Fait : stores zustand, sign-in, requirements, templates publics, façades `@deprecated`, tests Jest (stores, persistance, navigation du sign-in).
