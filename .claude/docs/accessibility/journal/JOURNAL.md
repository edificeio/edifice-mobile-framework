# Journal des sessions

Entrées les plus récentes **en tête**. Une entrée par session, même courte. Format :

```
## AAAA-MM-JJ — <sujet> (<branche>)
- Fait :
- Décidé :
- Vérifié :
- En suspens :
- Temps passé :
- Prochaine étape :
```

---

## 2026-12-07 — Ouverture du chantier (`poc/accessibility`)

- Fait : branche `poc/accessibility` créée sur `dev/1.17.10` (`e143ef1ab`), sans commit propre. Audit des boutons partagés par le skill `accessibilite-mobile` (mode `audit`, sur `feat/navigation`) : 16 constats, dont 2 bloquants (`IconButton` sans nom sur ses 30 appels cliquables ; `DefaultButton` sans texte, dont les 8 boutons de la barre d'actions de la messagerie). Dossier de chantier écrit (`.claude/docs/accessibility/`, sur le modèle de `migrate-module`) : intention, patrons du test et du correctif, état, fiches des 4 composants du PoC, fiche du premier test (Auth et messagerie, 14 parcours).
- Décidé : le test au lecteur d'écran se fait avant les correctifs, sur un build de `dev/1.17.10` ; les correctifs passent par les composants identiques sur les deux branches, jamais par les écrans d'Auth et de la messagerie. Proposé, à valider dans la revue des PR : label optionnel et avertissement en développement pendant la migration.
- Vérifié (relecture de `dev/1.17.10`) : l'œil de la connexion est le bouton bascule de `inputs/text` (via `inputs/password`), pas `passwordInput.tsx` ; `inputs/password` force `autoComplete="off"` ; l'erreur d'identifiants est un texte sur place (`login-error`), pas un toast ; `inputs/text`, `inputs/password` et `buttons/icon` sont identiques sur `feat/navigation` (`de8ca7a56`). Rien n'a été joué au lecteur d'écran.
- En suspens : Q1 à Q7 de [STATUS.md](STATUS.md).
- Prochaine étape : préparer le test ([TEST.md](../TEST.md), étapes 0 et 1) dès que Q2, Q3 et Q6 sont tranchées.
