# Patron d'un test au lecteur d'écran

> L'activité « Tester » d'[INTENT.md](INTENT.md) : jouer des parcours au lecteur d'écran sur un build, et mesurer ce que ça coûte. Écrit le 2026-12-07 avant le premier test, révisé le même jour (iOS d'abord, appel avec l'utilisatrice) : **à corriger après lui** (INTENT §8). La grille de chaque parcours vit dans sa fiche, `user-journey/<parcours>.md`, depuis [user-journey/\_template.md](user-journey/_template.md).

## Ce qu'un test produit

1. Par parcours : ce qui a été entendu, OK ou KO, gravité, composant en cause. Bloquant = tâche impossible sans voir l'écran.
2. Le temps passé à chaque étape, pour un coût par écran.
3. Le partage du travail : ce que l'agent a fait seul, ce qu'il a fallu jouer.
4. L'écart entre ce que le code laissait prévoir et ce que le téléphone a dit.

## Avant de commencer

1. **Build.** Un build de `poc/accessibility` : avant un correctif, le commit qui le précède ; après, le commit du correctif (la messagerie est absente de l'app sur `feat/navigation` tant qu'elle n'est pas basculée). Noter branche, commit et override (`dev/default` par défaut). Une autre marque seulement si sa palette change ce qu'on teste.
2. **Compte de test sur une plateforme de recette**, préparé par le développeur, avec des données fictives : messages reçus et envoyés, une pièce jointe dans un message, un billet de blog avec pièce jointe et lien, un mot du carnet de liaison avec pièce jointe. Jamais un compte réel (INTENT §5, règle 8).
3. **Fiche du parcours** dans [user-journey/](user-journey/), sinon la créer depuis [user-journey/\_template.md](user-journey/_template.md). Conditions communes (qui, téléphones, build, compte) dans [journal/STATUS.md](journal/STATUS.md).
4. **Les notes de l'appel avec l'utilisatrice** (section suivante), s'il a eu lieu : ses parcours et ses blocages deviennent des lignes des fiches de parcours.

## L'appel avec l'utilisatrice

Le PM l'organise, Guillaume (ou Valentin) y assiste. Il sert à la voir utiliser l'app et à poser les questions techniques. Elle est sur son compte réel : un humain prend des notes écrites, aucune capture ni enregistrement ne va à l'agent.

À relever :

- iPhone (modèle), version d'iOS, version de l'app, ENT et marque (ONE, NEO…) ;
- réglages VoiceOver : débit, indications activées, rotor, taille du texte ; clavier, dictée ou plage braille ;
- gestes : balayage, exploration au toucher, rotor, appui long, actions personnalisées ;
- ses parcours de la semaine, dans l'ordre où elle les fait, et le premier point où elle abandonne ;
- comment elle ouvre aujourd'hui une pièce jointe ou un lien, et ce qui se passe ;
- une app qu'elle utilise bien au lecteur d'écran (Mail d'Apple, une autre messagerie) : c'est la référence d'annonce qu'elle attend ;
- si elle accepte de rejouer plus tard sur un build de test.

## L'outillage

| Plateforme | Lecteur | Pour l'humain | Pour l'agent |
| --- | --- | --- | --- |
| Android | TalkBack | un vrai téléphone | émulateur (image Google Play, TalkBack depuis le Play Store), lancé par le skill `simulator`. Par `adb` : arbre d'accessibilité (`adb shell uiautomator dump` : texte, `content-desc`, cliquable, position), capture, taille de police (`settings put system font_scale`), Accessibility Scanner |
| iOS | VoiceOver | un vrai iPhone : VoiceOver n'existe pas dans le simulateur | simulateur : arbre par `idb ui describe-all` ; Accessibility Inspector à la main. L'agent n'entend pas VoiceOver |

À essayer au premier test, une heure au plus, et à écrire dans la fiche :

- activer TalkBack par `adb` et lire ce qu'il prononce dans `logcat` (journalisation verbeuse dans les paramètres développeur de TalkBack) : l'agent aurait « ce qui est dit » sans humain ;
- [callstack/agent-device](https://github.com/callstack/agent-device) (MIT) : le même arbre d'accessibilité sur iOS et Android, pour un agent.

**Essai du 2026-12-07** (vague 1, ~35 min ; émulateur Pixel 10 Pro, image `google_apis` Android 17, TalkBack déjà installé) :

- arbre `uiautomator dump` : marche ; `content-desc` = nom, `class` = rôle (`android.widget.Button`, `ImageButton`), `bounds` en px (densité 3 : diviser par 3 pour des dp). Les actions personnalisées n'y figurent pas ;
- taille de police : `settings put system font_scale 2.0` **relance l'app** (retour à l'accueil) ; remettre `1.0` ;
- TalkBack par `adb` : s'active par `settings put secure enabled_accessibility_services …TalkBackService` ; journal verbeux sans passer par l'interface : `adb root`, puis fichier `shared_prefs/com.google.android.marvin.talkback_preferences.xml` avec `<string name="pref_log_level">2</string>` (posé dans `/data/user_de/0/…` et `/data/data/…`, propriétaire = uid de TalkBack), redémarrer TalkBack ; ce qui est dit se lit dans `logcat` (`ttsOutput=`, `treeDescription=`, `EVENT_SPEAK_HINT`) ;
- **l'agent ne pilote pas TalkBack** : `input tap`, `input swipe` et `input keycombination` injectés n'arrivent pas à TalkBack. Il faut un humain qui fait les gestes à la souris dans l'émulateur pendant que l'agent lit le journal ; l'appui à trois doigts (menu des actions) est impossible à la souris ;
- l'émulateur Android 17 demande un binaire `emulator` récent (le 33.1.24 du SDK échoue) : le lancer depuis Android Studio.

Ce qui marche va dans la section « Navigation dans l'app » du skill `simulator`, pour que le test suivant parte de là. L'agent cherche un élément par son label dans l'arbre, jamais par des coordonnées : un élément sans label est aussi un élément que ni l'agent ni Maestro ne trouvent.

**Commencer par iOS** : c'est la plateforme de l'utilisatrice. L'agent n'entend pas VoiceOver ; sa pré-passe se fait sur l'émulateur Android (`adb`, marche sous Linux) ou sur le simulateur iOS si un Mac est disponible. Les props d'accessibilité de React Native sont les mêmes sur les deux plateformes : l'arbre Android prédit une bonne part de ce que VoiceOver lira, pas le regroupement ni l'ordre de lecture, que seul le téléphone dit.

## Les étapes

| Étape | Agent | Humain | Estimation | Niveau de preuve |
| --- | --- | --- | --- | --- |
| 0. Outiller (1 h au plus) | lance l'émulateur et l'app, lit l'arbre, essaie TalkBack par `adb` | installe TalkBack ou active VoiceOver, prépare le compte de test | 1 h | — |
| 1. Préparer | audite les écrans du périmètre en lecture seule (`/accessibilite-mobile audit <chemin>`) et remplit la grille : annonce attendue, ce que le code laisse prévoir, composant | relit la grille, retire ce qui n'a pas d'objet | 1 à 2 h | 2. relu |
| 2. Pré-passe (émulateur Android, ou simulateur iOS sur Mac) | parcourt les écrans sur l'émulateur, compare l'arbre à la grille, marque les KO certains, lance Accessibility Scanner | — | 1 h | 3. outillé |
| 3. Jouer | tient la grille sous dictée, rattache chaque KO à son composant, note les temps | le développeur ou le PM joue chaque parcours sur iPhone, puis Android, et dit ce qu'il entend | 30 à 45 min de prise en main des gestes, puis ~10 min par parcours | 4. joué |
| 4. Dépouiller | regroupe les KO par composant partagé, propose gravité et taille de correctif | tranche | 1 h | — |
| 5. Extrapoler | coût par écran, coût d'une passe sur toute l'app | décide de la suite | 15 min | — |

Seconde plateforme (Android) : étapes 0, 3 et 4, la grille existe. L'étape 0 ne se fait qu'une fois pour tous les parcours.

Niveaux de preuve : (1) déclaré par le code ; (2) relu dans son contexte ; (3) outillé, arbre de l'app qui tourne ; (4) joué au lecteur d'écran par un humain ; (5) conforme, audit RAAM 1.1 ou EN 301 549 par un auditeur spécialisé, hors de ce chantier.

## Conditions d'arrêt

S'arrêter et demander :

- seul un compte réel permet d'atteindre un écran ;
- une capture ou un arbre d'accessibilité montre des données réelles : supprimer la capture, ne pas la lire ;
- le téléphone est verrouillé ou en veille : attendre l'humain, ne jamais contourner le verrou ;
- l'outillage de l'agent ne marche pas au bout d'une heure : jouer sans lui, et noter ce qui a manqué.

## Écrire le résultat

- La fiche du parcours : grille remplie, temps réels à côté des estimations, KO rattachés à un composant ou à un correctif d'écran (§3 de la fiche).
- [journal/STATUS.md](journal/STATUS.md) : statut du parcours, KO bloquants ; l'extrapolation (coût par écran, coût d'une passe sur toute l'app) s'y écrit quand deux parcours sont joués.
- Une entrée en tête de [journal/JOURNAL.md](journal/JOURNAL.md).
- Les quinze minutes d'INTENT §8.

## Ce que l'agent ne fait pas

- Juger l'usage : ordre de lecture déroutant, nom ambigu, fatigue sur une longue liste. Le testeur le dit.
- Écouter VoiceOver.
- Conclure « accessible ». Un test joué dit ce qui a été entendu sur ce build, ce téléphone, ces parcours.
