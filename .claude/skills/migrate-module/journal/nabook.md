# Bascule : `nabook`

> Statut : basculé (joué en partie dans l'app) — mis à jour le 2026-12-12
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.

## 1. Ce que fait le module

Connecteur vers Nabook, plateforme de lecture. Un seul écran, ouvert depuis « Mes applis » (app ENT `nabook`). Il rafraîchit le `oneSessionId` du compte, demande un jeton à Nabook (`POST <nabookMobile>/main/edifice/token/session`), puis affiche l'une de quatre vues : erreur, bienvenue et présentation en trois pages (premier accès d'un non-enseignant), ou accueil avec le code élève à copier et un bouton qui ouvre l'app Nabook (lien onelink).

Autre entrée : un lien de la plateforme qui finit par `nabook` ouvrait le module au lieu du navigateur (ENABLING-382), par un cas particulier d'`openUrlAsync` (`src/framework/util/linking`), cassé sur la branche (ancien `navigationRef`, plus monté). **Ce cas a été retiré de `linking` le 2026-12-12** : les liens Nabook s'ouvrent dans le navigateur jusqu'à la bascule, qui le rebranche par un `intents.url` (geste 22, §6 décision 7).

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) au 2026-12-08.

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 16 | 798 | 1 | 0 | 0 | oui (gabarit vide, §6 décision 2) |

- **Modules anciens importés** : aucun. Seulement les façades `@deprecated` d'`auth` (`assertSession`, `getPlatform`, `refreshSessionIdForAccountAction`) : geste 14.
- **Importeurs** :
  - `src/framework/util/linking/index.ts` n'importe plus `nabookRouteNames` depuis le 2026-12-12 : seuls `notif-handler.ts` et `screens/home/screen.tsx`, dans le module, importent `navigation/index.ts`. Plus de façade nécessaire (geste 15 sans objet).
  - `src/app/override/modules.ts` (ancien registre, fichier overridé) : non touché, comme pour les modules déjà basculés (`schoolbook`, `scrapbook`, `workspace` y sont encore).
  - `nabook` dans `src/app/ent-app-names.ts`, le thème (`nabook-color`) et les icônes (`moduleIcons/nabook.svg`) : ne dépendent pas du code du module.

## 3. Comportements à conserver

Pas de `testID` dans le module, pas de stockage (`storageName: 'nabook'` déclaré, jamais utilisé). Il faut un compte d'une plateforme où l'app Nabook est ouverte.

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | « Mes applis » → Nabook : en-tête « Nabook », indicateur de chargement sur fond sombre | recette : ouvrir l'app depuis « Mes applis » ; flow proposé `nabook-01-ouverture.yaml` | — | en partie : en-tête « Nabook » vu (iOS), écran ouvert depuis « Mes applis » par le lien ; tuile non visible (aucun compte de test n'a l'app) |
| 2 | Premier accès d'un non-enseignant (`created` et `type !== 'teacher'`) : bienvenue → « Découvrir » → 3 pages → « Suivant » sur la dernière → accueil | recette : compte parent jamais connecté à Nabook (difficile à rejouer : `created` vient du serveur) | — | pas joué (compte Nabook requis) |
| 3 | Accès suivant, ou enseignant : accueil direct, code élève chargé (`GET /main/edifice/code`) | recette : compte déjà connu de Nabook | — | pas joué (compte Nabook requis) |
| 4 | Toucher le code ou l'icône copie le code, toast « Code élève copié dans le presse-papier » | recette | — | pas joué (compte Nabook requis) |
| 5 | « Ouvrir l'application Nabook » ouvre le lien onelink (store ou app) | recette | — | pas joué (compte Nabook requis) |
| 7 | Un lien `<plateforme>/nabook` (contenu riche, bouton…) ouvre le module sans confirmation d'ouverture. **Changé le 2026-12-12** (§6 décision 7) : il s'ouvre dans l'onglet « Mes applis » (pile `myapps/home → nabook`), modales fermées, et non plus dans l'onglet courant ; un écran avec `useConfirmRemove` (formulaire en cours) demande d'abord sa confirmation de sortie | recette : contenu (billet de `blog`, page de `wiki`…) avec ce lien ; s'ouvre dans le navigateur sur la branche jusqu'à la bascule | — | oui, iOS et Android (banc : `matchEntcoreApp` remplacé le temps du test) : sans confirmation, onglet « Mes applis », pile `myapps/home → nabook`. Module non disponible pour le compte : confirmation, puis navigateur |
| 6 | Erreur (pas de `oneSessionId`, réponse avec `error`, exception) : écran d'erreur avec le message (`msgCode` traduit, sinon « Erreur inconnue »), « Retour » revient à « Mes applis » | recette : couper le réseau avant d'ouvrir | — | oui, iOS et Android : « Erreur de chargement de l'application » (compte sans Nabook), « Retour » revient à l'écran précédent (accueil d'amodule, ou « Mes applis ») |

Télémétrie : la vue s'appelle `nabook` (route d'accueil = nom du module) ; inchangée (§6 décision 1).

## 4. Dans la bascule

- **Supprimés** : `module-config.ts` (geste 1), `navigation/navigator.tsx` (geste 4), `notif-handler.ts` (geste 19, §6 décision 2), `screens/home/types.ts` (types de l'ancienne navigation seulement : `NabookHomeScreenProps` et `NabookHomeScreenNavParams` sont vides, `NabookHomeScreenPrivateProps` étend `NativeStackScreenProps`), `navigation/index.ts` (plus importé hors du module depuis le 2026-12-12 ; vérifier par `grep` qu'il ne l'est plus du tout).
- **`index.ts`** (gestes 1, 2, 3) : `export default new EntModule({ entries: { myApps: { route: 'nabook' } }, entTrackingName: 'Nabook', matchEntcoreApp: 'nabook', name: 'nabook', scope: ['nabook'], screens: { nabook: nabookHomeScreen } })`. Pas de `redux` (l'ancien `reducer: () => null` ne servait à rien), pas de `hasRight` (l'ancien n'en avait pas), `storageName` disparaît (aucun storage).
- **Route** (geste 5) : `nabook` → `nabook` (§6 décision 1). Télémétrie inchangée.
- **Écran** `screens/home/screen.tsx` (gestes 6, 14, 18) :
  - `computeNavBar` → `defineScreen({ options: () => ({ title: I18n.get('nabook-home-title') }), screen: NabookHomeScreen })` ;
  - `withSession<StaticScreenProps<undefined>>` à la définition, `displayName` ; `assertSession()` disparaît ;
  - `getPlatform()` → `session.platform` ; `dispatch(refreshSessionIdForAccountAction(session))` → `refreshOneSessionId(session)` (`~/modules/auth/flows`, ce que fait la façade), `useDispatch` et les types Redux retirés ;
  - `props.navigation.goBack` → `useNavigation().goBack`.
- **`screens/home/index.ts`** : ne fait plus que réexporter l'écran.
- **`intents.ts`** (geste 22, §6 décision 7) : `export const intents: ConfigForIntents = { url: [{ getRoutes: url => (<premier segment non vide de url.pathname> === 'nabook' ? [{ name: 'nabook' }] : undefined) }] }`, passé par `index.ts`. Pas de façade. **Changé le 2026-12-12** (revue, développeur) : l'ancienne règle `url.href.endsWith('nabook')` captait aussi une query ou une ancre finissant par `nabook` (`/blog#/view/1?tag=nabook`) et un segment `mynabook`. Le ticket donne `https://<plateforme>/nabook` : seul le premier segment du chemin compte, la suite est permise (`/nabook`, `/nabook/`, `/nabook/…`), pas un préfixe (`/a/nabook`).
- **Registre** (geste 17) : `import('~/framework/modules/nabook')` dans `src/app/config/modules.ts`.
- Composants (`components/*`), `utils/` : inchangés.

Fichiers touchés hors du module : `src/app/config/modules.ts` seulement (ne compte pas).

Fait le 2026-12-12 comme prévu. Écart : `getPlatform()` devient `session.platform`, en gardant la condition et le `?.` de l'original (`!session.platform`, `session.platform?.url`), toujours définis : porté tel quel.

## 5. Hors de la bascule

### Backlog

| # | Point | Sujet |
| --- | --- | --- |
| 1 | Les quatre vues de l'écran sont dans `components/` sous des noms d'écrans (`ErrorScreen`, `HomeScreen`, `OnboardScreen`, `WelcomeScreen`) sans préfixe : à ranger en `components/<vue>/` avec des noms `Nabook…` (`NabookErrorView`…), `BtnNBK` → `NabookButton` | `structure` |
| 2 | Appels réseau dans l'écran et dans `HomeScreen` (`sessionFetch`, `deviceFetch`, et un `fetch` direct, contraire à `CLAUDE.md`) ; `/nabook/conf` demandé deux fois (écran, puis `HomeScreen`) : un `service/` (avec `getModuleTransport('nabook')` pour `/nabook/conf`) et des types de réponse | `structure` |
| 3 | État de l'écran en `string` libre (`'error' \| 'welcome' \| 'onboard' \| 'home'` non typé), jeton en `any` ; pas de rendu par défaut (l'écran rend `undefined` pour un état inconnu) | `structure` / `erreurs` |
| 4 | **Bug (sécurité)** : `HomeScreen` écrit le jeton d'accès Nabook dans le journal (`console.error(…, token.accessToken)`) quand le code ne se charge pas | `dette` |
| 5 | **Bug probable** : `I18n.get(json.msgCode) \|\| …` : une clé absente rend sans doute la clé elle-même (non vide), affichée telle quelle ; `I18n.get(undefined)` à vérifier | `dette` |
| 6 | Chargements dans des `useEffect` sans annulation (état modifié après démontage) ; dépendances manquantes de `load` | `dette` / `performance` |
| 7 | Code commenté (écran `welcome-teacher`), commentaire en français dans `OnboardScreen` (« Je voulais le stocker… ») ; `if (swiperRef)` toujours vrai | `dette` |
| 8 | Branches tablette (`AppInfo.device.isTablet`) dans `BtnNBK` : l'app est smartphone seulement | `dette` |
| 9 | `PageView` (`@deprecated`) dans les 5 vues | `dette` |
| 10 | `FastImage` de `@d11/react-native-fast-image` direct : ponts de `~/modules/media/components` | `dette` (media) |
| 11 | Icône de `react-native-vector-icons/MaterialIcons` direct, `Text` de react-native (règle `no-restricted-imports` désactivée, sur tout le fichier dans `ErrorScreen`) au lieu des composants de texte du framework | `styles` / `ui` |
| 12 | Styles en ligne et `StyleSheet.create` hors de `styles.ts` (5 fichiers + `utils/textStyle.ts`) ; valeurs en dur (`borderRadius: 8`, `gap: 12`, `height: 3`, `#FFFFFF`) ; palette de marque `NBK_COLORS` en dur, hors du thème (exception à décider : couleurs d'une marque tierce) ; `screens/home/styles.ts` vide (gabarit), orphelin | `styles` |
| 13 | `DATA_ONBOARDING` recréé à chaque rendu ; callbacks recréés | `performance` |
| 14 | `react-native-swiper` utilisé ici et dans `auth` (`sign-in/screens/welcome`) : à garder ou remplacer ensemble | `dette` (noté) |
| 15 | Erreurs `tsc` existantes : 4 TS2769 sur les `FastImage` (`HomeScreen`, `OnboardScreen`, `WelcomeScreen` ×2, partent sans doute avec le point 10) ; TS2339 sur `swiperRef.current?.state.index` (`OnboardScreen`) ; 25 erreurs ESLint (ordre des imports, `no-restricted-imports`, `notif-handler.ts`) | `erreurs` |

### Noté, non traité

- ~~**Cas particulier de `openUrlAsync`**~~ : résolu le 2026-12-12 (§6 décision 7). `linking` ne connaît plus Nabook ; depuis une modale, la modale est fermée avant l'ouverture.
- **Notifications Nabook** : `timeline` connaît le type `nabooklecturenotification` (« Lecture à faire », `timeline-apptype-*`), mais le module n'a jamais géré de notification : son `notif-handler.ts` est le gabarit du scaffolder (`SOME-TYPE`, toujours `managed: 0`). Ajouté à [later.md](later.md), à voir avec la lecture des `intents.notification`.

## 6. Décisions

1. **Route d'accueil `nabook`**, sans suffixe (développeur, 2026-12-09) : télémétrie inchangée, comme `schoolbook`, `scrapbook`, `workspace`.
2. **`notif-handler.ts` supprimé, sans `intents.ts`** (développeur, 2026-12-09) : c'est le gabarit vide du scaffolder (type `SOME-TYPE`, toujours `{ managed: 0 }`) ; le convertir (geste 19) donnerait un intent mort. La gestion des notifications Nabook est notée dans [later.md](later.md).
3. **Pas de flow Maestro** (développeur, 2026-12-09) : la recette §3 sert de test (module sans `testID`, compte avec l'app Nabook requis).
4. *(Remplacée par la décision 7, 2026-12-12.)* **Cas particulier d'`openUrlAsync` gardé dans `openUrl`** (développeur, 2026-12-09) : provisoire, en attendant les deep links. La façade `navigation/index.ts` reste pour `linking` (geste 15).
5. *(Remplacée par la décision 7, 2026-12-12.)* **`intents.url` essayé puis abandonné** (développeur, 2026-12-09). Un `intents.url` des modules, essayé par `openUrl` avec une option `urlIntents` (modules disponibles, navigation) fournie par un hook `useOpenUrl`, a été écrit puis retiré : pour garder une seule API, le hook aurait dû remplacer `openUrl` chez ses 35 appelants, dont du code hors de React et une douzaine de modules anciens. Trop complexe pour un cas provisoire. Le code est revenu à l'état d'origine (rien de commité).
6. *(Remplacée par la décision 7, 2026-12-12 : cette ref n'est pas dans le code et ne sera pas ajoutée.)* **Ref de navigation globale, `@deprecated`** (développeur, 2026-12-09) : « la seule solution simple », à signaler comme mauvaise pratique, temporaire jusqu'aux deep links. Évolution du framework faite à part, avant la bascule :
   - `navigationRef` dans `src/app/navigation-new/navigation-ref.ts` (`createNavigationContainerRef`), `@deprecated`, non réexporté par l'index de la navigation (le fichier n'importe que react-navigation) ;
   - `AppNavigation` s'y branche (à la place de `useNavigationContainerRef`) ;
   - `confirmDispatch` (même fichier, `@deprecated`) : dispatch sur la ref comme `useConfirmDisptach`, celui de l'ouverture d'une notification push (demande du développeur, 2026-12-09 : un simple `navigate` ne déclenche pas les `useConfirmRemove` des écrans montés). La pile de l'onglet courant est d'abord ramenée à son premier écran (`popToTop`), ce qui déclenche les confirmations ; l'action attend la réponse. `useConfirmDisptach` lit le contexte de `ConfirmRemoveProvider` : un composant `ConfirmDispatchBinder` rendu sous lui dans `AppNavigation` le donne à `confirmDispatch` (`bindConfirmDispatch`) ;
   - `openUrlAsync` l'utilise pour le cas `nabook` (`confirmDispatch(CommonActions.navigate(…))`, `ToDo(nabook-migration)`), au lieu de l'ancien `navigationRef` (`~/app/navigation`) et de `handleNotificationNavigationAction` (un simple `dispatch`) ; mocks du test mis à jour.

7. **`intents.url` et gestionnaire d'URL de la session** (développeur, 2026-12-12, chantier intents / redirection, hors de la bascule). `openUrl` garde sa signature et ses appelants : pour une URL de la plateforme, il essaie d'abord un gestionnaire global (`setUrlHandler`, exception assumée, commentée dans `linking`), posé par `useUrlOpening` (layout des onglets, pendant la session), qui lit les `intents.url` des modules (`runUrlIntents`, mode `'redirect'`) et ouvre la cible par `getModuleTarget` + `redirect`. Le cas Nabook, ses imports (`nabookRouteNames`, ancien `navigationRef`, `handleNotificationNavigationAction`) et les mocks du test sont retirés de `linking`. La bascule ajoute l'intent (§4). Conséquence : Nabook s'ouvrira dans « Mes applis », modales fermées, et non plus dans la pile courante (§3, comportement 7).

### Questions ouvertes

Aucune.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` dans le dossier du module (comparé fichier par fichier) | 5 (4 TS2769, 1 TS2339) ; dépôt : 648 (après le chantier intents) | 5, les mêmes ; dépôt : 648, identique fichier par fichier |
| ESLint sur le dossier | 25 erreurs ; `lint-all` : 1 860 problèmes | 9 erreurs, toutes déjà là (dont l'`exhaustive-deps` de l'écran, backlog 6) ; `lint-all` : 1 844 |
| Jest | 620 / 620 (une suite en échec, déjà : `media/source.test.ts`) | 620 / 620, la même suite en échec |
| Compteurs de [SUIVI.md](SUIVI.md) | `à faire`, 1 écran ancien, navigation ancienne 3 | `basculé, sans test`, 0 écran ancien, 1 nouveau, navigation ancienne 0 ; `migration-status --check` passe |
| Flows Maestro ou recette manuelle | | recette §3 : comportements 6 et 7 joués, 1 en partie, 2 à 5 non joués |
| Parcours joué dans l'app (iOS, Android) | | iOS 26.5 (iPhone 17) et émulateur Android, avec un banc retiré : `navigate('nabook')`, `openUrl('/nabook')` |

Évolution du framework de la décision 6, jamais commitée (remplacée par la décision 7) : `tsc` 651 → 650 (TS2345 de `linking/index.ts` partie, aucune nouvelle par fichier) ; ESLint des fichiers touchés sans erreur ; Jest de `linking` 17 / 17 ; bundle de dev iOS construit. **Pas testé dans l'app.**

## 8. Mesure

- Taille : 16 fichiers, 798 lignes → 12 fichiers, 714 lignes ([SUIVI.md](SUIVI.md)).
- Une question posée pendant la bascule : aucune (décisions de §6 déjà prises).
- Imprévu : un écran rouge de développement « Attempted to remove more Orientation listeners than added » (`react-native-orientation-locker`, à la libération du module natif) à chaque rechargement complet du bundle sur iOS ; sans lien avec `nabook` (noté dans [later.md](later.md)).

## 9. Assainissement

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
