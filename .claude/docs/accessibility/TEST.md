# Patron d'un test au lecteur d'écran

> L'activité « Tester » d'[INTENT.md](INTENT.md) : jouer des parcours au lecteur d'écran sur un build, et mesurer ce que ça coûte. Écrit le 2026-12-07 avant le premier test : **à corriger après lui** (INTENT §8). La grille de chaque test vit dans sa fiche, `journal/test-<périmètre>.md`, depuis [journal/\_template-test.md](journal/_template-test.md).

## Ce qu'un test produit

1. Par parcours : ce qui a été entendu, OK ou KO, gravité, composant en cause. Bloquant = tâche impossible sans voir l'écran.
2. Le temps passé à chaque étape, pour un coût par écran.
3. Le partage du travail : ce que l'agent a fait seul, ce qu'il a fallu jouer.
4. L'écart entre ce que le code laissait prévoir et ce que le téléphone a dit.

## Avant de commencer

1. **Build.** Le module doit tourner dans le build :
   - un module non basculé est absent de l'app sur `feat/navigation` (la messagerie, au 07/12) : le tester sur `dev/1.17.10` ou la version des stores ;
   - un module basculé se teste sur `dev/1.17.10` ; rejouer un parcours sur `feat/navigation` si le module y a été réécrit (Auth) : la bascule ne change rien pour l'utilisateur, une réécriture si.
   - Noter branche, commit et override (`dev/default` par défaut). Une autre marque seulement si sa palette change ce qu'on teste.
2. **Compte de test sur une plateforme de recette**, avec des données fictives (messages, pièce jointe). Jamais un compte réel (INTENT §5, règle 8).
3. **Fiche du test** créée depuis [journal/\_template-test.md](journal/_template-test.md) : périmètre, parcours, qui, téléphone.

## L'outillage

| Plateforme | Lecteur | Pour l'humain | Pour l'agent |
| --- | --- | --- | --- |
| Android | TalkBack | un vrai téléphone | émulateur (image Google Play, TalkBack depuis le Play Store), lancé par le skill `simulator`. Par `adb` : arbre d'accessibilité (`adb shell uiautomator dump` : texte, `content-desc`, cliquable, position), capture, taille de police (`settings put system font_scale`), Accessibility Scanner |
| iOS | VoiceOver | un vrai iPhone : VoiceOver n'existe pas dans le simulateur | simulateur : arbre par `idb ui describe-all` ; Accessibility Inspector à la main. L'agent n'entend pas VoiceOver |

À essayer au premier test, une heure au plus, et à écrire dans la fiche :

- activer TalkBack par `adb` et lire ce qu'il prononce dans `logcat` (journalisation verbeuse dans les paramètres développeur de TalkBack) : l'agent aurait « ce qui est dit » sans humain ;
- [callstack/agent-device](https://github.com/callstack/agent-device) (MIT) : le même arbre d'accessibilité sur iOS et Android, pour un agent.

Ce qui marche va dans la section « Navigation dans l'app » du skill `simulator`, pour que le test suivant parte de là. L'agent cherche un élément par son label dans l'arbre, jamais par des coordonnées : un élément sans label est aussi un élément que ni l'agent ni Maestro ne trouvent.

Commencer par Android : l'agent y participe le plus.

## Les étapes

| Étape | Agent | Humain | Estimation | Niveau de preuve |
| --- | --- | --- | --- | --- |
| 0. Outiller (1 h au plus) | lance l'émulateur et l'app, lit l'arbre, essaie TalkBack par `adb` | installe TalkBack ou active VoiceOver, prépare le compte de test | 1 h | — |
| 1. Préparer | audite les écrans du périmètre en lecture seule (`/accessibilite-mobile audit <chemin>`) et remplit la grille : annonce attendue, ce que le code laisse prévoir, composant | relit la grille, retire ce qui n'a pas d'objet | 1 à 2 h | 2. relu |
| 2. Pré-passe (Android) | parcourt les écrans sur l'émulateur, compare l'arbre à la grille, marque les KO certains, lance Accessibility Scanner | — | 1 h | 3. outillé |
| 3. Jouer | tient la grille sous dictée, rattache chaque KO à son composant, note les temps | joue chaque parcours sur son téléphone, dit ce qu'il entend | 30 à 45 min de prise en main des gestes, puis ~10 min par parcours | 4. joué |
| 4. Dépouiller | regroupe les KO par composant partagé, propose gravité et taille de correctif | tranche | 1 h | — |
| 5. Extrapoler | coût par écran, coût d'une passe sur toute l'app | décide de la suite | 15 min | — |

Seconde plateforme : étapes 0, 3 et 4, la grille existe.

Niveaux de preuve : (1) déclaré par le code ; (2) relu dans son contexte ; (3) outillé, arbre de l'app qui tourne ; (4) joué au lecteur d'écran par un humain ; (5) conforme, audit RAAM 1.1 ou EN 301 549 par un auditeur spécialisé, hors de ce chantier.

## Conditions d'arrêt

S'arrêter et demander :

- seul un compte réel permet d'atteindre un écran ;
- une capture ou un arbre d'accessibilité montre des données réelles : supprimer la capture, ne pas la lire ;
- le téléphone est verrouillé ou en veille : attendre l'humain, ne jamais contourner le verrou ;
- l'outillage de l'agent ne marche pas au bout d'une heure : jouer sans lui, et noter ce qui a manqué.

## Écrire le résultat

- La fiche du test : grille remplie, temps réels à côté des estimations, synthèse par composant, extrapolation.
- [journal/STATUS.md](journal/STATUS.md) : statut du test, KO bloquants.
- Une entrée en tête de [journal/JOURNAL.md](journal/JOURNAL.md).
- Les quinze minutes d'INTENT §8.

## Ce que l'agent ne fait pas

- Juger l'usage : ordre de lecture déroutant, nom ambigu, fatigue sur une longue liste. Le testeur le dit.
- Écouter VoiceOver.
- Conclure « accessible ». Un test joué dit ce qui a été entendu sur ce build, ce téléphone, ces parcours.
