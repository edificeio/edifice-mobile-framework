# Accessibilité de l'app mobile : intention (PoC)

> À lire avant tout le reste, par les humains comme par l'agent. Ce document dit **pourquoi** on traite l'accessibilité, **ce qui** est dans le PoC, **comment** on le mène et **quand** il est fini. Il ne dit pas comment faire : le protocole du test est dans [TEST.md](TEST.md), celui d'un correctif dans [CORRECTIF.md](CORRECTIF.md), les règles et conventions du dépôt dans `.claude/docs/ACCESSIBILITY.md` et le skill `accessibilite-mobile` (tous deux copiés par `/copy-claude-toolkit`). L'état du moment est dans [journal/STATUS.md](journal/STATUS.md). Écrit le 2026-12-07 sur `poc/accessibility` (`e143ef1ab`), révisé le même jour après la demande d'une utilisatrice (§2) : à relire et corriger par l'équipe.

## 1. Le contexte

L'app ne déclare presque rien aux lecteurs d'écran : sur `dev/1.17.10` (07/12), 8 fichiers `.tsx` sur 649 posent une prop d'accessibilité. Un utilisateur de TalkBack ou VoiceOver entend des boutons sans nom, ou du texte là où il y a un bouton. Rien n'a été fait ni testé côté mobile (Guillaume, 07/12) ; le web, lui, a eu des audits et des correctifs. La grille de critères produit « Smartphone 2023 » note le lecteur d'écran « chantier dédié en étude » et en exclut tous les points techniques (labels, entêtes, groupement, champs de formulaire).

La demande interne (Guillaume, 27/11) : voir ce qu'il faudrait faire, faire travailler l'agent sur l'authentification et la messagerie, puis repasser sur le reste.

## 2. Pourquoi maintenant

**Une utilisatrice malvoyante l'a demandé** (ticket SUPPORT-5716). Elle utilise l'app sur iPhone, exclusivement au lecteur d'écran (VoiceOver). Ce qu'elle signale : la messagerie inutilisable, les pièces jointes (blog, carnet de liaison…) et les liens. Sa demande a d'abord été classée en évolution ; elle a répondu, à juste titre, que c'est l'application de règles qui auraient dû être prises en compte. Le PM l'appelle, avec Guillaume ; on lui dira que la correction passe par un développement, et que le sujet est pris au sérieux.

Ce que ça change :

- **Le premier livrable est un correctif qu'elle peut utiliser**, pas un rapport. Le rapport (preuve pour un acheteur) attend qu'un client le demande.
- **iOS et VoiceOver d'abord** : c'est son usage. Android suit.
- **Le périmètre suit ses parcours** : messagerie, pièces jointes, liens. L'authentification n'en est que le passage obligé.
- **Le cadre légal** (vérifié le 07/12 sur Légifrance, le site de l'Arcom et accessibilite.public.lu) : l'obligation d'accessibilité des apps (loi 2005-102, art. 47) pèse sur les clients publics d'Edifice pour le service qu'ils fournissent, pas sur Edifice en propre. Il n'existe pas de référentiel mobile français officiel ; le RAAM 1.1 (luxembourgeois, aligné sur EN 301 549) sert de référence de fait pour un audit. Ne rien affirmer de plus à l'utilisatrice ni à un client sans le PM.

### Quand et sur quelle branche

On n'attend plus la migration (`feat/navigation`, `.claude/skills/migrate-module/INTENT.md`). La première vague de correctifs et le cadrage se font sur la branche de dev en cours, pas sur la migration. `dev/1.17.10` étant en release candidate (`1.17.10-rc.2`), les correctifs visent **la version suivante** : `poc/accessibility` part de `dev/1.17.10` et se rebase sur la branche de dev de cette version dès qu'elle existe. Tout le chantier (correctifs et documents) vit sur `poc/accessibility`, **un commit par sujet**, fusionnée en une fois ; chaque commit de correctif est **reporté sur `feat/navigation` au fil de l'eau**. Ce qui décide d'un report facile ou non (relevé du 07/12) :

| Zone | Écart `dev/1.17.10` → `feat/navigation` | Report |
| --- | --- | --- |
| `IconButton`, `inputs/text`, `inputs/password` | aucun | direct |
| `DefaultButton`, `toast` | imports, quelques lignes | direct, lignes voisines à vérifier |
| Messagerie (`src/framework/modules/mails/`) | pas encore basculée, 24 fichiers à quelques lignes près (imports), sauf `service/api/carbonio.ts` | direct ; la bascule de `mails` emportera les correctifs s'ils sont reportés avant elle |
| Visualiseur de contenu riche (`src/framework/components/rich-text-viewer/`) | déplacé en `inputs/rich-text/native-viewer/`, modifications légères | `cherry-pick` avec détection des renommages ; à vérifier fichier par fichier |
| Ancien rendu HTML (`src/ui/HtmlContentView.tsx`, carnet de liaison) | 5 lignes | direct |
| Écrans d'Auth | réécrits dans `src/modules/auth/` | à la main : le même geste réappliqué sur l'écran réécrit, un commit de plus par correctif |
| Thème, contrastes | réécrits | conflit : on évite |

## 3. Le résultat attendu du PoC

1. **Un état réel** des parcours du PoC (§4) au lecteur d'écran, joué par un humain sur iPhone puis sur Android ; complété par ce que l'utilisatrice montre pendant l'appel.
2. **Un premier lot livrable dans la version qui suit 1.17.10** qui rend la messagerie utilisable avec VoiceOver, chiffré avant d'être lancé (demande du PM), et reporté sur `feat/navigation`.
3. **La preuve que corriger les composants partagés paie** : quelques PR de composant, des dizaines d'actions qui deviennent audibles dans toute l'app.
4. **Le coût d'un test et d'un correctif**, mesurés, pour décider de l'étendre aux quelque 140 écrans de l'app.
5. **Un garde-fou qui tient pendant la migration** sans casser la compilation des modules en bascule.

## 4. Deux activités, deux patrons

|  | Tester | Corriger |
| --- | --- | --- |
| Patron | [TEST.md](TEST.md) | [CORRECTIF.md](CORRECTIF.md) |
| Fiches | une par parcours, [user-journey/](user-journey/) | une par composant partagé, [components/](components/) ; les correctifs d'écran vont dans la fiche du parcours |
| Ce qu'elle fait | joue des parcours au lecteur d'écran sur un build, note ce qui est dit | rend un composant partagé audible : rôle, nom, état, zone tactile, annonce |
| Pourquoi à part | ne touche pas au code : se fait sur un build de `poc/accessibility` | touche le code : sur `poc/accessibility`, puis reporté sur `feat/navigation` |
| Qui | l'agent prépare la grille, outille et dépouille ; le développeur et le PM jouent ; l'utilisatrice plus tard | l'agent propose et écrit ; le développeur tranche, relit et rejoue le parcours |
| Preuve | grille remplie : entendu, OK / KO, temps passé | `tsc` et lint sans erreur nouvelle, `testID` inchangés, parcours rejoué de KO à OK, report sur `feat/navigation` ouvert |
| Taille | une fiche par parcours, jouée sur iOS puis Android | un commit par composant partagé, un commit par écran |

### Deux temps

1. **Vague 1, composants partagés.** `IconButton`, `DefaultButton` (et `Primary`, `Secondary`, `Tertiary`, `Ghost`), bouton bascule du mot de passe (`inputs/text`, `inputs/password`), `toast`, `rich-text-viewer`. Faite avant les tests : l'« avant » est ce que le code déclare (audit du 2026-12-07), l'« après » se joue dans les parcours.
2. **Puis parcours par parcours.** Pour chaque fiche de [user-journey/](user-journey/) : jouer avant (iOS, puis Android), corriger les écrans, rejouer après, reporter. Ordre proposé dans [journal/STATUS.md](journal/STATUS.md).

À partir des parcours, le test vient d'abord : c'est la grille « avant » que chaque correctif rejoue « après ».

### Dedans, dehors

| Dans le PoC | Pas maintenant (voir [journal/later.md](journal/later.md)) |
| --- | --- |
| Parcours au lecteur d'écran, iOS puis Android : lire, écrire, trier ses messages ; ouvrir une pièce jointe ou un lien (messagerie, blog, carnet de liaison) ; se connecter | Écrans hors de ces parcours |
| Composants partagés : `IconButton`, `DefaultButton` (et `Primary`, `Secondary`, `Tertiary`, `Ghost`), bouton bascule du mot de passe (`inputs/text`, `inputs/password`), `toast` | Contrastes : thème réécrit sur `feat/navigation`, palettes des marques à obtenir |
| Écrans de ces parcours : messagerie (`src/framework/modules/mails/`), Auth (`src/framework/modules/auth/`, report à la main) | Label obligatoire dans les types : à la fin des bascules |
| Liens et pièces jointes dans le contenu riche (`rich-text-viewer`), qui couvre aussi le blog ; carnet de liaison (`src/ui/HtmlContentView.tsx`) testé, corrigé si l'appel avec l'utilisatrice en confirme l'usage | Audit de conformité (RAAM 1.1, EN 301 549) : métier d'un auditeur spécialisé |
| Avertissement en développement pour les labels manquants | Préférence pour couper les vibrations (autre ticket support) |

## 5. Comment se comporter

Valable pour le développeur comme pour l'agent.

1. **Le test d'abord.** Un correctif a un parcours qui le prouve, joué avant (KO) et après (OK). Sans parcours rejoué après, il n'est pas fini. Seule exception : la vague 1, dont l'« avant » est l'audit du code.
2. **Composant partagé d'abord, un par commit.** Jamais compenser écran par écran ce que le composant devrait faire. Un écran se corrige après les composants qu'il appelle. Jamais un correctif avec une bascule.
3. **Corriger sur `poc/accessibility`, reporter aussitôt.** Chaque commit de correctif relu est reporté sur `feat/navigation` ([CORRECTIF.md](CORRECTIF.md), « Reporter »). Un fichier réécrit sur `feat/navigation` ne se corrige pas sans décision ; les écrans d'Auth sont décidés (report à la main), le thème non.
4. **Relever, pas tout corriger.** Un défaut vu hors du correctif se note dans la fiche, ou dans [journal/later.md](journal/later.md) s'il dépasse le composant.
5. **Ne jamais écrire « accessible » ni « conforme ».** Ce qui n'a pas été joué au lecteur d'écran s'écrit « pas joué ». Le code dit ce qu'il déclare, pas ce que le lecteur lit.
6. **Les textes lus sont des textes de l'app.** Traduits par `I18n.get`, validés comme un libellé ; une clé nouvelle passe par Phrase.
7. **Les `testID` ne changent pas.** On en ajoute, on n'en renomme ni n'en traduit aucun.
8. **Jamais de compte réel devant l'agent.** L'app contient des données de mineurs, et ce que l'agent voit (captures, arbre d'accessibilité) part chez le fournisseur du modèle : compte de test sur une plateforme de recette, géré par le développeur. L'appel avec l'utilisatrice se fait sur son propre compte : notes écrites par un humain, ni capture ni enregistrement transmis à l'agent.
9. **Une décision se prend une fois.** Elle s'écrit dans `.claude/docs/ACCESSIBILITY.md` (convention), dans la fiche (cas local) ou dans ce dossier, et ne se repose plus.

## 6. Mesurer

Pas encore de suivi calculé comme `yarn migration-status` (voir [journal/later.md](journal/later.md)). Ce qui se mesure :

- **le test** : temps par étape, OK / KO par parcours, part de l'agent et de l'humain ([TEST.md](TEST.md)) ;
- **chaque correctif** : appels du composant qui passent un nom, avant et après ; erreurs `tsc` par fichier et par code ; parcours avant / après ([CORRECTIF.md](CORRECTIF.md)) ;
- **l'écart entre le code et le téléphone** : chaque ligne de grille note ce que le code laissait prévoir et ce qui a été entendu. C'est ce qui dit si l'audit par le code suffit pour la suite.

## 7. Terminé quand

**Le PoC** est fini quand :

1. chaque parcours de [user-journey/](user-journey/) est joué avant et après sur iOS (VoiceOver), puis Android, avec le temps passé ;
2. les composants de la vague 1 et les écrans des parcours sont corrigés sur `poc/accessibility`, fusionnée dans la branche de dev de la version suivante, reportés sur `feat/navigation` ;
3. l'utilisatrice a rejoué la messagerie sur un build de test et dit ce qui bloque encore ;
4. l'extrapolation est écrite : coût d'un test sur toute l'app, coût des correctifs par composant et par écran ;
5. l'équipe a décidé de la suite (étendre, ordre des modules, qui teste).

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
| [journal/](journal/README.md) | le suivi : protocole des sessions, état, journal, sujets reportés |
| [components/](components/) | une fiche par composant partagé corrigé |
| [user-journey/](user-journey/) | une fiche par parcours : grille du test, correctifs d'écran |
