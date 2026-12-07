# Parcours : ouvrir une pièce jointe ou un lien

> Statut : **à préparer** — mis à jour le 2026-12-07
>
> Fiche d'un parcours utilisateur ([\_template.md](_template.md)). Protocole du test : [TEST.md](../TEST.md) ; du correctif : [CORRECTIF.md](../CORRECTIF.md) ; conditions communes : [journal/STATUS.md](../journal/STATUS.md). Prévisions issues de l'audit des boutons partagés et d'une relecture de `dev/1.17.10` du 2026-12-07 ; les « ? » se complètent à l'étape 1 de TEST.md.

## 1. Le parcours

Ouvrir une pièce jointe ou un lien reçus dans un message, un billet de blog ou un mot du carnet de liaison, puis revenir. Signalé explicitement par l'utilisatrice (SUPPORT-5716).

Rendu : `src/framework/components/rich-text-viewer/` (messagerie, blog, et 4 autres modules ; déplacé en `inputs/rich-text/native-viewer/` sur `feat/navigation`) ; pièces jointes de la messagerie : `src/framework/modules/mails/components/attachments/` ; carnet de liaison : `src/ui/HtmlContentView.tsx` (`dev/1.17.10`). Données de recette : un message avec un lien et une pièce jointe PDF ; un billet de blog avec pièce jointe et lien ; un mot du carnet de liaison avec pièce jointe.

## 2. Grille

| # | Étape | Attendu (annonce) | Prévu par le code | Avant (iOS / Android) | Après (iOS / Android) | Gravité | Corrigé par |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M7 | Lien dans un message reçu : l'atteindre, l'ouvrir, revenir | « <texte du lien>, lien » ; ouverture et retour possibles au lecteur | ? ; liens rendus par `rich-text-viewer`, aucune prop d'accessibilité dans le dossier | | | | `rich-text-viewer` (fiche à créer) |
| M8 | Pièce jointe d'un message reçu : l'atteindre, l'ouvrir, la fermer | un arrêt : nom, type, taille, action ; visionneuse lisible ; fermeture nommée | ? ; `mails/components/attachments/attachment` | | | | §3 |
| B1 | Billet de blog (`blog/screens/blog-post-details`) : lire, atteindre une pièce jointe et un lien, les ouvrir | pièce jointe en un arrêt (nom, type, action) ; lien dit lien | ? ; `rich-text-viewer`, `preview/attachment` | | | | `rich-text-viewer` |
| C1 | Carnet de liaison (`schoolbook`) : lire un mot, ouvrir sa pièce jointe, accuser réception | idem B1 ; accusé de réception nommé et confirmé | ? ; rendu par `src/ui/HtmlContentView.tsx` | | | | `HtmlContentView`, si l'appel en confirme l'usage |

## 3. Correctifs d'écran

À établir à l'étape 1. `rich-text-viewer` est en vague 1 (composant partagé) ; `HtmlContentView` et les écrans du carnet de liaison selon l'appel avec l'utilisatrice ([journal/STATUS.md](../journal/STATUS.md), Q8). La visionneuse de fichiers (PDF, image) ouverte par une pièce jointe est à identifier au test : composant de l'app ou visionneuse du système.

## 4. Décisions

Aucune.

### Questions ouvertes

Aucune.

## 5. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint (écrans touchés) | | |
| `testID` (seulement des ajouts) | — | |
| Report sur `feat/navigation` (commit, PR) | — | |

## 6. Temps et apprentissages

| Étape ([TEST.md](../TEST.md)) | Estimé | Réel |
| --- | --- | --- |
| Préparer (audit des écrans) | 30 min | |
| Pré-passe outillée | 20 min | |
| Jouer avant | ~10 min par étape | |
| Corriger les écrans | à estimer après « jouer avant » | |
| Jouer après | ~10 min par étape | |

À écrire.
