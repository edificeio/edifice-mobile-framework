# Bascule : `schoolbook`

> Statut : basculé (pas testé dans l'app) — mis à jour le 2026-12-08
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.

## 1. Ce que fait le module

Le carnet de liaison (« Schoolbook ») : l'enseignant envoie des mots aux familles, le parent en accuse réception et peut y répondre, l'élève les lit. On y entre par « Mes applis » (l'app ENT `Schoolbook`, par `matchEntcoreApp` : le module n'a plus de `displayAs` depuis COCO-5514, `21608e207`) et par les notifications `SCHOOLBOOK`, qui l'ouvraient dans l'onglet de `timeline`. La création d'un mot se fait sur le web.

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) le 2026-12-08.

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 20 | 2 394 | 3 | 0 | 3 | oui |

- **Modules anciens importés** : aucun. Seulement les façades `@deprecated` d'`auth` (`~/framework/modules/auth/model`, `auth/redux/reducer` : geste 14), `timeline` dans `notif-handler.ts` (`timelineModuleConfig.routeName`, supprimé avec le fichier, geste 19).
- **Importeurs** : aucun module. Seul l'ancien registre par marque `src/app/override/modules.ts` (fichier overridé, non touché, comme pour `scrapbook` et `homework`). Aucune façade à laisser.
- **Composants du framework** : `HtmlContentView` (`~/ui`, contenu du mot) ouvre le carrousel des images par l'ancien `navigationRef`, plus monté : gardé, à remplacer plus tard (décision 3).

## 3. Comportements à conserver

Le module n'a aucun `testID`, et il n'est pas chargé sur la branche avant sa bascule : pas de flow Maestro jouable sur l'ancienne génération. Recettes manuelles, à jouer après la bascule.

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | « Mes applis » → Carnet de liaison ouvre la liste des mots, titre `schoolbook-wordlist-appname` ; retour sur la liste = rechargement silencieux | manuelle (enseignant) ; `schoolbook-01-open.yaml` possible (ouverture par « Mes applis ») | non jouable (module non chargé) | |
| 2 | Enseignant / personnel : mots paginés (chargement au défilement), tirer pour rafraîchir ; avec le droit de création, menu « … » → « Créer un mot » ouvre le web (`/schoolbook#/list`) ; liste vide : écran vide avec bouton vers le web (sans droit : autre texte, pas de bouton) | manuelle (enseignant avec et sans droit) | non jouable | |
| 3 | Parent : plusieurs enfants → barre d'enfants avec le nombre de mots non signés ; l'enfant au mot le plus récent est choisi d'abord ; changer d'enfant montre ses mots. Un seul enfant : pas de barre | manuelle (parent à 1 et à 2+ enfants) | non jouable | |
| 4 | Détail d'un mot : catégorie, auteur, contenu riche ; enseignant → bouton vers le suivi (`report`) ; parent → « signer » puis répondre / modifier sa réponse ; élève → ses réponses | manuelle (enseignant, parent, élève) | non jouable | |
| 5 | Confirmations de sortie du détail : parent qui n'a pas signé ; réponse en cours non publiée | manuelle (parent) | non jouable | |
| 6 | Menu « … » du détail (auteur ou droit de suppression) → Supprimer → confirmation → retour à la liste, rechargée | manuelle (enseignant) | non jouable | |
| 7 | Suivi (enseignant) : listes « ont signé » (avec réponses) / « n'ont pas signé » ; avec le droit de relance, « Relancer » → modale (Annuler, Envoyer, fermer, toucher le fond) → envoyer → toast ; annuler n'envoie rien | manuelle (enseignant) | non jouable | |
| 9 | Détail d'un mot envoyé à plusieurs élèves (enseignant) : toucher l'en-tête « Pour N élèves » ouvre la modale des destinataires (liste qui défile, barre de défilement montrée à l'ouverture) | manuelle (enseignant) | non jouable | |
| 8 | Notification `SCHOOLBOOK` (`PUBLISH`, `WORD-SHARED`, `WORD-RESEND`, `ACKNOWLEDGE`, `RESPONSE`, `MODIFYRESPONSE`) → parent : la liste ; autres : le détail du mot | pas jouable : `intents.notification` pas encore lus | — | — |

`testID` ajoutés : `schoolbook-wordlist-options`, `schoolbook-wordlist-create`, `schoolbook-worddetails-options`, `schoolbook-worddetails-delete` (items d'en-tête, obligatoires) ; `schoolbook-wordrecipients(-close)`, `schoolbook-wordreminder(-close, -cancel, -send)` (modales). Aucun `testID` n'existait avant.

## 4. Dans la bascule

Fait le 2026-12-08, avec les points 3, 5, 7, 8, 9, 14, 15, 18 et 19 du backlog (décision 5).

**Config** (`index.ts`, gestes 1 à 3, 17) : `export default new EntModule({ name: 'schoolbook', scope: ['schoolbook'], matchEntcoreApp: 'Schoolbook', entTrackingName: 'SchoolBook', intents, screens, modals, entries: { myApps: { route: 'schoolbook' } } })`. `module-config.ts` supprimé ; `storageName` disparaît (aucun storage dans le module). Pas de `hasRight` (aucun dans l'ancienne config). Pas de `redux` : le state était vide (backlog 3). Ligne dans `src/app/config/modules.ts`.

**Routes** (gestes 4, 5) : `navigation/` supprimé en entier, routes écrites en clair.

| Ancienne | Nouvelle | Écran | Télémétrie |
| --- | --- | --- | --- |
| `schoolbook` | `schoolbook` (décision 1) | `screens/word-list/` | inchangée |
| `schoolbook/details` | `schoolbook/word-details` | `screens/word-details/` | `details` → `word-details` |
| `schoolbook/report` | `schoolbook/word-report` | `screens/word-report/` | `report` → `word-report` |
| — (`ModalBox` de `SchoolbookWordDetailsCard`) | modale `schoolbook/word-recipients`, params `{ students }` | `screens/word-recipients/` | nouvelle |
| — (`ModalBox` du suivi) | modale `schoolbook/word-reminder` (`navigateAsync`, rend `true`) | `screens/word-reminder/` | nouvelle |

L'ancien tracker classait ces routes sous `timeline` (`src/framework/util/tracker/index.ts`, l. 270) : non touché ([later.md](later.md), tracker).

**Écrans** (gestes 6, 8, 10, 14, 18, et backlog 8, 9, 14, 15, 18, 19) :

- Les trois : un dossier chacun (`screen.tsx`, `index.ts` qui réexporte) ; `defineScreen({ options: () => ({ title: I18n.get(…) }), screen })` ; `computeNavBar` / `navBarOptions` partent ; `withSession<StaticScreenProps<Params>>(connect((state, { session }) => …)(…Container))` + `displayName` ; `getSession()` de l'ancienne façade part ; `props.navigation` → `useNavigation()` ; `addListener('focus')` → `useFocusEffect` dont le callback lit la dernière fonction par une ref (sinon il se relancerait à chaque rendu tant que l'écran a le focus) ; `useCallback` sur les callbacks et les `render*` (liste, suivi, `reload` du détail) ; `PageView` retiré (la liste et le suivi rendent directement leur contenu). Params en `type`.
- **Types circulaires** : rendre directement `renderX()` (sans `PageView`) faisait inférer le type de retour de l'écran depuis les dépendances des `useCallback`, jusqu'à `navigation.navigate(…)`, typé par les routes, elles-mêmes typées par l'écran : cycle (TS2303), qui cassait le typage de toutes les routes. Corrigé par un type de retour explicite (`React.JSX.Element`, `| undefined` pour le suivi) et des callbacks de navigation sans `return` (commentés dans le code).
- Liste : menu « … » par `useLayoutEffect` + `setOptions(headerRightActions(...(droit && chargé ? [headerMenu({ … })] : [])))`, entrée `menuAction` aux icônes de `linkAction` (`ic_open_in_browser` / `arrow.up.right`). `getChildIdWithNewestWord` sorti du composant (fonction pure).
- Détail : menu « … » → « Supprimer » (icônes de `deleteAction`), libellé du menu `common-edit` avec un `ToDo` (comme `blog` et `homework`). **Une seule** confirmation de sortie (`useConfirmRemove`), dans l'écran : parent qui n'a pas signé (seulement une fois le mot affiché, comme quand elle était dans la carte), sinon réponse en cours. Param `notification` retiré, avec sa branche et le type `ISchoolbookNotification` (décision 2). Ouverture des destinataires : prop `onOpenRecipients` de la carte, l'écran navigue.
- Suivi : « Relancer » ouvre `schoolbook/word-reminder` par `navigateAsync`, puis envoie si `true` ; `setOptions({ title })` après chargement gardé (bug 10, non traité).
- Modales `word-recipients` et `word-reminder` : `defineModal`, `transparentModal`, `animation: 'fade'`, dans `SchoolbookModalCard` (`components/modal-card/`, copie de `WorkspaceModalCard` avec `flexShrink`, décision 6). Styles dans leurs `styles.ts` (repris de l'ancien code ; les nombres magiques du conteneur de la liste partent avec la `ModalBox`).

**Composants** (backlog 8, 19) : `components/word-details-card/` et `components/word-summary-card/` (`component.tsx` + `index.ts`), noms inchangés. `SchoolbookWordDetailsCard` perd sa `ModalBox` et son `usePreventBack` ; elle reçoit `onOpenRecipients`.

**Modèle** (backlog 3, 5) : `reducer.ts` et `rights.ts` supprimés. `model/index.ts` (types, noms inchangés), `model/business.ts` (règles de l'ancien reducer, et les droits : `canCreateWord(authorizedActions)`, `canResendWord(word, session)`, `canDeleteWord(word, session)`, qui donnent aussi le droit à l'auteur, comme avant), `model/business.test.ts` (10 tests). Le service importe ses types du modèle.

**Imports d'`auth`** (geste 14) : `~/modules/auth/model`, `~/modules/auth/store/accounts` (dans `intents.ts`), `~/modules/auth/hoc`.

**Notifications** (geste 19) : `notif-handler.ts` → `intents.ts`, `notificationIntent({ type: 'SCHOOLBOOK', eventType: [les 6], callback })` : sans session `false` ; parent → `navigate('schoolbook')` ; sinon id lu dans l'URI (`getAsResourceUriNotification` + `schoolbookUriCaptureFunction`, `false` s'il n'y est pas) → `navigate('schoolbook/word-details', { schoolbookWordId, studentId: '' })` (décision 2). Partent : `trackInfo`, l'onglet de `timeline`, `handleNotificationNavigationAction`.

**`screens/word-report/index.ts`** : mort et en erreur (TS1205) ; réécrit en entrée du dossier (`export { default } from './screen'`) au lieu d'être supprimé (décision 5).

**Façades** : aucune (pas d'importeur).

**Fichiers touchés hors du module** : `src/app/config/modules.ts` seulement (ne compte pas). Aucun fichier overridé.

## 5. Hors de la bascule

### Backlog

| # | Point | Sujet |
| --- | --- | --- |
| 1 | `connect(` dans les 3 écrans, pour une constante (`initialLoadingState`) et la session ; paramètre `state` inutilisé (3 erreurs ESLint) | `connect` |
| 2 | Chargement fait à la main dans les 3 écrans (`AsyncPagedLoadingState`, `loadingRef`, `reload` / `refresh` / `refreshSilent` recopiés) : `ContentLoader` (`~/framework/hooks/loader`) ou un hook commun | `dette` |
| 3 | `reducer.ts` : state vide, enregistré pour rien ; il contient en fait les types du modèle et des règles pures (`getStudentsByAcknowledgementForTeacher`…) → `model/index.ts` + `model/business.ts` testé ; plus de `redux` | `structure` — **fait dans la bascule** (décision 5) |
| 4 | Service : types de l'API hors d'un `namespace API`, adapters dans `index.ts`, `sessionFetch` sur des chemins `/schoolbook/…` (→ `getModuleTransport('schoolbook')`), paramètre `session` reçu et jamais lu ; `schoolbookUriCaptureFunction` à déplacer avec le modèle | `structure` |
| 5 | `rights.ts` → règles pures de `model/business.ts` | `structure` — **fait dans la bascule** (décision 5) |
| 6 | Styles en ligne et objets `styles` dans les fichiers (`FIXME` de la liste et de `SchoolbookWordDetailsCard`), `marginTop` calculé en ligne dans le suivi ; nombres magiques de `modalBoxContainer` (`tabbarHeight`, `48` / `8`) | `styles` |
| 7 | `ModalBox` (relance du suivi, modale de `SchoolbookWordDetailsCard`) → `transparentModal` | `ui` — **fait dans la bascule** (décision 5) |
| 8 | `SchoolbookWordDetailsCard` (composant d'interface) appelle `useConfirmRemove` (navigation) : la confirmation remonte à l'écran | `structure` — **fait dans la bascule** (décision 5) |
| 9 | Deux `useConfirmRemove` sur l'écran de détail (mot non signé, réponse non publiée) : s'ils sont vrais ensemble, deux alertes à la suite ? Déjà le cas avant (`usePreventBack` appelle `useConfirmRemove`) : à vérifier dans l'app, puis une seule confirmation | `dette` — **fait dans la bascule** (décision 5) |
| 10 | Suivi : le titre posé après chargement lit `schoolbookWord?.word?.title` de la fermeture, encore vide au premier chargement : le titre reste `schoolbook-wordreport-appname` (bug). Titre lu dans l'état : `useLayoutEffect` (CONVENTIONS « UI ») | `dette` |
| 11 | Liste (non-parent) : la mise à jour de `schoolbookWords` dans `fetchPage` lit l'état de la fermeture au lieu de `prevState` (pages qui se chevauchent si deux chargements se suivent) | `dette` |
| 12 | `setTimeout` (1 s pour défiler en bas après une réponse, 50 ms dans la carte) | `dette` |
| 13 | Message d'erreur `missing schoolbookWordId or studentId : ${{ … }}` : affiche `[object Object]` | `dette` |
| 14 | `addListener('focus')` à la main, réabonné à chaque changement d'état (dépendance `loadingState`) : `useFocusEffect` | `performance` — **fait dans la bascule** (décision 5) |
| 15 | `PageView` (`@deprecated`) dans la liste et le suivi : `View` ou fragment ([framework.md](../framework.md)) | `dette` — **fait dans la bascule** (décision 5) |
| 16 | `moment` (modèle, service, cartes) | `temporal` |
| 17 | Erreurs `tsc` (33 avant la bascule, dont 15 dans `SchoolbookWordDetailsCard`) et ESLint (12) | `erreurs` |
| 18 | `useCallback` / `useMemo` manquants (liste, suivi) ; `renderError` mémoïsé avec `reload` non mémoïsé (détail) | `performance` — **fait dans la bascule** (décision 5) |
| 19 | Dossiers des écrans : `SchoolbookWordListScreen.tsx`, `SchoolbookWordDetailsScreen.tsx` en fichiers ; composants sans dossier (`SchoolbookWordDetailsCard.tsx`, `SchoolbookWordSummaryCard.tsx`) | `structure` — **fait dans la bascule** (décision 5) |
| 20 | Détail : une notification sur un autre mot, reçue quand le détail est déjà affiché, ne recharge pas. `navigate` (React Navigation 7) remplace seulement les params de la route affichée, et le `useFocusEffect` (deps `[]`) ne recharge pas quand ils changent : l'écran garde l'ancien mot et ses actions portent sur l'ancien `schoolbookWordId`. Le bug existait déjà avec `addListener('focus')`, mais il arrive plus souvent depuis que la liste et les notifications partagent une seule route. Correction : recharger quand `route.params.schoolbookWordId` change, ou `push` dans l'intent. Relevé par `/code-review` (2026-12-08) | `dette` (bug) |
| 21 | Les 3 écrans : `fetchOnFocusRef.current = fetchOnFocus` écrit une ref pendant le rendu (règles de React, React Compiler). Aucun module migré n'utilise ce pattern. Assigner la ref dans un `useLayoutEffect`, ou passer à un hook de chargement commun (point 2). Relevé par `/code-review` (2026-12-08) | `performance` |
| 22 | Détail et suivi : fermer une modale (`transparentModal`) fait perdre puis regagner le focus à l'écran du dessous, donc relance `refreshSilent()` : une requête de plus à chaque fermeture (en parallèle de `resend` sur le suivi), ce que `ModalBox` ne faisait pas. À garder ou à éviter. Relevé par `/code-review` (2026-12-08) | `dette` |
| 23 | `SchoolbookModalCard` : fond en dur `rgba(0, 0, 0, ${UI_VALUES.opacity.modal})` au lieu de `theme.ui.overlay` (règle `DESIGN-SYSTEM`). Défaut copié de `WorkspaceModalCard` : à corriger en remontant la carte dans le framework ([later.md](later.md)). Relevé par `/code-review` (2026-12-08) | `styles` |

### Noté, non traité

- `HtmlContentView` et l'ancien `navigationRef` : remplacement par `RichEditorViewer` noté dans [later.md](later.md) (décision 3).
- Notification d'un parent : elle ouvre la liste et pas le mot, faute de savoir quel enfant il concerne (comportement d'origine, gardé).
- Le menu « Créer un mot » ouvre le web : pas de création dans l'app (comportement d'origine).

## 6. Décisions

Propres à ce module, avec la raison en une ligne et la date. Une décision qui vaut pour tous les modules va dans [CONVENTIONS.md](../CONVENTIONS.md).

1. **Route d'accueil sans suffixe** (2026-12-08, développeur) : `schoolbook`, inchangée, comme `homework`, `scrapbook`, `workspace` ; télémétrie inchangée pour l'accueil.
2. **Notification vers le détail : l'id est lu dans l'intent** (2026-12-08, développeur). L'ancien gestionnaire passait seulement `{ notification }`, alors que l'écran déclare `schoolbookWordId` et `studentId` obligatoires. L'intent lit l'id dans l'URI (`getAsResourceUriNotification` + `schoolbookUriCaptureFunction`, `false` s'il n'y est pas) et navigue avec `{ schoolbookWordId, studentId: '' }`, comme `blog`, `homework`, `scrapbook` ; le param `notification` et sa branche partent de l'écran, avec le type `ISchoolbookNotification`. Raison : params simples et sérialisables ; `studentId` vide est déjà ce que la liste passe hors parent. Écarté : params en union.
3. **`HtmlContentView` : remplacé plus tard par le lecteur de contenu riche** (2026-12-08, développeur). Il ouvre les images par l'ancien `navigationRef` (`openMultimediaCarousel`), plus monté : toucher une image dans un mot ne fait rien. La bascule le garde tel quel ; son remplacement par `RichEditorViewer` (`~/framework/components/inputs/rich-text`) est noté dans [later.md](later.md). Écarté : corriger le framework avant.
4. **Pas de flow Maestro** (2026-12-08, développeur) : le module n'a pas de `testID` et n'est pas chargé avant sa bascule ; les recettes manuelles de §3 servent de test.
5. **Backlog 3, 5, 7, 8, 9, 14, 15, 18 et 19 traités dans la bascule** (2026-12-08, développeur, comme pour `scrapbook`) : `model/` (types et règles testées) et plus de `redux` ; `rights.ts` dans `model/business.ts` ; les deux `ModalBox` en modales `transparentModal` ; la confirmation de sortie remonte à l'écran de détail, en une seule ; `useFocusEffect` ; `PageView` retiré ; `useCallback` / `useMemo` ; écrans et composants en dossiers. Conséquence : `screens/word-report/index.ts` est réécrit (il devient l'entrée du dossier) au lieu d'être supprimé (geste 21).
6. **Carte des modales copiée de `workspace`** (2026-12-08, agent) : `SchoolbookModalCard` (`components/modal-card/`) reprend `WorkspaceModalCard`, avec `flexShrink` pour la liste des destinataires. Un module n'importe pas les composants d'un autre ; la mise en commun dans le framework est notée dans [later.md](later.md).

### Questions ouvertes

Aucune.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` dans le dossier du module (comparé fichier par fichier) | 33 erreurs (dépôt : 655) | 29 (dépôt : 651) ; aucune erreur nouvelle par fichier (fichiers déplacés comparés à leur ancien chemin) ; partent : TS1205 de `word-report/index.ts`, deux TS2554 (`useRef()` des `ModalBox` de la carte), un TS2339 (`renderBadge` typé) |
| ESLint sur le dossier | 12 erreurs | 0 |
| `yarn lint-all` | 1 872 problèmes | 1 860 |
| Jest | 601 / 601 (suite `media/source.test.ts` déjà en échec) | 611 / 611 (+10 de `model/business.test.ts`), même suite en échec |
| Compteurs de [SUIVI.md](SUIVI.md) | 3 écrans anciens, 5 fichiers de navigation ancienne, 3 `connect(` | `basculé, sans test` : 0 écran ancien, 5 nouveaux, 0 navigation ancienne, 3 `connect(`, aucun module ancien ; `--check` passe |
| `testID`, clés de stockage, clés i18n | aucun `testID`, aucun storage | `testID` ajoutés seulement (§3) ; clés i18n inchangées (déplacées dans les modales ; `common-edit` ajoutée pour le menu, comme `blog`) |
| Bundle de dev iOS (`npx react-native bundle --dev true`) | — | construit |
| `/code-review` (high) | — | aucun bug bloquant ; 4 points notés au backlog (§5, 20 à 23), dont un bug qui existait déjà (20) |
| Flows Maestro ou recette manuelle | recettes §3 | à jouer |
| Parcours joué dans l'app (iOS, Android) | — | **pas testé dans l'app** |

Ce qui ne peut pas encore être joué dans l'app, et le module qu'il attend : les notifications (lecture des `intents.notification`, avec `timeline`).

## 8. Mesure

Une session (2026-12-08) : relevé et fiche, 4 questions (route d'accueil, notification, `HtmlContentView`, Maestro), puis élargissement à la demande du développeur (9 points du backlog), bascule et vérification.

À retenir pour les skills :
- **Un écran qui rend directement le résultat d'un `useCallback`** (`return renderList()`, sans JSX autour) fait inférer son type de retour depuis les dépendances, jusqu'à `navigation.navigate` : types circulaires (TS2303 sur l'`index.ts` de l'écran), et **toutes les routes perdent leur typage** (`useNavigation()` n'a plus que `navigateAsync`). Remède : type de retour explicite, et callbacks de navigation sans `return`. Signal : une avalanche d'erreurs TS2339 / TS2554 dans d'autres modules. Candidat pour [framework.md](../framework.md) (« Signaux connus »).
- `addListener('focus')` → `useFocusEffect` : le callback de `useFocusEffect` doit être stable (il est relancé à chaque changement tant que l'écran a le focus) ; lire la dernière fonction par une ref.
- Deux `ModalBox` → `transparentModal` : la carte de `workspace` se recopie telle quelle ; elle mérite d'aller dans le framework ([later.md](later.md)).

## 9. Assainissement

Tenu par `/sanitize-module`, un sujet par PR (un sujet absorbé va dans la PR de celui qui l'absorbe). Sujets tirés de §5.

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
