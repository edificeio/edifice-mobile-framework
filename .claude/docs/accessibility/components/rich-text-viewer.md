# Correctif : `rich-text-viewer`

> Statut : **commité** (n° 5 ; médias : commit `MediaButton` à part), pas joué sur téléphone — mis à jour le 2026-12-07
>
> Fiche d'un composant partagé. Le pourquoi et les règles sont dans [INTENT.md](../INTENT.md), le patron dans [CORRECTIF.md](../CORRECTIF.md).

## 1. Le composant

`src/framework/components/rich-text-viewer/` : rendu natif d'un contenu riche HTML (corps d'un message, billet de blog…). `utils/parser.ts` découpe le HTML en segments ; `component.tsx` rend chacun :

| Segment | Rendu | Cliquable |
| --- | --- | --- |
| `HTML` (texte, liens) | `EnrichedText` de `react-native-enriched-html` 1.2.0 (vue native : `UITextView` sur iOS, `AppCompatTextView` sur Android) | les liens, par `onLinkPress` → `openUrl` |
| `ATTACHMENTS` | `components/preview/attachment` : `TouchableOpacity`, icône `ui-attachment`, nom (une ligne, coupé au milieu) | oui → `openMedias` |
| `IMAGE` | `components/preview/image` : `TouchableOpacity` autour d'une `Image` | oui → carrousel |
| `VIDEO`, `AUDIO`, `IFRAME` | `components/preview/media` → `MediaButton` (`src/framework/components/media/button`, hors du dossier) | oui |
| `PANE` | `components/pane` : encadré info / question / succès / alerte, icône + contenu | non |
| `TABLE` | `components/table` | non |
| `LATEX` | `components/latex-content` : `EnrichedMarkdownText` de `react-native-enriched-markdown` | non |

Appels (8 fichiers) : `mails/screens/details`, `mails/components/history-button`, `blog/components/blog-post-details`, `comments/components/comments-thread-internal/item`, `communities` (`screens/discussions-details`, `components/announcements/post/details`), `wiki/screens/reader`, `homework/components/HomeworkTaskDetailsScreen`. Le carnet de liaison n'y passe pas (`src/ui/HtmlContentView.tsx`).

Écart `dev/1.17.10` → `feat/navigation` (`git diff -M --stat origin/dev/1.17.10 origin/feat/navigation -- src/framework/components/rich-text-viewer src/framework/components/inputs/rich-text/native-viewer`, 2026-12-07) : dossier **déplacé** en `inputs/rich-text/native-viewer/`, 33 fichiers, 61 lignes ajoutées, 279 retirées. Les aperçus (`preview/attachment`, `preview/image`) sont identiques ; `component.tsx` 13 lignes ; **`utils/parser.ts` 97 lignes** ; **LaTeX retiré** (`latex-content`, `utils/latex-splitter.ts` supprimés). Un correctif qui touche `parser.ts` ou LaTeX se reportera mal.

## 2. Constats (audit du code, pas joué)

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| RTV-1 | **Liens du texte** : sur iOS, la librairie marque les liens par des attributs maison (`EnrichedManualLink`, `EnrichedAutomaticLink`, `ios/styles/LinkStyle.mm`) et non `NSLinkAttributeName` ; VoiceOver lit le paragraphe d'un bloc, sans « lien », sans entrée au rotor « Liens », et le double-tap au centre n'ouvre rien de sûr. Sur Android, `EnrichedTextLinkSpan` hérite d'un span cliquable : le menu « Liens » de TalkBack peut fonctionner, à vérifier | 1.3.1, 2.1.1, 4.1.2 | bloquant (iOS, attendu) | lecture de `node_modules/react-native-enriched-html`, 2026-12-07 |
| RTV-2 | **Pièce jointe** : `TouchableOpacity` sans rôle ; le nom est lu par son texte, mais ni le type ni l'action ; le nom est coupé à une ligne (lu en entier) ; la taille n'est pas dans le HTML (`data-content-type` seul, pas de poids) | 4.1.2, 2.4.4 | majeur | audit |
| RTV-3 | **Image** : `TouchableOpacity` sans nom ni rôle ; l'`alt` du HTML n'est pas relevé par le parseur | 1.1.1, 4.1.2 | bloquant | audit |
| RTV-4 | **Vidéo, audio, contenu intégré** : `MediaButton` (`TouchableOpacity` autour d'une vignette et d'une icône de lecture) sans nom ni rôle | 1.1.1, 4.1.2 | bloquant | audit |
| RTV-5 | **Encadré** : son type (info, question, succès, alerte) n'est porté que par l'icône et la couleur | 1.3.1 | mineur | audit |
| RTV-6 | **Tableau** : pas de sémantique d'en-tête de ligne ou de colonne | 1.3.1 | mineur | audit |
| RTV-7 | **LaTeX** : ce que lit `EnrichedMarkdownText` d'une formule est inconnu ; retiré sur `feat/navigation` | 1.1.1 | à jouer | audit |

## 3. Appels

Aucun appel à modifier : le contenu riche se rend dans le composant. Les 8 écrans en profitent sans changement.

## 4. Le correctif

Validé par Guillaume le 2026-12-07 (approche JS pour les liens). Dans le dossier, sans dépendance ni natif :

1. **Liens (RTV-1)** : sous-composant `components/html-segment`. Un segment `HTML` sans lien est rendu comme avant. Avec des liens (`<a href>` relevés par `utils/accessibility.ts`, `getLinks`, qui réutilise `LINK_TAG_REGEX` et `getAttributes`) : une `View` `accessible` sans style entoure `EnrichedText`, avec pour nom le texte brut du segment (`getPlainText`), une indication « Contient un lien : action disponible. » / « Contient N liens : actions disponibles. », et une action par lien « Ouvrir le lien : <texte> » (URL si le lien n'a pas de texte) qui appelle `openUrl` comme le toucher. Le toucher d'un lien est inchangé. Limite : les liens détectés automatiquement par la librairie (URL nue dans le texte, sans `<a>`) n'ont pas d'action.
2. **Pièce jointe (RTV-2)** : `accessibilityRole="button"`, nom « Pièce jointe <nom>, <type> » (type tiré du `mime` : PDF, image, audio, vidéo, sinon fichier), indication « Ouvre la pièce jointe. ». Taille absente du HTML : pas dite.
3. **Image (RTV-3)** : le parseur relève l'`alt` (`RichContentImage.alt`) ; nom = `alt`, sinon « Image » ; `accessibilityRole="imagebutton"`, indication « Ouvre l'image en plein écran. ».
4. **Médias (RTV-4)** : `MediaButton` ne transmet pas ses props ; corrigé dans le commit suivant (`src/framework/components/media/button`, 3 appels : `preview/media`, `src/framework/util/htmlParser/content.tsx`, `nuggetRenderer.tsx`) : rôle `button`, nom « Vidéo », « Audio » ou « Contenu intégré » (clés nouvelles `mediabutton-video-a11y`, `mediabutton-audio-a11y`, `mediabutton-embedded-a11y`).

Textes lus, clés nouvelles (préfixe `richtextviewer-`) :

| Clé | Texte |
| --- | --- |
| `richtextviewer-openlink-a11y` | Ouvrir le lien : {{text}} |
| `richtextviewer-link-a11yhint` / `richtextviewer-links-a11yhint` | Contient un lien : action disponible. / Contient {{count}} liens : actions disponibles. |
| `richtextviewer-attachment-a11y` | Pièce jointe {{name}}, {{type}} |
| `richtextviewer-filetype-pdf`, `-image`, `-audio`, `-video`, `-file` | PDF, image, audio, vidéo, fichier |
| `richtextviewer-openattachment-a11yhint` | Ouvre la pièce jointe. |
| `richtextviewer-image-a11y` | Image |
| `richtextviewer-openimage-a11yhint` | Ouvre l'image en plein écran. |

Report : `parser.ts` ne change que par deux `export` et le relevé de l'`alt`, lignes identiques sur `feat/navigation` ; le reste est dans des fichiers neufs ou identiques. `cherry-pick` avec renommage vers `inputs/rich-text/native-viewer/`.

## 5. Hors du correctif

- **À jouer en premier** : sur iOS, que VoiceOver s'arrête bien sur la `View` qui entoure le texte (et pas sur le `UITextView` natif à l'intérieur), et que le rotor « Actions » liste les liens. Sinon : poser les props sur `EnrichedText` lui-même, ou correctif natif.
- Toucher un lien au doigt sous VoiceOver (double-tap) : active la `View`, pas le lien ; les liens passent par les actions. À confirmer au téléphone.
- Correctif natif des liens sur iOS (`NSLinkAttributeName`, ou éléments d'accessibilité par lien dans `EnrichedTextView.mm`) : liens natifs au rotor « Liens », « lien » dit. Dépendance et natif : décision à part.
- Nom de pièce jointe redondant quand le nom porte l'extension (« ….pdf, PDF ») : ne pas dire le type si l'extension le dit déjà, à décider au parcours M7.
- RTV-5 (type d'encadré), RTV-6 (en-têtes de tableau) : mineurs, non traités. RTV-7 (LaTeX) : retiré sur `feat/navigation`, non traité.
- Une `View` sans style ajoutée autour d'un segment avec liens : rendu inchangé attendu (le conteneur a un `gap`) ; à vérifier à l'œil dans un tableau.
- `src/ui/HtmlContentView.tsx` (carnet de liaison) : autre moteur, testé au parcours [pieces-jointes-liens.md](../user-journey/pieces-jointes-liens.md).

## 6. Décisions

- 2026-12-07 (Guillaume) : liens par actions d'accessibilité en JS (question ouverte 1, option 1) ; pièce jointe, image et médias dans la foulée, `MediaButton` en commit séparé.
- 2026-12-07 : singulier / pluriel par deux clés choisies dans le code (rule `COMPONENTS` §5), pas par suffixe `_other`.

### Questions ouvertes

Aucune avant l'essai au téléphone.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | 898 erreurs | identique |
| ESLint (dossier `rich-text-viewer`) | 0 | 0 (2 erreurs d'ordre d'imports corrigées) |
| `testID` (`rich-content-attachment`, `rich-content-image`, `rich-content-pane`) | — | inchangés (lignes remises en forme) |
| Extraction des liens et du texte brut (script Node sur un HTML d'exemple, scratchpad) | — | texte du lien, URL si lien vide, entités décodées : OK |
| Diff avec `feat/navigation` | dossier déplacé, `parser.ts` 97 lignes, LaTeX retiré | lignes touchées de `parser.ts` identiques sur `feat/navigation` |
| Parcours M2 (lien dans un message), M7 (pièce jointe), B1 (blog), iOS | KO attendu | pas joué |
| Idem, Android (émulateur Pixel 10 Pro, Android 17, 2026-12-07, compte de recette) | KO attendu | arbre : segment avec lien = un `ViewGroup` focusable dont le nom est le texte entier, URL comprise ; images `ImageButton` « Image » (pas d'`alt` dans ce HTML) ; pièce jointe `Button` « Pièce jointe <nom>.pdf, PDF » ; « Audio », « Vidéo » en `Button`. TalkBack (journal verbeux) : focus sur le segment, texte lu, indication exposée (« Contient un lien : action disponible. »), puis « Actions disponible, utiliser le geste Appuyer avec trois doigts pour l'afficher ». Ouverture du lien par l'action : pas jouée (appui à trois doigts impossible à la souris dans l'émulateur) |

À jouer sur l'iPhone (VoiceOver), sur un message de test qui contient un lien, une pièce jointe et une image : le paragraphe est lu d'un bloc avec « Contient un lien : action disponible. » ; rotor « Actions » → « Ouvrir le lien : … » ouvre le lien ; la pièce jointe dit « Pièce jointe <nom>, PDF, bouton » et s'ouvre ; l'image dit son `alt` ou « Image », et s'ouvre.

## 8. Mesure

Temps passé (agent) : audit ~25 min ; correctif ~45 min (code 20, clés 10 dont un incident sur `fr.json` rattrapé par `git checkout` du fichier, mesure 10, fiche 5). Questions posées : 2 (approche des liens, reste du plan). À apprendre : un composant qui délègue le texte à une vue native (`react-native-enriched-html`) s'audite aussi dans `node_modules` ; insérer des clés dans `fr.json` par script exige une ancre vérifiée et un contrôle du nombre de clés avant / après.
