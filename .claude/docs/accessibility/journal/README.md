# Accessibilité : journal

Suivi du chantier accessibilité, en commençant par le PoC (`poc/accessibility`). **À lire en premier : [INTENT.md](../INTENT.md).**

Ce dossier est la **mémoire partagée entre les sessions** (humaines ou agent) : une session qui reprend le sujet doit savoir où on en est sans relire l'historique git. Il suit le modèle du journal de migration (`.claude/skills/migrate-module/journal/`, sur `feat/navigation`).

Il est propre à ce dépôt : il ne va **pas** dans le toolkit (`edifice-claude-tooling`). `/copy-claude-toolkit` copie le toolkit dans `.claude/` sans rien supprimer, mais écraserait un fichier du même nom ; ce qui vaut pour toute l'équipe (règles, conventions, skill) remonte dans le toolkit, l'état du chantier reste ici.

**Versionner** : `.gitignore` ignore `.claude/` (le toolkit y est copié en local). Ce dossier s'ajoute donc de force, comme `.claude/skills/migrate-module/` sur `feat/navigation` : `git add -f .claude/docs/accessibility`. Un fichier déjà suivi l'est ensuite normalement ; **un fichier nouveau** (fiche, test) demande à nouveau `-f`, sinon il n'apparaît pas dans `git status`.

## Fichiers

Règles, à la racine du dossier :

| Fichier | Contenu |
| --- | --- |
| [INTENT.md](../INTENT.md) | pourquoi, périmètre du PoC, deux activités (tester, corriger), règles de conduite, définition de « terminé » |
| [TEST.md](../TEST.md) | patron d'un test au lecteur d'écran : préparation, outillage, étapes, conditions d'arrêt, mesure |
| [CORRECTIF.md](../CORRECTIF.md) | patron d'un correctif de composant partagé : base, gestes, conditions d'arrêt, vérification |

Suivi, dans ce dossier :

| Fichier | Contenu |
| --- | --- |
| [STATUS.md](STATUS.md) | tableau de bord : composants, tests, modules, questions ouvertes, prochaines étapes |
| [JOURNAL.md](JOURNAL.md) | journal daté des sessions (ajout en tête, jamais réécrit) |
| [later.md](later.md) | plus tard : sujets reportés et pourquoi |
| [\_template-composant.md](_template-composant.md) | gabarit de la fiche d'un composant corrigé |
| [\_template-test.md](_template-test.md) | gabarit de la fiche d'un test au lecteur d'écran |
| [test-auth-messagerie.md](test-auth-messagerie.md) | test de l'authentification et de la messagerie (premier test) |
| [icon-button.md](icon-button.md) | `IconButton` (PR 1) |
| [default-button.md](default-button.md) | `DefaultButton` et la famille qui en hérite (PR 2) |
| [password-toggle.md](password-toggle.md) | bouton afficher / masquer du mot de passe, `inputs/text` et `inputs/password` (PR 3) |
| [toast.md](toast.md) | `toast` (PR 4) |

## Protocole d'une session

- Tester : [TEST.md](../TEST.md), fiche `test-<périmètre>.md`.
- Corriger : [CORRECTIF.md](../CORRECTIF.md), fiche `<composant>.md` ; `/accessibilite-mobile corriger <chemin du composant>`.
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
- Statuts d'un composant : `à faire` · `en cours` · `PR ouverte` · `mergé` · `joué sur téléphone`. Statuts d'un test : `à préparer` · `prêt` · `joué (Android)` · `joué (iOS)` · `dépouillé`.
