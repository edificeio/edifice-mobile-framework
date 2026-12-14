# Suivi calculé de la migration

> Généré par `yarn migration-status` le 2026-12-14, branche `feat/navigation`, commit `d092a109f`. **Ne pas modifier à la main** : relancer la commande. Le contexte et les décisions sont dans [STATUS.md](STATUS.md) ; le sens des colonnes est en bas de page.

## En bref

| Indicateur | Valeur |
| --- | ---: |
| Modules sur la nouvelle génération | 21 / 45 |
| Modules restant sur l'ancienne | 24 |
| Lignes dans les modules anciens | 46464 |
| Écrans anciens à porter (`<Stack.Screen>`) | 71 |
| Fichiers sur l'ancienne navigation | 160 |
| Fichiers avec `connect(` | 44 |

## Modules sur la nouvelle génération

| Module | Statut | Fichiers | Lignes | Écrans anciens | Écrans nouveaux | Navigation ancienne | `connect(` | Modules anciens importés | Notif. | Flows |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | :---: | ---: |
| `audience` | basculé, sans test | 32 | 1610 | 0 | 2 | 0 | 0 | — | — | 0 |
| `auth` | bascule incomplète | 171 | 10066 | 0 | 22 | 1 | 0 | — | — | 0 |
| `debug` | basculé, sans test | 20 | 466 | 0 | 3 | 0 | 0 | — | — | 0 |
| `editor` | basculé, sans test | 1 | 18 | 0 | 0 | 0 | 0 | — | — | 0 |
| `media` | basculé, sans test | 76 | 4334 | 0 | 3 | 0 | 0 | — | — | 0 |
| `myapps` | basculé, testable | 80 | 3576 | 0 | 6 | 0 | 0 | — | — | 6 |
| `notifications` | basculé, sans test | 5 | 213 | 0 | 0 | 0 | 0 | — | — | 0 |
| `splashads` | basculé, sans test | 11 | 351 | 0 | 1 | 0 | 0 | — | — | 0 |
| `user` | basculé, sans test | 6 | 187 | 0 | 2 | 0 | 0 | — | — | 0 |
| `blog` | basculé, sans test | 47 | 2520 | 0 | 6 | 0 | 0 | — | oui | 0 |
| `comments` | basculé, sans test | 23 | 1973 | 0 | 1 | 0 | 0 | — | — | 0 |
| `explorer` | basculé, sans test | 13 | 515 | 0 | 0 | 0 | 0 | — | — | 0 |
| `homework` | basculé, sans test | 34 | 2514 | 0 | 6 | 0 | 4 | — | oui | 0 |
| `homework-assistance` | basculé, sans test | 39 | 1257 | 0 | 2 | 0 | 0 | — | — | 0 |
| `nabook` | basculé, sans test | 12 | 719 | 0 | 1 | 0 | 0 | — | — | 0 |
| `news` | basculé, sans test | 42 | 1829 | 0 | 2 | 0 | 0 | — | oui | 0 |
| `schoolbook` | basculé, sans test | 30 | 2493 | 0 | 5 | 0 | 3 | — | oui | 0 |
| `scrapbook` | basculé, sans test | 6 | 166 | 0 | 2 | 0 | 0 | — | oui | 0 |
| `support` | basculé, testable | 10 | 533 | 0 | 1 | 0 | 0 | — | — | 1 |
| `wiki` | basculé, sans test | 55 | 2525 | 0 | 4 | 0 | 0 | — | oui | 0 |
| `workspace` | basculé, sans test | 37 | 2108 | 0 | 4 | 0 | 0 | — | oui | 0 |

## Modules sur l'ancienne génération

| Module | Statut | Fichiers | Lignes | Écrans anciens | Écrans nouveaux | Navigation ancienne | `connect(` | Modules anciens importés | Notif. | Flows |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | :---: | ---: |
| `connectors/myStage77` | à faire | 4 | 51 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/creativeschool` | à faire | 4 | 53 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/element` | à faire | 4 | 53 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/moodle` | à faire | 4 | 53 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/myClasse77` | à faire | 4 | 53 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/salvum` | à faire | 4 | 53 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/wekan` | à faire | 4 | 53 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/peertube` | à faire | 4 | 60 | 1 | 0 | 1 | 0 | — | — | 0 |
| `connectors/lvs` | à faire | 8 | 138 | 1 | 0 | 3 | 1 | — | — | 0 |
| `connectors/pronote` | à faire | 7 | 253 | 2 | 0 | 2 | 0 | — | — | 0 |
| `collaborativewall` | à faire | 15 | 302 | 2 | 0 | 4 | 0 | — | oui | 0 |
| `widgets/cantine` | à faire | 14 | 963 | 1 | 0 | 3 | 0 | — | — | 0 |
| `viescolaire/edt` | à faire | 18 | 1104 | 1 | 0 | 3 | 1 | `viescolaire/dashboard` | — | 0 |
| `widgets/screen-time` | à faire | 19 | 1195 | 1 | 0 | 3 | 0 | — | — | 0 |
| `viescolaire/dashboard` | à faire | 22 | 1547 | 3 | 0 | 7 | 3 | `viescolaire/competences`, `viescolaire/diary`, `viescolaire/edt`, `viescolaire/presences` | — | 0 |
| `widgets/carnet-de-board` | à faire | 17 | 1624 | 1 | 0 | 4 | 1 | — | oui | 0 |
| `viescolaire/competences` | à faire | 31 | 1938 | 2 | 0 | 5 | 2 | `viescolaire/dashboard` | — | 0 |
| `mediacentre` | à faire | 46 | 1993 | 3 | 0 | 7 | 3 | — | oui | 0 |
| `viescolaire/diary` | à faire | 35 | 2238 | 4 | 0 | 10 | 2 | `viescolaire/dashboard`, `viescolaire/edt` | — | 0 |
| `form` | à faire | 47 | 4271 | 2 | 0 | 5 | 2 | — | oui | 0 |
| `user` | à faire | 74 | 4410 | 15 | 0 | 28 | 6 | `mails` | oui | 0 |
| `viescolaire/presences` | à faire | 115 | 6374 | 6 | 0 | 15 | 6 | `viescolaire/competences`, `viescolaire/dashboard` | oui | 0 |
| `communities` | à faire | 188 | 8316 | 9 | 0 | 21 | 0 | — | oui | 0 |
| `mails` | à faire | 114 | 9369 | 5 | 0 | 15 | 3 | `user` | oui | 0 |

## Dossiers sans déclaration de module

| Module | Statut | Fichiers | Lignes | Écrans anciens | Écrans nouveaux | Navigation ancienne | `connect(` | Modules anciens importés | Notif. | Flows |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | :---: | ---: |
| `audience` | — | 5 | 28 | 0 | 0 | 0 | 0 | — | — | 0 |
| `auth` | — | 30 | 2489 | 0 | 0 | 7 | 3 | `user` | — | 0 |
| `connectors/common` | — | 3 | 84 | 0 | 0 | 2 | 0 | — | — | 0 |
| `debug` | — | 1 | 6 | 0 | 0 | 0 | 0 | — | — | 0 |
| `media` | — | 7 | 32 | 0 | 0 | 0 | 0 | — | — | 0 |
| `splashads` | — | 3 | 22 | 0 | 0 | 0 | 0 | — | — | 0 |
| `timeline` | — | 45 | 2608 | 5 | 0 | 7 | 2 | `user` | oui | 0 |
| `viescolaire/common` | — | 14 | 1077 | 0 | 0 | 0 | 2 | `viescolaire/dashboard`, `viescolaire/diary`, `viescolaire/edt` | — | 0 |

## Lire ce tableau

- **Statut** : `à faire` (déclaré en `NavigableModule`) · `non chargé` (nouvelle déclaration, absent de `src/app/config/modules.ts`) · `bascule incomplète` (il reste de la navigation ancienne, ou un import des routes `navigation/` d’un module ancien) · `basculé, sans test` · `basculé, testable` (au moins un flow Maestro). Le statut ne dit pas que le module a été joué dans l’app : cela se note dans sa fiche.
- **Fichiers**, **Lignes** : fichiers source du module, tests (`*.test.*`) non compris.
- **Écrans anciens** : nombre de `<Stack.Screen>`. **Écrans nouveaux** : fichiers avec `defineScreen(` ou `defineModal(`.
- **Navigation ancienne** : fichiers avec `createModuleNavigator`, un import de `~/app/navigation` ou de `~/framework/navigation`, `NativeStackScreenProps`, ou un `navigation.setOptions` au contenu ancien (`headerRight:`, `headerLeft:`, `navBarOptions` ; remettre un côté à `undefined` ne compte pas). Les `notif-handler`, débranchés pendant la bascule, ne sont pas comptés (colonne **Notif.**).
- **Modules anciens importés** : modules encore en `NavigableModule` que ce module importe. L’app ne les charge pas : leur code s’exécute sans leur reducer ni leur initialisation. Un import de code seul est permis s’il est justifié dans la fiche du module ; naviguer vers ses routes ne l’est pas.
- **Notif.** : le module a un `notif-handler`, ou déclare des `intents.notification` (`notificationIntent(`). Ni l’un ni l’autre n’est lu par le nouveau système pour l’instant.
- **Flows** : fichiers `.maestro/flows/<module>-*.yaml`.
- Les modules anciens sont triés du plus petit au plus gros.
