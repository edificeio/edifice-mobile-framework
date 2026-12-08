# Bascule : `workspace`

> Statut : assaini (pas testé dans l'app) — mis à jour le 2026-12-07
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.

## 1. Ce que fait le module

L'« Espace documentaire » : l'utilisateur parcourt ses dossiers (racine : « Mes documents », « Partagés avec moi », « Documents protégés », « Corbeille »), ouvre un fichier dans le carrousel de `media`, ajoute des fichiers (appareil photo, galerie, documents), crée un dossier, et, après un appui long (sélection), renomme, copie, déplace, télécharge (Android), met à la corbeille, restaure ou supprime. Glisser une ligne : supprimer (ou restaurer dans la corbeille).

Entrées : « Mes applis » (app ENT `Espace documentaire`), et deux notifications de partage (`WORKSPACE` `SHARE`, `SHARE-FOLDER` / `CONTRIB-FOLDER`) qui ouvrent le dossier partagé.

D'autres modules et le framework utilisent son **code** (service d'envoi de fichiers, `computeVideoThumbnail`, actions de transfert) : c'est pour cela qu'il est un préalable (vague 2).

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) (2026-12-05).

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 25 | 2 402 | 2 (`workspace`, `workspace/file-preview`) | 0 (une `ModalBox` dans l'écran) | 2 | oui |

- **Modules anciens importés** :
  - `timeline` (`module-config`) et `~/framework/navigation/tabModules` : seulement dans `notif-handler.ts`, pour ouvrir l'écran dans l'onglet de `timeline`. Partent avec le geste 19.
  - `auth` (façades : `getSession`, `assertSession`, `AuthActiveAccount`) : geste 14.
  - `media` (façade `toURISource` dans `actions/fileTransfer.ts`) : façade `@deprecated` du nouveau module, gardée (catégorie « Façade »).
  - Aucune navigation vers un module ancien, aucun state d'un autre module.
- **Ancienne navigation** : `navigation/navigator.tsx` (`createModuleNavigator`), `navigation/index.ts` (`workspaceRouteNames`), `~/framework/navigation/navBar` (`navBarOptions`), `NativeStackScreenProps`, `navigation.setOptions` avec `headerLeft` / `headerRight` (`PopupMenu`, `NavBarAction`, `HeaderBackButton`), et `openMultimediaCarousel` (`~/framework/components/carousel-multimedia/openCarousel`, `@deprecated`), qui navigue par l'ancien `navigationRef`, plus branché.
- **Importeurs** (code seul, chemins inchangés : **aucune façade**, personne n'importe `module-config.ts` ni `navigation/`) :
  - `service` (`workspaceService`, `computeVideoThumbnail`) : `support/actions.ts` (+ son test, qui le mocke), `user/screens/profile/screen.tsx`, `framework/util/htmlParser/content.tsx`, `htmlParser/rn.ts`, `framework/components/inputs/rich-text/native-viewer/utils/parser.ts`, `rich-text/file-import/screen.tsx` ;
  - `service/types` (`IWorkspaceUploadParams`) : `rich-text/form/types.ts`, `rich-text/file-import/types.ts`, `mails/components/attachments/modal-import/types.ts` ;
  - `actions/fileTransfer` : `homework/actions/createEntry.ts`.
  - `src/app/override/modules.ts` (ancienne liste par marque, **fichier overridé**) : `require` du module, non touché (comme `blog` et `wiki`).

## 3. Comportements à conserver

Aucun `testID` dans le module aujourd'hui. Flows Maestro possibles (proposés, pas bloquants) ; il faut un compte avec l'Espace documentaire et quelques fichiers.

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | Ouvert depuis « Mes applis » : racine avec ses 4 dossiers, titre « Espace documentaire » ; un dossier ouvre un nouvel écran titré par son nom ; dossier vide : écran vide propre au dossier (corbeille : image `empty-trash`) | `workspace-01-navigation.yaml` (après `myapps-03`) | non jouable sur la branche (module non chargé) | |
| 2 | Un fichier ouvre le carrousel de `media` sur les fichiers du dossier, au bon index | `workspace-02-carrousel.yaml` | | |
| 3 | « + » (dans « Mes documents » et dans un sous-dossier partagé) : appareil photo, galerie, documents ; « Créer un dossier » dans « Mes documents » seulement ; pendant l'envoi, indicateur au centre, puis liste rechargée | manuelle (sélecteur de fichiers natif) | | |
| 4 | Appui long : sélection, nombre de fichiers sélectionnés à côté du bouton retour, menu « … » selon le dossier (renommer : un seul fichier dans « Mes documents » ; copier : hors corbeille ; déplacer : « Mes documents » ; restaurer : corbeille ; télécharger : Android, sans dossier sélectionné ; supprimer : « Mes documents » ou corbeille) | `workspace-03-selection.yaml` | | |
| 5 | Pendant la sélection, retour (bouton, geste, touche Android) vide la sélection au lieu de quitter l'écran | `workspace-03-selection.yaml` | | |
| 6 | Renommer / copier / déplacer / créer un dossier : la `ModalBox` (`WorkspaceModal`, arbre des dossiers), puis la liste rechargée | manuelle | | |
| 7 | Glisser une ligne : « Supprimer » (corbeille dans « Mes documents », alerte de suppression définitive dans la corbeille) ; dans la corbeille, glisser vers la droite : « Restaurer » | manuelle | | |
| 8 | Tirer pour rafraîchir ; erreur de chargement : écran d'erreur, tirer pour réessayer | manuelle (mode avion) | | |

Notifications : `SHARE` et `SHARE-FOLDER` / `CONTRIB-FOLDER` ouvrent le dossier partagé. Convertis en `intents.notification`, **pas lus sur la branche** (s'ouvrent sur le web) : pas jouables avant la lecture des intents.

Stockage : aucun (`storageName: 'workspace'` déclaré, jamais utilisé).

## 4. Dans la bascule

Fait le 2026-12-07 (décisions en §6), non commité.

- **Config** (gestes 1, 2, 3, 17) : `module-config.ts` supprimé ; `index.ts` déclare un `EntModule` : `name: 'workspace'`, `scope: ['workspace']`, `matchEntcoreApp: 'Espace documentaire'`, `entTrackingName: 'Workspace'`, `fileManager` (`upload`, inchangé), `redux: { reducer }`, `screens`, `intents`, `entries.myApps` vers la route d'accueil. `storageName` disparaît (jamais utilisé). `hasRight` **n'est pas porté** : l'ancien `hasRight` ne recevait que les apps de nom exact `Espace documentaire` (`getMatchingEntcoreApps`) et vérifiait qu'une contient `ESPACE DOCUMENTAIRE` : toujours vrai, `matchEntcoreApp` suffit (même comparaison exacte qu'avant). Ligne dans `src/app/config/modules.ts`.
- **Routes** (gestes 4, 5) : `workspace` (accueil, empilé pour chaque sous-dossier) → `workspace`, inchangée (décision 1) ; `workspace/file-preview` → supprimée avec son écran (décision 3). Télémétrie inchangée pour l'accueil. Params de l'accueil `{ filter, parentId, title? } | undefined` (`type`), `undefined` = racine (l'ancien `initialParams` `{ filter: ROOT, parentId: 'root' }`) ; `title` devient facultatif (la notification `SHARE` peut ne pas en donner, l'écran avait déjà un repli).
- **Écran `file-list`** (gestes 6, 8, 18) : `defineScreen`, titre par les options (`route.params?.title ?? workspace-filelist-title`, au lieu du `setOptions` fait à chaque rendu), `useNavigation()` dans le composant (`addListener('focus')`, `push`, `isFocused`), `push('workspace', …)` au lieu de `moduleConfig.routeName`. En-tête : `setOptions` gardé dans un `useLayoutEffect` (dépend de la sélection) avec les nouveaux items : `headerRightActions(headerMenu({ … items: menuAction(…) }))`, les `MenuAction` (dont `cameraActionFm`, `galleryActionFm`, `documentActionFm`, `deleteAction`) traduits en `menuAction`, `testID` ajoutés (`workspace-filelist-menu`, `workspace-filelist-menu-<action>`) ; gauche : décision 2. `usePreventRemove` gardé tel quel (react-navigation). `withSession` autour du composant connecté, `session` en second argument de `mapStateToProps`. `moduleConfig.getState` → `getState` local (`state.workspace`), `moduleConfig.name` → `'workspace'`.
- **Carrousel** (geste 9) : `openMultimediaCarousel` → `useOpenMedia().openCarousel` (mêmes params).
- **Reducer** : `moduleConfig.namespaceActionType` → fonction locale qui donne le même préfixe `WORKSPACE_` (modèle : bascule de `blog`). Types d'actions inchangés.
- **Imports d'`auth`** (geste 14) : `assertSession` / `getSession` → `~/modules/auth/store/accounts` (`actions/`, `service/index.ts`, `components/image.tsx`) ; `AuthActiveAccount` → `~/modules/auth/model`.
- **Ajouts découverts** : `useNavigation<StackNavigation>()` pour `push` (modèle : `wiki`) ; `newFilter as Filter` (l'id d'un dossier de la racine sert de filtre, comme avant, non typé) ; les `MenuAction` nomment les SF Symbols par une `string` : `as` vers le nom d'SF Symbol de `HeaderMenuIcon` dans `toHeaderMenuAction` ; libellés des menus (lecteurs d'écran) pris à `richeditor-addfiles` et `common-edit`, avec un `ToDo(workspace-migration)` (modèle : `blog`).
- **Hors de la bascule, laissés** : erreurs `tsc` déjà là (TS2304 de `types.ts`, TS2554 de `useRef()`, `actions/`, `service/`).
- **Suivi calculé** : `screens/file-list/screen.tsx` remet `headerLeft: undefined` dans `setOptions` en sortant de la sélection (Android) ; le compteur le prenait pour du contenu ancien. Corrigé dans `cli/migration-status.js` (décision 5) : `workspace` passe en `basculé, sans test`.
- **Notifications** (geste 19) : `notif-handler.ts` → `intents.ts` (deux `notificationIntent`, `managed` → booléen, `navigation.navigate('workspace', { filter: Filter.SHARED, parentId, title })`, sans `trackInfo` ni onglet de `timeline`).
- Pas de `callAtLogin`, pas de storage, pas de widget, pas d'intent de ressource, pas de modale globale.
- **Façades** : aucune.

## 5. Hors de la bascule

### Backlog

Traité par l'assainissement du 2026-12-07 (§9), non commité : 1 à 6 et 8 à 18. Restent : 7 (`temporal`, reporté), 19 (`droits`, sans objet ; « Télécharger » reste masqué sur iOS).

| # | Sujet | Point |
| --- | --- | --- |
| 1 | `connect` | 2 écrans en `connect(` avec `bindActionCreators` et des `as unknown as` |
| 2 | `try-action` | 12 `tryActionLegacy` dans `file-list` (les 3 de `file-preview` partis avec lui) |
| 3 | `classes` | `WorkspaceFileListItem` est un `PureComponent` |
| 4 | `structure` | `screens/file-list/screen.tsx` fait 600 lignes (menu d'en-tête, actions de glissement, modale) ; `reducer.ts` mélange types du domaine (`IFile`, `IFolder`, `Filter`) et state ; `service/` sans `namespace API` ni `getModuleTransport('workspace')` (`sessionFetch` direct) ; `folderAdaptater.ts` (faute) à côté d'`adapters.ts` ; `actions/` en deux fichiers |
| 5 | `api-publique` | `workspaceService`, `computeVideoThumbnail`, `IWorkspaceUploadParams` et `actions/fileTransfer` sont lus par 11 fichiers (framework, `support`, `user`, `mails`, `homework`) : à exposer proprement, ou à remonter dans le framework (envoi de fichiers, miniatures vidéo : génériques) |
| 6 | `ui` | `WorkspaceModal` (`ModalBox`) → `transparentModal` ou `formSheet` (un type de modale = un écran) ; `PopupMenu` déjà converti par la bascule |
| 7 | `temporal` | `moment` dans `service/adapters.ts` (format `YYYY-MM-DD HH:mm.ss.SSS`) et `WorkspaceFileListItem` (`displayPastDate`) |
| 8 | `styles` | styles en ligne dans `components/image.tsx` (`{ height: 50, width: 50 }`), largeurs de glissement `140` en dur dans l'écran |
| 9 | `performance` | `onPressFile`, `selectFile`, `renderItem`, `itemSwipeActionProps` recréés à chaque rendu ; `fetchList` dépend de tout `props` (recréé à chaque rendu du `connect`) |
| 10 | `dette` | `initialLoadingState` lit `directories[parentId]` au lieu de `directories.data[parentId]` : toujours `PRISTINE`, donc chargement complet à chaque écran (même déjà en cache) |
| 11 | `dette` | Échecs silencieux (corrigé le 2026-12-07 : l'indicateur d'envoi ne reste pas bloqué, `uploadWorkspaceFileAction` ne relance pas). L'envoi n'affiche un toast que si l'espace est plein ; copier, déplacer, corbeille, supprimer, restaurer, renommer, créer un dossier relancent l'erreur, que l'écran ne rattrape pas : rejet non géré, aucun toast, sélection gardée |
| 12 | `dette` | `fetchList` : `catch { throw new Error() }` perd l'erreur ; `fetchList()` non attendus après envoi et déplacement |
| 13 | `dette` | `selectFile` : la désélection filtre `selectedFiles` de la closure (les autres branches utilisent le setter fonctionnel) |
| 14 | `dette` | `previewFile` (`downloadThenOpenWorkspaceFileAction`) branché par le `connect` de `file-list` mais jamais appelé ; type `NavigationInjectedProps` inexistant (TS2304) dans `file-list/types.ts` |
| 15 | `dette` | Notification `SHARE` : dossier absent si `indexOf('folder/')` vaut `0` (`> 0`), alors que `SHARE-FOLDER` teste `-1` ; `title` peut être `undefined` |
| 16 | `dette` | Après la suppression de `file-preview` (décision 3) : `renderImage` (`components/image.tsx`), `downloadThenShareWorkspaceFileAction`, `actionTypes.share` / `preview` deviennent morts |
| 17 | `erreurs` | `tsc` : TS2352 (`fileTransfer.ts`), TS2554 (`folder.ts` : `folders.list` appelé avec la session), TS2344 (`service/index.ts`, `SyncedFileWithId` : deux jeux de classes, [later.md](later.md)), TS1205 (`file-list/index.ts`), TS2554 (`useRef()` sans argument) ; ESLint : 7 `import/order`, 2 `getState` inutilisés (`folder.ts`), `react-hooks/exhaustive-deps` (`init`), import interdit de `@d11/react-native-fast-image` (`components/image.tsx` : composants de `~/modules/media/components`) |
| 18 | `dette` | Libellés des menus de l'en-tête (lecteurs d'écran) : clés empruntées (`richeditor-addfiles`, `common-edit`), à remplacer par des clés du module (Phrase) |
| 19 | `droits` | sans objet a priori (pas de `rights.ts`) ; « Télécharger » masqué sur iOS : à confirmer comme règle produit |

### Noté, non traité

- TS2344 de `service/index.ts` (`SyncedFileWithId`) : deux jeux de classes de fichiers du framework, déjà dans [later.md](later.md).
- Modale `workspace/name-prompt` : pas de `KeyboardAvoidingView` (la `ModalBox` n'en avait pas) ; à vérifier sur un petit écran, clavier ouvert.
- `getEmptyScreen`, `getFileIcon` et les menus sont des règles du modèle ; leurs entrées (`MenuAction`, icônes) restent construites par l'écran.
- Valeurs en dur sans équivalent exact dans `constants.ts` (sujet `styles`, 2026-12-07) : rayons 5 (lignes et champs du sélecteur, champ de la modale), hauteur de ligne 30, indicateur d'envoi 75 × 75, `maxHeight` 400 (liste de la modale) et `UI_SIZES.screen.height - 250` (sélecteur), tailles d'icônes 46, 50 et 200, largeur des glissements 140. Fond des modales `rgba(0, 0, 0, UI_VALUES.opacity.modal)` (comme `media/download`) : couleur hors du thème.
- `src/app/override/modules.ts` (overridé) liste encore le module par `require` : ancien système, nettoyé avec la liste des modules par marque ([later.md](later.md)).
- Réutiliser l'importateur de fichiers multiples du texte riche (`rich-text/file-import`) pour les envois (« + ») : demande du développeur, dans [later.md](later.md) (l'importateur est une modale globale ancienne, à basculer d'abord).
- Les `MenuAction` des anciens menus (`~/framework/components/menus/actions` : `cameraActionFm`…) n'ont pas d'équivalent pour les menus de l'en-tête : `toHeaderMenuAction` est local à l'écran. Candidat au framework quand un deuxième module en aura besoin.
- Deux jeux de classes de fichiers (`LocalFile`, `SyncedFile`…) : déjà dans [later.md](later.md).

## 6. Décisions

Prises le 2026-12-07 avec le développeur.

1. **Route d'accueil : `workspace`** (sans suffixe). Le nom de télémétrie ne change pas. Exception à la règle `<module>/<dossier de l'écran>` (CONVENTIONS « Nommage et rédaction »), choisie par le développeur.
2. **Nombre de fichiers sélectionnés** : bouton retour natif partout (plus de `HeaderBackButton`).
   - iOS : pendant la sélection, le nombre est le titre du bouton retour (`headerBackTitle`), rendu visible par `headerBackButtonDisplayMode: 'default'` (le framework le met à `'minimal'`).
   - Android : ces deux options n'existent que sur iOS. Pendant la sélection, `headerBackVisible: true` et `headerLeftActions(headerCustom(<nombre>))` : le nombre après le retour natif.
   - À vérifier dans l'app sur les deux plateformes.
3. **`file-preview` supprimé** (geste 21) : inatteignable, en erreur `tsc`, orphelin sans le navigateur. Ce qui ne servait qu'à lui reste, au backlog (§5, 16).
4. **Pas de flows Maestro avant la bascule** : recette manuelle de §3 (le module n'est pas jouable sur la branche avant sa bascule).
5. **Compteur du suivi corrigé** (question tranchée le 2026-12-07) : `legacySetOptionsContent` ne compte plus un `headerLeft` / `headerRight` qui vaut `undefined` (remise à zéro d'un côté). Seul `workspace` change de statut ; le carrousel de `media` reste compté (son `headerLeft` est un élément).

### Assainissement (2026-12-07)

Tous les sujets enchaînés (`/sanitize-module`, plan d'ensemble), un sujet par PR. Décisions du développeur :

6. **`ui` maintenant, en `transparentModal`** : la `ModalBox` à 5 modes devient 3 écrans de modale ouverts par `navigateAsync` (destination pour copier / déplacer, nom pour créer / renommer, téléchargement), dessinés comme la boîte centrée d'aujourd'hui.
7. **Cache des dossiers** : le test mort (`directories[parentId]` au lieu de `directories.data[parentId]`) est retiré ; chaque dossier se charge comme aujourd'hui.
8. **Corrections visibles retenues (`dette`)** : toast d'erreur (`toast-error-text`) quand une action échoue ; sélection vidée même en cas d'échec ; notification `SHARE` : `indexOf('folder/') !== -1` comme `SHARE-FOLDER` ; désélection par le setter fonctionnel.
9. **`api-publique`** : points d'entrée (`actions.ts` pour l'envoi, session en paramètre ; `util.ts` pour `computeVideoThumbnail` ; `model` pour les paramètres d'envoi) et les 11 importeurs rebranchés.

Annoncés sur la recommandation, sans effet visible : `try-action` absorbé par `connect` ; `temporal` reporté (`displayPastDate` du framework ne prend qu'un `Moment`, [later.md](later.md)) ; `droits` sans objet ; « Télécharger » reste masqué sur iOS ; noms `IFile`, `IFolder`, `Filter` gardés ; un importeur d'un élément déplacé est rebranché dans la PR qui le déplace ; composants rangés en dossiers avec le sujet `styles`.

10. **Retours de la revue (`/code-review`, 2026-12-07)**, tous corrigés sauf les valeurs en dur des styles des modales (choix du développeur, elles restent en §5) :
    - recherche du sélecteur de dossiers par `includes` (le texte tapé n'est plus une expression régulière : `(` faisait planter la modale) ;
    - un fichier sorti du dossier (supprimé ailleurs, puis liste rechargée) sort de la sélection ; « Renommer » ne s'ouvre qu'avec un fichier sélectionné ;
    - destination par défaut de copier / déplacer = le dossier surligné (le dossier courant dans « Mes documents », sa racine ailleurs ; avant, le dossier courant, même `shared` ou `protected`) : **changement visible** ;
    - le dossier d'arrivée d'une copie ou d'un déplacement est rechargé avec le filtre `owner` (avant : celui du dossier de départ) ;
    - lignes du sélecteur indexées par `id` (deux dossiers de même nom se confondaient) ;
    - envoi de plusieurs fichiers : un seul toast d'erreur à la fin (espace plein ou autre), au lieu d'un par fichier.
11. **Modale de choix du dossier : `workspace/folder-picker`** (2026-12-07, choix du développeur parmi plusieurs noms ; d'abord `workspace/destination`) : le nom dit ce que fait l'écran, pas l'action qui l'ouvre, et reprend le vocabulaire du dépôt (`pickers`). Dossier `screens/folder-picker/`, composant `WorkspaceFolderPickerModal`, params `WorkspaceFolderPickerParams`, `testID` `workspace-folder-picker`.
12. **Modale du nom : `workspace/name-prompt`** (2026-12-07, choix du développeur parmi plusieurs noms ; d'abord `workspace/name`) : elle demande un nom (comme `Alert.prompt`), pour créer un dossier comme pour renommer, et se lit à côté de `workspace/folder-picker`. Dossier `screens/name-prompt/`, composant `WorkspaceNamePromptModal`, params `WorkspaceNamePromptParams`, `testID` `workspace-name-prompt`.

### Questions ouvertes

Aucune.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | 697 au total, 15 dans le module | 687, 5 dans le module ; aucune erreur nouvelle par fichier (partis : TS1205 ×8, TS2304 de `file-preview`, TS2322 du `HeaderBackButton`) |
| ESLint sur le dossier | 11 erreurs | 6, toutes déjà là (`import/order` ×2 dans des fichiers non touchés, `getState` ×2, `exhaustive-deps`, import de `fast-image`) |
| `yarn lint-all` | 1 909 problèmes (1 834 erreurs) | 1 904 (1 829 erreurs) |
| Jest | 569 tests (suite `media/source.test.ts` en échec, déjà) | 569, même échec |
| Compteurs de [SUIVI.md](SUIVI.md) | 2 écrans anciens, 5 fichiers de navigation ancienne, 2 `connect(` | 0 écran ancien, 1 écran nouveau, 0 fichier de navigation ancienne (après la décision 5), 1 `connect(`, statut `basculé, sans test` ; `--check` passe ; `testID` seulement ajoutés |
| Flows Maestro ou recette manuelle | aucun flow | |
| Parcours joué dans l'app (iOS, Android) | non jouable (module non chargé sur la branche) | **pas testé dans l'app** |

Ce qui ne peut pas encore être joué dans l'app : l'ouverture par notification (lecture des `intents.notification`, avec `timeline`).

## 8. Mesure

Une session (2026-12-07). Questions posées : 5 (route d'accueil, nombre sélectionné, puis sa version Android, `file-preview`, flows Maestro) et l'accord. À apprendre :
- un nombre ou un texte à côté du retour natif n'est couvert par aucun geste : la réponse du développeur (titre du retour sur iOS, item après le retour sur Android) peut devenir un geste si un autre module en a besoin (`mails` a une sélection) ;
- les `MenuAction` des anciens menus dans l'en-tête : `toHeaderMenuAction`, à remonter au framework au deuxième usage ;
- le compteur `legacySetOptionsContent` prenait une remise à zéro (`headerLeft: undefined`) pour du contenu ancien : corrigé (décision 5).

## 9. Assainissement

Plan d'ensemble du 2026-12-07, ordre des PR :

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
| `connect` | fait | Écran : `useSelector` (fichiers du dossier, arbre des dossiers ; tableau vide constant hors du composant) et `useDispatch` ; thunks appelés directement (mêmes erreurs relancées qu'avec `tryActionLegacy`) ; `withSession` pose l'écran fonction ; prop `previewFile` (jamais appelée) partie avec TS2304 ; `types.ts` réduit aux params | Fiche §3 : 1, 3, 4, 6, 7, 8 (rien ne doit changer) | non commité |
| `try-action` | absorbé par `connect` | 12 `tryActionLegacy` partis avec `mapDispatchToProps` | — | non commité |
| `classes` | fait | `WorkspaceFileListItem` : classe `PureComponent` en fonction sous `React.memo` (même comparaison superficielle des props), nommée comme dans `myapps` (`WorkspaceFileListItemComponent`) | Fiche §3 : 1, 4 (lignes, sélection, appui long refusé sur les dossiers de la racine) | non commité |
| `structure` (service) + `transport` | fait | `service/types.ts` : `namespace API` (formats du serveur) ; `service/adapter.ts` seul (fusion de `adapters.ts` et `folderAdaptater.ts`) : fichiers, arbre des dossiers, corps et requêtes construits là ; `getModuleTransport('workspace').accountFetch` signé avec la session reçue ; `folders.list(session)` (TS2554 en moins) ; noms des méthodes publiques inchangés. Tests : `service/adapter.test.ts` (14), corps et URL identiques à l'ancien code. `jest.config.js` : `query-string` et ses dépendances (ES modules) transformés pour les tests, choix sans effet sur l'app annoncé au rapport | Fiche §3 : 1 à 8 (chaque appel au serveur : liste, copie, déplacement, corbeille, restauration, suppression, renommage, création de dossier, envoi de fichiers ; rien ne doit changer) | non commité |
| `structure` (modèle + actions) | fait | `model/index.ts` (`Filter`, `IFile`, `IFolder`, `IDirectory`, `IWorkspaceUploadParams`, sortis de `reducer.ts` et `service/types.ts` ; importeurs de types rebranchés : `rich-text` form et file-import, `mails` modal-import) ; `model/business.ts` + tests (17) : dossiers de la racine (traduction passée), ordre des fichiers, filtre d'un dossier, id de dossier d'une URI (notification `SHARE-FOLDER`), entrées des menus de sélection et d'ajout, glissements, écran vide, icône d'un fichier (sortie de `components/image.tsx`) ; `store/` (`state`, `action-creators`, `selectors`) avec les deux seuls types d'actions lus (`DIRECTORIES`, `LIST_FOLDERS`) ; `actions.ts` : session en paramètre, thunks pour ce qui remplit le store, fonctions async avec leurs toasts pour le reste, mêmes erreurs relancées ; façade `@deprecated` par défaut pour `homework` (rebranché avec `api-publique`). Absorbé de `dette` : `downloadThenOpenWorkspaceFileAction`, `downloadThenShareWorkspaceFileAction` et les types d'actions sans lecteur non portés | Fiche §3 : 1 à 8 (menus « + » et « … » selon le dossier et la sélection, glissements, écran vide, icônes ; rien ne doit changer) | non commité |
| `performance` | fait | Écran : `useCallback` pour `init`, `reload`, `openModal`, `selectFile`, `onPressFile`, `onModalAction`, `renderItem`, `itemSwipeActionProps` ; `useMemo` pour l'écran vide, la sélection, les glissements ; `keyExtractor` hors du composant ; `init` dans les dépendances de l'effet de focus (erreur `exhaustive-deps` en moins). `WorkspaceFileListItem` : appuis en `useCallback`. `WorkspaceFolderSelector` : chemin initial calculé une fois (état initial paresseux, `findPath` hors du composant), `onTapFolder`, `matchStackFilter`, `renderRow` en `useCallback`, `keyExtractor` constant. `WorkspaceModal` laissé tel quel (remplacé par `ui`), sauf `onChangeValue={setDestination}` | Fiche §3 : 1, 3, 4, 5 (ouvrir un dossier, sélection, glissements, sélecteur de dossier : déplier, chercher ; rien ne doit changer) | non commité |
| `styles` | fait | Composants en dossiers (`component.tsx`, `styles.ts`, `index.ts`) : `components/file-list-item/` (`WorkspaceFileListItem`), `components/folder-selector/` (`WorkspaceFolderSelector`), `components/file-icon/` (ancien `image.tsx`). Styles en ligne vers `styles.ts` : fond et bordure d'une ligne (`item`, `itemSelected`, `itemDisabled`, objet unique : `ListItem` ne prend pas de tableau), ligne du sélecteur (`row`, `rowSelected`), retrait des sous-dossiers (`childList`), miniature 50 × 50. Équivalents exacts : `borderWidth: 1` → `UI_SIZES.border.thin`, icône 16 → `UI_SIZES.dimensions.*.smallPlus`. Restent en dur (pas d'équivalent exact, fiche §5) : rayons 5, hauteurs 30 / 75, `maxHeight` 400 et écran − 250, tailles d'icônes 46 / 50 / 200, glissements 140. `WorkspaceModal` laissé à `ui` | Fiche §3 : 1, 4, 5 (lignes : fond sélectionné, bordure, miniatures ; sélecteur de dossier : ligne choisie, retrait ; rien ne doit changer) | non commité |
| `dette` | fait | Décision 7 : état de chargement initial toujours `PRISTINE` (le test mort sur `directories[parentId]` retiré, chaque dossier se charge comme avant). Décision 8 : `tryUserAction` dans l'écran (toast `toast-error-text` quand copier, déplacer, corbeille, supprimer, restaurer, renommer, créer un dossier ou télécharger échoue ; liste rechargée seulement après un succès) ; envoi : même toast pour un échec autre que l'espace plein ; sélection vidée aussi après un échec (corbeille, suppression) ; notification `SHARE` par `getFolderIdOfUri` (`!== -1`) ; désélection par le setter fonctionnel. Aussi : `fetchList` sans `catch { throw new Error() }`, rechargements après action attendus (`refreshAfterAction`, échec seulement journalisé) ; `renderImage` mort retiré (avec l'import interdit de `fast-image`) ; `PageView` retiré ; sans effet visible : le sélecteur ne trie plus en place l'arbre du store (`[...children].sort`), et `fetchWorkspaceFilesAction` relit le store après la requête (deux dossiers chargés en même temps, après un déplacement, ne s'écrasent plus). Thunks morts et types d'actions sans lecteur : absorbés par `structure` (modèle) | Fiche §3 : 1 à 8, et : couper le réseau puis copier / déplacer / supprimer / renommer / créer un dossier / télécharger → toast d'erreur, sélection vidée ; notification `SHARE` d'un fichier dans un dossier partagé → ouvre ce dossier ; déplacer un fichier → dossier d'arrivée et dossier courant à jour | non commité |
| `erreurs` | fait | `tsc` du module : 5 → 1. Partis : TS2554 `folders.list` (sujet `structure` service), TS2304 (`connect`), TS2554 `useRef()` (`useRef(loadingState)`), TS2352 (`downloadWorkspaceFiles` ne garde plus les fichiers téléchargés, que personne ne lisait). Reste TS2344 (`service/index.ts`, `SyncedFileWithId`) : vient des deux jeux de classes de fichiers du framework ([later.md](later.md)), se corrige dans le framework. ESLint du dossier : 11 → 0 (`getState` partis avec `actions/folder.ts`, `exhaustive-deps` avec `performance`, `fast-image` avec `renderImage`, `import/order` par `--fix` sur les fichiers touchés) | Rien de visible : `tsc` et ESLint | non commité |
| `api-publique` | fait | Points d'entrée : `actions.ts` « Public API » (`uploadWorkspaceFile`, `uploadWorkspaceFiles`, `discardUploadedFiles` : session en paramètre, sans toast, lèvent en cas d'échec ; l'envoi de l'écran devient `uploadToFolder`) ; `util.ts` (`computeVideoThumbnail`, même signature, session courante ; **remonté dans `media` le 2026-12-07**, `src/modules/media/util.ts`, à la demande du développeur : rien de propre à `workspace`, lu seulement par le framework ; `util.ts` supprimé, vide) ; `model` (paramètres d'envoi, rebranchés avec `structure`). Importeurs rebranchés : `support` (`actions.ts`, mock de son test), `user` (profil, avatar), `homework` (`uploadHomeworkDiaryEntryImages`, façade retirée), `rich-text/file-import` (envoi, abandon), `htmlParser` (`content.tsx`, `rn.ts`), `native-viewer/utils/parser.ts`. Plus aucun import de `workspace/service` hors du module. Rien remonté dans le framework (envoi et miniatures restent propres à l'espace documentaire) | Envoyer une pièce jointe dans « Aide et support », changer d'avatar (profil), ajouter une image à une entrée de cahier de textes, importer puis retirer un fichier dans l'éditeur riche, voir l'aperçu d'une vidéo dans un contenu riche : rien ne doit changer | non commité |
| `ui` | fait | Décision 6 : `WorkspaceModal` (`ModalBox`, 5 modes) supprimée ; 3 modales `transparentModal` (`defineModal`, params typés, résultat par `navigateAsync`) : `workspace/folder-picker` (copier / déplacer, arbre des dossiers lu dans le store ; sans choix, le dossier surligné : décision 10 ; nom choisi par la décision 11), `workspace/name-prompt` (créer un dossier / renommer ; extension gardée par `splitFileName`, règle testée ; nom choisi par la décision 12), `workspace/download` (confirmation). Carte commune `components/modal-card/` (`WorkspaceModalCard`) : mêmes marges, rayon, padding et bouton de fermeture que `ModalBox` ; fermer (bouton ou fond) = annuler, la sélection reste. Écart visible : fond de la modale `UI_VALUES.opacity.modal` (0,4, comme `media/download`) au lieu du 0,7 de `react-native-modal`. Nouveaux `testID` : `workspace-folder-picker`, `workspace-name-prompt`, `workspace-download` et leur `-close` | Sélectionner → « … » → Copier / Déplacer : la modale s'ouvre centrée, choisir un dossier, valider → toast, dossiers à jour ; Déplacer vers le dossier courant : bouton désactivé. Renommer un fichier `a.pdf` : champ `a`, valider `b` → `b.pdf`. « + » → Nouveau dossier : clavier ouvert, bouton désactivé tant que vide. Télécharger (Android) : liste des fichiers, valider → toast. Fermer chaque modale par la croix et par le fond : rien ne se passe, sélection gardée. Retour Android sur une modale : la ferme | non commité |
| `temporal` | reporté | `displayPastDate` (framework) | | |
| `droits` | sans objet | | | |
