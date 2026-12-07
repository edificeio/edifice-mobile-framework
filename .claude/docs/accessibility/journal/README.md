# Accessibilité : suivi du chantier

Suivi du chantier accessibilité, en commençant par le PoC (`poc/accessibility`). **À lire en premier : [INTENT.md](../INTENT.md).**

Ce dossier est la **mémoire partagée entre les sessions** (humaines ou agent) : une session qui reprend le sujet doit savoir où on en est sans relire l'historique git. Il suit le modèle du journal de migration (`.claude/skills/migrate-module/journal/`, sur `feat/navigation`).

Il est propre à ce dépôt : il ne va **pas** dans le toolkit (`edifice-claude-tooling`). `/copy-claude-toolkit` copie le toolkit dans `.claude/` sans rien supprimer, mais écraserait un fichier du même nom ; ce qui vaut pour toute l'équipe (règles, conventions, skill) remonte dans le toolkit, l'état du chantier reste ici.

**Versionner** : `.gitignore` ignore `.claude/` (le toolkit y est copié en local). Ce dossier s'ajoute donc de force, comme `.claude/skills/migrate-module/` sur `feat/navigation` : `git add -f .claude/docs/accessibility`. Un fichier déjà suivi l'est ensuite normalement ; **un fichier nouveau** (fiche de composant ou de parcours) demande à nouveau `-f`, sinon il n'apparaît pas dans `git status`.

## Fichiers

Règles, à la racine du dossier :

| Fichier | Contenu |
| --- | --- |
| [INTENT.md](../INTENT.md) | pourquoi, périmètre du PoC, deux activités (tester, corriger), deux temps (vague 1, parcours), règles de conduite, définition de « terminé » |
| [TEST.md](../TEST.md) | patron d'un test au lecteur d'écran : préparation, appel avec l'utilisatrice, outillage, étapes, conditions d'arrêt, mesure |
| [CORRECTIF.md](../CORRECTIF.md) | patron d'un correctif (composant ou écran) : base, gestes, conditions d'arrêt, vérification, commit, report sur `feat/navigation` |

Fiches :

| Dossier | Contenu | Gabarit |
| --- | --- | --- |
| [components/](../components/) | une fiche par composant partagé : constats, appels, correctif, vérification | [components/\_template.md](../components/_template.md) |
| [user-journey/](../user-journey/) | une fiche par parcours utilisateur : grille du test avant et après, correctifs d'écran | [user-journey/\_template.md](../user-journey/_template.md) |

Suivi, dans ce dossier (`journal/`) :

| Fichier | Contenu |
| --- | --- |
| [STATUS.md](STATUS.md) | tableau de bord : vague 1, parcours, conditions des tests, modules, décisions, questions ouvertes, prochaines étapes |
| [JOURNAL.md](JOURNAL.md) | journal daté des sessions (ajout en tête, jamais réécrit) |
| [later.md](later.md) | plus tard : sujets reportés et pourquoi |

Prompts d'agent, dans [prompts/](../prompts/) : [vague-1.md](../prompts/vague-1.md), vague 1 sur les composants partagés, lancé par Guillaume.

## Protocole d'une session

- Tester un parcours : [TEST.md](../TEST.md), fiche `user-journey/<parcours>.md`.
- Corriger un composant : [CORRECTIF.md](../CORRECTIF.md), fiche `components/<composant>.md` ; `/accessibilite-mobile corriger <chemin du composant>`.
- Corriger un écran : [CORRECTIF.md](../CORRECTIF.md), §3 de la fiche du parcours.
- Relire une PR : `/accessibilite-mobile revue`.

**En début de session**

1. Lire [STATUS.md](STATUS.md) et [later.md](later.md) (ce qu'il ne faut pas démarrer), puis les 2-3 dernières entrées de [JOURNAL.md](JOURNAL.md).
2. Lire la fiche concernée. Ses « Décisions » sont acquises : ne pas les rediscuter sans raison nouvelle. Ses « Questions ouvertes » se tranchent **avec le développeur**.
3. Vérifier que les fichiers et symboles cités existent toujours sur la branche courante (les fiches vieillissent). Relire l'état de la migration (`.claude/skills/migrate-module/journal/SUIVI.md` sur `feat/navigation`) avant de toucher un fichier d'un module.

**En fin de session** (même interrompue)

1. **Une** entrée en tête de [JOURNAL.md](JOURNAL.md) : fait, décidé, vérifié, en suspens, temps passé, prochaine étape.
2. La ligne concernée de [STATUS.md](STATUS.md) et la fiche (statut, vérification, mesure).
3. Les quinze minutes d'[INTENT.md](../INTENT.md) §8.

## Conventions de rédaction

- Français, phrases courtes. Dates absolues (`2026-12-07`).
- Chemins depuis la racine du dépôt ; préciser la branche quand le chemin diffère (`src/framework/modules/auth/` sur `dev/1.17.10`, `src/modules/auth/` sur `feat/navigation`).
- Une fiche décrit l'état et les décisions, pas le code ligne à ligne.
- Jamais « accessible » ni « conforme » : « joué OK sur <téléphone> », « pas joué ».
- Statuts d'un composant : `à faire` · `en cours` · `commité` · `reporté sur feat/navigation` · `joué sur téléphone`. Statuts d'un parcours : `à préparer` · `prêt` · `joué avant` · `corrigé` · `joué après (iOS)` · `joué après (Android)`.
