# Bascule : `splashads`

> Statut : basculé (pas testé dans l'app) — mis à jour le 2026-12-04
>
> Fiche du module : sa bascule (étape 1), puis son assainissement (étape 2, §9). Le pourquoi de la migration, les règles et la définition de « terminé » sont dans [INTENT.md](../INTENT.md) et ne se répètent pas ici ; le patron est dans [BASCULE.md](../BASCULE.md). Une page : ce qui est propre à ce module.

## 1. Ce que fait le module

Après la connexion, si la plateforme déclare une URL `splashads` (config de la marque, `appConf`), l'app télécharge l'« annonce du jour » pour le profil et la langue de l'utilisateur. Si elle existe (HTTP 200), une modale plein écran l'affiche dans une WebView, au plus une fois par jour et par plateforme. Les liens de l'annonce s'ouvrent dans le navigateur. Le jour même, l'accueil de « Mon compte » propose de la revoir (« Annonce du jour »).

Entrées aujourd'hui : l'écran `timeline` l'appelle au montage (`checkAndShowSplashAds`), l'accueil de l'ancien `user` ouvre la modale. Aucun des deux n'est chargé sur la branche : **le module ne s'affiche plus du tout**.

Demande du développeur (2026-12-04) : la nouvelle implémentation ne dépend ni de `timeline` ni de l'accueil, et la modale s'affiche **après la connexion** s'il y a du contenu.

## 2. Taille et dépendances

Repris de [SUIVI.md](SUIVI.md) (2026-11-27) : « dossier sans déclaration de module ».

| Fichiers | Lignes | Écrans | Modales | `connect(` | Notifications |
| ---: | ---: | ---: | ---: | ---: | :---: |
| 7 | 222 | 0 | 1 (globale, `ModalsRouteNames.SplashAds`) | 0 | — |

- **Modules anciens importés** : aucun, sauf les façades d'`auth` (`getSession`, `AccountType`, `AuthActiveAccount` : geste 14) et de `media` (`toURISource`).
- **Ancienne navigation** : `~/app/navigation` (`navigationRef`), `~/framework/navigation/modals` (modale globale), `~/framework/navigation/navBar` (`navBarOptions`).
- **Importeurs** :
  - `timeline/screens/timeline-screen.tsx` : `checkAndShowSplashAds` au `componentDidMount` (module ancien, non chargé) ;
  - `user/screens/home/screen.tsx` : `showSplashadsOnUserScreen`, `readSplashadsData`, `ModalsRouteNames.SplashAds` (module ancien, non chargé) ;
  - `framework/navigation/modals/index.ts` et `navigator.tsx` : l'écran et ses params dans l'ancien navigateur des modales globales.
- **Config** : `Platform.splashads` (`framework/util/appConf.ts`), déclarée par quelques plateformes (`__overrides__/common/platforms/*` : `ng`, `syn`, `province-sud`, `formation-normandie`…).

## 3. Comportements à conserver

Pas de flow Maestro réaliste : il faut une plateforme dont l'URL `splashads` renvoie une annonce pour le profil. Recette manuelle, sur une plateforme avec `splashads` (ou une URL contenant `test`, qui force l'affichage).

| # | Comportement | Flow ou recette | Passe sur l'ancienne | Passe après |
| --- | --- | --- | :---: | :---: |
| 1 | Après la connexion (identifiants, restauration au lancement, changement de compte), si une annonce existe (HTTP 200 sur `<splashads>/<profil>/<langue>/`, en minuscules), la modale plein écran s'ouvre environ 2 s plus tard | manuelle | non jouable (`timeline` non chargé) | |
| 2 | Pas de seconde ouverture le même jour sur la même plateforme (sauf URL qui contient `test`) | manuelle : se déconnecter, se reconnecter | | |
| 3 | Pas de réponse en 2 s, ou réponse autre que 200 : pas de modale, rien d'enregistré | manuelle (mode avion / URL invalide) | | |
| 4 | Un lien de l'annonce s'ouvre dans le navigateur, la modale reste | manuelle | | |
| 5 | Erreur de chargement de la WebView, ou rien de chargé après 20 s : écran vide (`EmptyContentScreen`) | manuelle | | |
| 6 | La croix ferme la modale | manuelle | | |
| 7 | Le jour même, « Annonce du jour » dans « Mon compte » rouvre l'annonce | manuelle, sur l'accueil provisoire de `src/modules/user` (`testID` `account-splashads`) | non jouable (`user` ancien non chargé) | |

`testID` : `splash-ads-view` (WebView) inchangé. `splash-ads-close` (bouton retour de l'ancien en-tête) devient `BackButton`, le bouton de fermeture des modales du framework (exception connue de [BASCULE.md](../BASCULE.md), « Vérifier » 3).

Stockage : `Storage.device` namespace `splashads`, clé `splashads` (`{ [platformName]: { date, url } }`), sans migration : inchangé à la bascule. **Changé le 2026-12-15** (commit 1 de la bascule de `user`) : `{ [platformName]: { date, available } }`, voir §6.

## 4. Dans la bascule

Fait le 2026-12-04 (décisions en §6). Fichiers déplacés par `git mv`.

| Avant (`src/framework/modules/splashads/`) | Après (`src/modules/splashads/`) |
| --- | --- |
| `module-config.ts` | supprimé (geste 1) ; `index.ts` déclare le `CoreModule` (`name`, `scope: ['splashads']` repris d'`entcoreScope`, `modals`, `onSessionStart`). `hasRight: () => true` et `matchEntcoreApp: null` ne restreignaient rien : pas de droits |
| `index.ts` (`checkAndShowSplashAds`, `showSplashadsOnUserScreen`) | `actions.ts` (`checkAndShowSplashAds`, appelé par `onSessionStart` : une action appelée par un hook de session, CONVENTIONS « Structure d'un module » ; d'abord nommé `session.ts`, renommé le 2026-12-04 à la demande du développeur, `session.ts` étant réservé aux hooks eux-mêmes) ; `showSplashadsOnUserScreen` va dans `storage.ts` (il ne fait que lire le stockage) |
| `storage.ts` | `storage.ts`, inchangé (namespace et clé) |
| `screen/component.tsx`, `screen/index.ts` | `screens/splashads/screen.tsx` (`defineModal`), `index.ts` qui réexporte |
| `screen/styles.ts`, `screen/types.ts` | `screens/splashads/styles.ts`, `types.ts` (`type` au lieu d'`interface` : `StaticScreenProps` exige un `Record<string, unknown>`) |

- **Modale `splashads`** (route inchangée, télémétrie inchangée) : `presentation: 'fullScreenModal'`, en-tête blanc sans ombre, croix noire (`headerTintColor` : l'ancien `setCrossIconBlackForRoutes`), titre masqué (`headerTitle: () => ''`), `statusBarStyle: 'dark'` (modèle : `myapps/screens/favorites`). Session : `withSession` (geste 18) à la place de `getSession()` ; la branche `!session` de l'écran est partie avec.
- **Déclenchement** (geste 12) : `onSessionStart(session, { navigation, signal })` appelle `checkAndShowSplashAds` (même condition du jour, même URL, même délai de 2 s). `showSplashads` navigue par `navigation.navigate('splashads', …)` au lieu de l'ancien `navigationRef`, et pas si la session est finie entre-temps (`signal.aborted`).
- **Régression corrigée** : `timeoutPromise` était créée une fois, au chargement du fichier, et rejetait 2 s après. L'ancien fichier était chargé au montage de `timeline` (inline requires de Metro), juste avant l'appel ; le registre le charge au démarrage, et la course aurait toujours été perdue. Le délai est créé à chaque appel (`timeoutPromise()`).
- **Imports** : `AccountType`, `AuthActiveAccount` de `~/modules/auth/model` (geste 14) ; `toURISource` de `~/modules/media/util`.
- **Hors du module** (3 fichiers, registre non compté) :
  - `timeline-screen.tsx` : import et appel de `checkAndShowSplashAds` retirés, sans `ToDo` (l'affichage ne dépend plus de `timeline`) ;
  - `framework/navigation/modals/navigator.tsx` : l'écran sort de l'ancien navigateur, et de `setModalModeForRoutes` / `setCrossIconBlackForRoutes` ;
  - `framework/navigation/modals/index.ts` : l'enum `ModalsRouteNames.SplashAds` et ses params restent, avec `ToDo(user-migration)`, pour l'ancien accueil de `user`.
- **Façades** `@deprecated` (geste 15), à l'ancien chemin : `index.ts` (`showSplashadsOnUserScreen`), `storage.ts` (`readSplashadsData`), `screen/types.ts` (`SplashadsScreenNavParams`). Lues par l'ancien `user` et l'ancienne enum des modales.
- **Registre** : `import('~/modules/splashads')` dans `src/app/config/modules.ts` (geste 17).
- **« Annonce du jour »** (demande du développeur, 2026-12-04) : ajoutée à l'accueil provisoire de `src/modules/user` (`screens/home.tsx`), qui lit `showSplashadsOnUserScreen` / `readSplashadsData` de `~/modules/splashads/storage` et ouvre la modale `splashads`. Même libellé (`user-page-splashads`), même icône (`ui-megaphone`) ; `testID` ajouté : `account-splashads`. Dépendance directe de `user` vers `splashads` (un `CoreModule`, comme `debug`) : `entries.userMenu` n'a pas de condition d'affichage ni de params (§5).

## 5. Hors de la bascule

### Backlog

Vide : tout traité par l'assainissement du 2026-12-05 (§9).

### Noté, non traité

- Le lien « Annonce du jour » de « Mon compte » (comportement 7) est sur l'accueil provisoire de `user`, par un import direct. À la migration de l'accueil ([user.md](user.md) phase 5), le passer en `entries.userMenu` demande une condition d'affichage (« seulement le jour où l'annonce a été montrée ») et une route sans params obligatoires (la modale lit `resourceUri`) : à concevoir à ce moment-là.

## 6. Décisions

- 2026-12-04 (développeur) : l'affichage ne dépend ni de `timeline` ni de l'accueil ; la modale s'affiche après la connexion s'il y a du contenu.
- 2026-12-05 (développeur, assainissement « tous ») : requête par `deviceFetch` dans `service.ts`, arrêtée après 2 s ou à la fin de la session (en-têtes de l'appareil et `Accept-Language` envoyés, comme la WebView ; cookies vidés, comme tout appel de l'app).
- 2026-12-05 (développeur) : langues gardées à l'identique (fr, en, es ont leur URL ; co, it prennent la langue de repli de l'app, `I18n.fallbackLng` ; les autres n'ont pas d'annonce), mais écrites explicitement au lieu d'une URL en `/undefined/`.
- 2026-12-05 (développeur) : `temporal` fait dans ce plan, même clé et même format stocké (`…T00:00:00.000Z`).
- 2026-12-05 (développeur) : API publique = un hook dans `hooks.ts`, qui donne à « Mon compte » l'annonce du jour (URL et ouverture).
- 2026-12-05 (développeur) : rien n'est commité pendant l'assainissement ; découpage en commits à la relecture.
- 2026-12-05 (recommandation annoncée) : délai de 2 s avant l'ouverture et test `status === 200` gardés ; `styles` sans objet (`bottomStyle` dépend des marges de l'écran, `headerStyle` est un style de navigation).
- 2026-12-15 (développeur, bascule de `user`, [user.md](user.md) décision 2) : la modale n'a plus de params, elle recalcule l'URL (`getCurrentSplashadsUrl` : fonction pure, jamais stockée). Le stockage garde le résultat de la dernière vérification, `{ date, available }` : écrit à l'affichage (`true`) ou quand la page n'existe pas (4xx : `false`, `page.exists` ne lève plus ; sauf 408, 425, 429, qui demandent de réessayer : erreur, rien d'écrit), rien sur une erreur réseau. **Changement de comportement** : sans page, plus de nouvelle vérification avant le lendemain (avant : à chaque session). Pas de migration (`available ?? true`). « Annonce du jour » est un lien `entries.userMenu` du module (`if: hasTodaySplashads`) ; `hooks.ts` supprimé. Défaut relevé dans [later.md](later.md) : une entrée par plateforme, pas par compte.

### Questions ouvertes

Aucune.

Tranchées le 2026-12-04 (développeur) :

1. **Ouvrir la modale hors d'un écran** : `onSessionStart` reçoit la navigation de l'app (`{ signal, navigation }`, type `SessionNavigation`) et n'est appelé qu'une fois la navigation prête (au lancement, la session restaurée attend le `onReady` du conteneur). Évolution du framework faite à part, avant la bascule (commit dédié, 2026-12-04). Écartés après discussion : une référence de navigation globale exportée par `navigation-new` ; une référence injectée par l'app dans `auth` et attendue par le module (`whenReady()`) ; une clé `sessionEffect` portée par un provider sous la navigation (deux points d'accroche, et un arrêt de session après le changement de compte) ; `onSessionStart` et `onSessionRelease` déplacés dans ce provider (perte des garanties de moment des flows : arrêt avant le changement de compte, jetons pour la libération, rattrapage des libérations, redémarrage du thème).
2. **Emplacement** : `src/modules/splashads`, comme `debug` (module technique) ; façade `@deprecated` à l'ancien chemin pour l'ancien `user` et l'ancien navigateur des modales.
3. **Type** : `CoreModule` (comme `debug`). Conséquence : la modale existe à toutes les étapes ; elle s'ouvre au moins 2 s après la réponse, donc après le passage à l'étape connectée.
4. **Route** : `splashads` (télémétrie inchangée).

## 7. Vérification

Override `dev/default` (appliqué par le skill). Le 2026-12-04, après le commit `71a2e8f0c` (navigation donnée à `onSessionStart`).

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | 704 ; 5 dans `splashads` (`index.ts` 3, `module-config.ts` 1, `component.tsx` 1) | 700 ; aucune nouvelle ; les 3 de l'ancien `index.ts` suivent dans `actions.ts` ; `timeline-screen.tsx` 7 → 5 TS2532 (lignes retirées) |
| ESLint sur le dossier | 1 erreur | 0 (`src/modules/splashads`, façades) |
| `lint-all` | 1 910 | 1 908 |
| Jest | 556 (`media/source.test.ts` échouait déjà) | 556 |
| Compteurs de [SUIVI.md](SUIVI.md) | dossier sans déclaration (7 fichiers, 229 lignes) | `basculé, sans test`, navigation ancienne 0 ; 14 / 45 modules. `--check` échoue (lignes anciennes 58 448 → 58 456) **à l'identique sur `HEAD`** : `suivi.json` datait du 2026-11-27 |
| `testID`, stockage | — | `splash-ads-view` inchangé ; `splash-ads-close` → `BackButton` (bouton de fermeture du framework) ; namespace et clé du stockage inchangés |
| Recette manuelle (§3) | non jouable (`timeline` non chargé) | **pas jouée** |
| Parcours joué dans l'app (iOS, Android) | — | **pas testé dans l'app** |

Ce qui ne peut pas encore être joué dans l'app : rien (le lien de « Mon compte » est sur l'accueil provisoire de `user`).

## 8. Mesure

Une session (2026-12-04) : relevé et fiche, puis cinq échanges de conception sur l'ouverture de la modale hors d'un écran (§6, 1), changement du framework à part, puis la bascule. Questions posées : emplacement, type de module, route, déclenchement. À retenir pour le skill : un module qui doit **afficher** quelque chose au démarrage d'une session le fait par le `navigation` d'`onSessionStart` ; `eslint --fix` sur un fichier d'un autre module réordonne ses imports (annulé à la main : ne lancer `--fix` que sur les fichiers du module).

## 9. Assainissement

| Sujet | Statut | Décisions | Recette à jouer dans l'app | PR / commit |
| --- | --- | --- | --- | --- |
| `erreurs` | fait (2026-12-05), non commité | `timeoutPromise` typée `Promise<never>` (la course donne la `Response`) ; erreur attrapée lue par `error instanceof Error ? error.message : error` (même message pour une `Error`). `tsc` 700 → 697, aucune erreur dans le module ; ESLint sans erreur | aucune : comportement inchangé | dans `395daa7b7` (avec la bascule) |
| `connect` | sans objet | pas de `connect(` | — | — |
| `try-action` | sans objet | pas de `tryAction` | — | — |
| `classes` | sans objet | écran déjà en fonction | — | — |
| `structure` (service) + `transport` | fait (2026-12-05) | `service.ts` (un seul fichier, pas de dossier : demande du développeur) : `splashadsService.page.exists(url, signal)`, `deviceFetch` arrêté après 2 s ou à la fin de la session (§6) ; absorbe « requête non arrêtée ». Une requête arrêtée par la fin de session n'est pas journalisée | 1, 3 ; vérifier côté serveur les en-têtes de l'appareil | non commité |
| `structure` (modèle + actions) | fait (2026-12-05) | `model/index.ts` (`SplashadsEntry`, date en `string` : le type ne ment plus) ; `model/business.ts` (langue, URL, « faut-il charger », « montrée aujourd'hui ») et 13 tests ; `actions.ts` orchestre ; `storage.ts` interne (`writeSplashadsEntry`) ; faute `splahadsLocales` disparue | 1, 2 | non commité |
| `temporal` | fait (2026-12-05) | `Temporal.Now.zonedDateTimeISO()` ; date écrite `startOfDay().toInstant()` avec 3 décimales (testé contre `moment().startOf('day').toISOString()`) ; comparaison d'instants comme `isAfter` ; date illisible : pas de chargement, comme avant | 2, 7 (une donnée écrite par l'ancienne version est relue) | non commité |
| `performance` | fait (2026-12-05) | `onLoadEnd`, `onError`, `onHttpError` en `useCallback` ; source de la WebView et `bottomStyle` en `useMemo` ; délai de 20 s lancé seulement tant que rien n'est chargé (constante `LOADING_TIMEOUT_MS`) | 5 | non commité |
| `styles` | sans objet | `bottomStyle` dynamique (marges), `headerStyle` de navigation | — | — |
| `dette` | fait (2026-12-05) | log de la réponse entière retiré ; `as string` et son `Fixme` retirés ; langue sans page : pas de requête (au lieu d'une URL `/undefined/`), même résultat ; clé `default` de la table des langues retirée (jamais une langue de l'app) | 1 (langue fr, en, es ; de : rien) | non commité |
| `api-publique` | fait (2026-12-05) | `useOpenTodaySplashads()` (`hooks.ts`) : fonction d'ouverture ou `undefined` ; `getTodaySplashadsUrl(platformName)` (`actions.ts`) ; accueil de `user` rebranché ; façade `showSplashadsOnUserScreen` réécrite sur `getTodaySplashadsUrl` (`readSplashadsData` gardée pour l'ancien `user`) | 7 | non commité |
| `ui` | sans objet | déjà une modale `defineModal` | — | — |
| `droits` | sans objet | pas de `rights.ts` | — | — |
