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

## 2026-12-07 — Organisation en vagues et en parcours (`poc/accessibility`)

- Fait : dossier réorganisé : `components/` (fiches des composants, gabarit), `user-journey/` (gabarit, 5 fiches de parcours issues de la grille du premier test : `messagerie-lire`, `pieces-jointes-liens`, `messagerie-ecrire`, `messagerie-trier`, `connexion`), `journal/` réduit au suivi. `INTENT.md`, `TEST.md`, `CORRECTIF.md`, `STATUS.md`, `README.md`, `later.md` et fiches mis à jour ; liens relatifs vérifiés.
- Décidé (Aurélien) : écrans d'Auth dans le périmètre (Q9), report à la main sur `src/modules/auth/` ; Q12 reportée ; vague 1 sur les composants partagés (`IconButton`, `DefaultButton`, bouton bascule du mot de passe, `toast`, `rich-text-viewer`), puis parcours par parcours.
- Vérifié : rien de joué au lecteur d'écran.
- En suspens : Q12 de [STATUS.md](STATUS.md) ; questions ouvertes des fiches de la vague 1.
- Temps passé : ~30 min (agent).
- Prochaine étape : vague 1, commit 1 (`IconButton`, [components/icon-button.md](../components/icon-button.md)).

## 2026-12-07 — Révision du cadrage après la demande d'une utilisatrice (`poc/accessibility`)

- Fait : contexte intégré (SUPPORT-5716 : utilisatrice malvoyante, VoiceOver sur iPhone ; messagerie, pièces jointes du blog et du carnet de liaison, liens ; échanges PM et Guillaume). `INTENT.md` (pourquoi, branches, périmètre, terminé quand), `TEST.md` (iOS d'abord, appel avec l'utilisatrice), `CORRECTIF.md` (écrans de la messagerie, section « Reporter »), `STATUS.md`, fiche du test (parcours M7, B1, C1), `later.md` (vibrations), fiches `default-button` et `icon-button` mis à jour.
- Décidé (Aurélien) : Q1 à Q8, Q10, Q11 ([STATUS.md](STATUS.md), « Décisions ») ; on n'attend plus la migration ; correctifs pour la version qui suit 1.17.10 (en RC), tout sur `poc/accessibility`, un commit par sujet, report sur `feat/navigation` dès relecture ; écrans de la messagerie et `rich-text-viewer` dans le premier lot ; suffixe `-a11y`.
- Vérifié (`origin/dev/1.17.10` contre `origin/feat/navigation`, 07/12) : `mails` non basculé, 24 fichiers d'écart surtout d'imports ; `rich-text-viewer` (6 modules dont `mails` et `blog`) déplacé en `inputs/rich-text/native-viewer` ; le carnet de liaison rend son contenu par `src/ui/HtmlContentView.tsx` (5 lignes d'écart) ; `dev/1.17.10` est en `1.17.10-rc.2`. Rien n'a été joué au lecteur d'écran.
- En suspens : Q9 (écrans d'Auth) et Q12 (branche et gel de la version suivante) de [STATUS.md](STATUS.md).
- Temps passé : ~1 h (agent).
- Prochaine étape : préparer l'appel avec l'utilisatrice et le test ([TEST.md](../TEST.md), étapes 0 et 1).

## 2026-12-07 — Ouverture du chantier (`poc/accessibility`)

- Fait : branche `poc/accessibility` créée sur `dev/1.17.10` (`e143ef1ab`), sans commit propre. Audit des boutons partagés par le skill `accessibilite-mobile` (mode `audit`, sur `feat/navigation`) : 16 constats, dont 2 bloquants (`IconButton` sans nom sur ses 30 appels cliquables ; `DefaultButton` sans texte, dont les 8 boutons de la barre d'actions de la messagerie). Dossier de chantier écrit (`.claude/docs/accessibility/`, sur le modèle de `migrate-module`) : intention, patrons du test et du correctif, état, fiches des 4 composants du PoC, fiche du premier test (Auth et messagerie, 14 parcours).
- Décidé : le test au lecteur d'écran se fait avant les correctifs, sur un build de `dev/1.17.10` ; les correctifs passent par les composants identiques sur les deux branches, jamais par les écrans d'Auth et de la messagerie. Proposé, à valider dans la revue des PR : label optionnel et avertissement en développement pendant la migration.
- Vérifié (relecture de `dev/1.17.10`) : l'œil de la connexion est le bouton bascule de `inputs/text` (via `inputs/password`), pas `passwordInput.tsx` ; `inputs/password` force `autoComplete="off"` ; l'erreur d'identifiants est un texte sur place (`login-error`), pas un toast ; `inputs/text`, `inputs/password` et `buttons/icon` sont identiques sur `feat/navigation` (`de8ca7a56`). Rien n'a été joué au lecteur d'écran.
- En suspens : Q1 à Q7 de [STATUS.md](STATUS.md).
- Prochaine étape : préparer le test ([TEST.md](../TEST.md), étapes 0 et 1) dès que Q2, Q3 et Q6 sont tranchées.
