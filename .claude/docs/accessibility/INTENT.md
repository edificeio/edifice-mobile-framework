# Accessibilité de l'app mobile : intention (PoC)

> À lire avant tout le reste, par les humains comme par l'agent. Ce document dit **pourquoi** on traite l'accessibilité, **ce qui** est dans le PoC, **comment** on le mène et **quand** il est fini. Il ne dit pas comment faire : le protocole du test est dans [TEST.md](TEST.md), celui d'un correctif dans [CORRECTIF.md](CORRECTIF.md), les règles et conventions du dépôt dans `.claude/docs/ACCESSIBILITY.md` et le skill `accessibilite-mobile` (tous deux copiés par `/copy-claude-toolkit`). L'état du moment est dans [journal/STATUS.md](journal/STATUS.md). Écrit le 2026-12-07 sur `poc/accessibility` (`e143ef1ab`) : à relire et corriger par l'équipe.

## 1. Le contexte

L'app ne déclare presque rien aux lecteurs d'écran : sur `dev/1.17.10` (07/12), 8 fichiers `.tsx` sur 649 posent une prop d'accessibilité. Un utilisateur de TalkBack ou VoiceOver entend des boutons sans nom, ou du texte là où il y a un bouton.

La demande (Guillaume, 27/11) : voir ce qu'il faudrait faire, faire travailler l'agent sur l'authentification et la messagerie, puis repasser sur le reste.

La migration (`feat/navigation`, `.claude/skills/migrate-module/INTENT.md`) décide de l'ordre : elle déplace Auth et réécrit thème et champs, et la messagerie n'est pas encore basculée. Un correctif qui touche un fichier modifié par la migration crée un conflit sur une branche qui ne livre rien avant la fin.

## 2. Pourquoi maintenant

❓ Qui demande l'accessibilité : une collectivité cliente, un appel d'offres, une déclaration à produire, ou un choix produit ? La réponse décide si le premier livrable est un **rapport** (preuve pour un acheteur) ou des **correctifs**. Le PoC produit les deux à petite échelle (le test dit l'état réel, les PR corrigent), il peut donc partir sans la réponse ; elle est nécessaire avant de l'étendre.

## 3. Le résultat attendu du PoC

1. **Un état réel** de l'authentification et de la messagerie au lecteur d'écran, joué par un humain sur un téléphone.
2. **Le coût d'un test**, mesuré, pour décider de l'étendre aux quelque 140 écrans de l'app.
3. **La preuve que corriger les composants partagés paie** : quelques PR, aucune modification d'écran, des dizaines d'actions qui deviennent audibles.
4. **Un garde-fou qui tient pendant la migration** sans casser la compilation des modules en bascule.

## 4. Deux activités, deux patrons

|  | Tester | Corriger |
| --- | --- | --- |
| Patron | [TEST.md](TEST.md) | [CORRECTIF.md](CORRECTIF.md) |
| Ce qu'elle fait | joue des parcours au lecteur d'écran sur un build, note ce qui est dit | rend un composant partagé audible : rôle, nom, état, zone tactile, annonce |
| Pourquoi à part | ne touche pas au code : se fait maintenant, sur l'app livrée, sans conflit avec la migration | touche le code : seulement des composants identiques sur `dev/1.17.10` et `feat/navigation` |
| Qui | l'agent prépare la grille, outille et dépouille ; un humain joue | l'agent propose et écrit ; le développeur tranche, relit et rejoue le parcours |
| Preuve | grille remplie : entendu, OK / KO, temps passé | `tsc` et lint sans erreur nouvelle, `testID` inchangés, parcours rejoué de KO à OK |
| Taille | une fiche par test et par plateforme | une PR par composant |

Le test vient d'abord : c'est la grille « avant » que chaque correctif rejoue « après ».

### Dedans, dehors

| Dans le PoC | Pas maintenant (voir [journal/later.md](journal/later.md)) |
| --- | --- |
| Test au lecteur d'écran : authentification et messagerie, Android puis iOS | Correctifs d'écrans d'Auth et de la messagerie : après leur bascule |
| `IconButton`, `DefaultButton` (et `Primary`, `Secondary`, `Tertiary`, `Ghost`, qui en héritent), bouton bascule du champ mot de passe (`inputs/text`, `inputs/password`), `toast` | Contrastes : thème réécrit sur `feat/navigation`, palettes des marques à obtenir |
| Avertissement en développement pour les labels manquants | Label obligatoire dans les types : à la fin des bascules |
| | Audit de conformité (RAAM, EN 301 549) : métier d'un auditeur spécialisé |

## 5. Comment se comporter

Valable pour le développeur comme pour l'agent.

1. **Le test d'abord.** Un correctif a un parcours qui le prouve, joué avant (KO) et après (OK). Sans parcours, il n'est pas fini.
2. **Composant partagé d'abord, un par PR.** Jamais compenser écran par écran ce que le composant devrait faire. Jamais un correctif avec une bascule.
3. **Seulement ce qui ne fera pas conflit.** Un composant qui diffère entre `dev/1.17.10` et `feat/navigation` attend : condition d'arrêt de [CORRECTIF.md](CORRECTIF.md).
4. **Relever, pas tout corriger.** Un défaut vu hors du correctif se note dans la fiche, ou dans [journal/later.md](journal/later.md) s'il dépasse le composant.
5. **Ne jamais écrire « accessible » ni « conforme ».** Ce qui n'a pas été joué au lecteur d'écran s'écrit « pas joué ». Le code dit ce qu'il déclare, pas ce que le lecteur lit.
6. **Les textes lus sont des textes de l'app.** Traduits par `I18n.get`, validés comme un libellé ; une clé nouvelle passe par Phrase.
7. **Les `testID` ne changent pas.** On en ajoute, on n'en renomme ni n'en traduit aucun.
8. **Jamais de compte réel.** L'app contient des données de mineurs, et ce que l'agent voit (captures, arbre d'accessibilité) part chez le fournisseur du modèle : compte de test sur une plateforme de recette.
9. **Une décision se prend une fois.** Elle s'écrit dans `.claude/docs/ACCESSIBILITY.md` (convention), dans la fiche (cas local) ou dans ce dossier, et ne se repose plus.

## 6. Mesurer

Pas encore de suivi calculé comme `yarn migration-status` (voir [journal/later.md](journal/later.md)). Ce qui se mesure :

- **le test** : temps par étape, OK / KO par parcours, part de l'agent et de l'humain ([TEST.md](TEST.md)) ;
- **chaque correctif** : appels du composant qui passent un nom, avant et après ; erreurs `tsc` par fichier et par code ; parcours avant / après ([CORRECTIF.md](CORRECTIF.md)) ;
- **l'écart entre le code et le téléphone** : chaque ligne de grille note ce que le code laissait prévoir et ce qui a été entendu. C'est ce qui dit si l'audit par le code suffit pour la suite.

## 7. Terminé quand

**Le PoC** est fini quand :

1. la grille Auth et messagerie est jouée sur Android et iOS, avec le temps passé ;
2. les PR des 4 composants sont ouvertes, relues, et les parcours qu'elles lèvent rejoués de KO à OK : A2, A4, A5, A7 et M6 de [journal/test-auth-messagerie.md](journal/test-auth-messagerie.md). A3 (erreur de connexion affichée sur place), M4 et M5 (appels de la messagerie) restent KO jusqu'à la bascule de leur module, sauf décision contraire ([journal/default-button.md](journal/default-button.md), question 1) ;
3. l'extrapolation est écrite : coût d'un test sur toute l'app, coût des correctifs par composant ;
4. l'équipe a décidé de la suite (étendre, ordre des modules, qui teste).

## 8. Faire apprendre le skill

Après chaque test ou correctif, quinze minutes :

| On regarde | On en fait |
| --- | --- |
| les questions que l'agent a posées | une décision écrite, s'il la reposerait au composant suivant |
| les KO du téléphone que le code ne laissait pas prévoir | une ligne de la grille du skill ou un piège de `references/pieges-react-native.md` |
| ce que le développeur a corrigé à la main | une règle de `.claude/docs/ACCESSIBILITY.md` ou un exemple du skill |
| le temps passé (préparer, outiller, jouer, dépouiller, corriger) | une ligne du journal : ce débit donne le coût de la suite |
| l'outillage qui a marché (arbre d'accessibilité, TalkBack par `adb`) | la section « Navigation dans l'app » du skill `simulator` |

Ce qui vaut pour toute l'équipe remonte dans le toolkit (`edifice-claude-tooling`, `plugins/mobile-toolkit/appe/`), pas dans ce dossier.

## 9. Pour aller plus loin

| Document | Pour |
| --- | --- |
| [TEST.md](TEST.md) | jouer un test au lecteur d'écran : préparation, outillage, étapes, mesure |
| [CORRECTIF.md](CORRECTIF.md) | corriger un composant partagé : avant, gestes, conditions d'arrêt, vérification |
| `.claude/docs/ACCESSIBILITY.md`, `.claude/rules/ACCESSIBILITY.md` | conventions du dépôt, règles appliquées à chaque élément interactif |
| skill `accessibilite-mobile` | la grille WCAG 2.2, les modes `audit`, `corriger`, `revue` |
| [journal/](journal/README.md) | le suivi : protocole des sessions, état, journal, sujets reportés, fiches |
