# Migration : `media`

> Statut : **fait** (2026-10-29), `basculé, sans test` dans le suivi depuis le 2026-12-07 (carrousel : en-tête masqué par `headerLeftActions()` / `headerRightActions()` vides au lieu de `headerLeft` écrit à la main), façades encore présentes ; écran `file-import` ajouté le 2026-12-07 (§5, pas testé dans l'app) — mis à jour le 2026-12-07

## 1. Périmètre

Affichage et ouverture des médias : carrousel, lecteur PDF, téléchargement, images / vidéos / audio signés. `src/framework/modules/media` + `carousel` + `download` → `src/modules/media` (`CoreModule`, modales `media/carousel` en `fullScreenModal` et `media/download` en `transparentModal`). Depuis le 2026-12-07, l'import d'images de l'appareil : `src/framework/components/inputs/rich-text/file-import/` → modale `media/file-import` (§5), et `computeVideoThumbnail` (url de la miniature d'une vidéo de l'Espace documentaire), remonté de `workspace/util.ts` dans `media/util.ts` (importé par `htmlParser` et `rich-text/native-viewer`). Le 2026-12-07 aussi, l'ancien lecteur `PDFReader` (`src/framework/components/pdf/pdf-reader.tsx`, modale globale `ModalsRouteNames.Pdf`, plus joignable) est supprimé : ses appelants (`user/legal-notice`, `SingleMediaCard`) passent à `useOpenMedia().openPdf` (le carrousel est le lecteur PDF), comme `auth`. Le 2026-12-08, `src/framework/components/media/` (`MediaButton`, aperçu d'un audio, d'une vidéo ou d'un iframe, et `MediaIcon`, son icône) → `src/modules/media/components/button/` : `MediaButton` exporté par `~/modules/media/components`, `MediaIcon` interne ; ses importeurs (`htmlParser/content.tsx`, `htmlParser/nuggetRenderer.tsx`, `rich-text/native-viewer`) rebranchés, sans façade.

## 2. Ce qui est en place

- **Signature bas niveau** : composants ponts aux mêmes noms que les natifs (`Image`, `FastImage`, `Video`, `Pdf`) dans `src/modules/media/components` (avec `MediaGrid` et `MediaButton`, depuis le 2026-12-08 : son poster passe par le pont `Image`), props `account?` et `signed?: false`. Hors composant : `useSignedSource` / `signSource` / `resolveUrl` (`src/modules/media/source.ts`). La signature compare les **origines** (l'ancien `startsWith` fuyait des jetons).
- **ESLint** : dans `src/modules/**` (sauf `media`), importer `FastImage`, `react-native-video` ou `react-native-pdf` est une erreur.
- **Ouvrir un média** : `useOpenMedia()` → `openCarousel`, `openPdf({ src, title })`, `openResource(media)` (par les `intents.resource` de son `resourceType`, sinon navigateur), `openMedia(s)`.
- **Affichage** : `useMediaDisplay` (icône, vignette) ; `useResourceDisplay` (+ couleurs / icône de l'app, par `useEntApp` du nouveau `myapps`, depuis le 2026-11-06).
- **Stockage** : date de l'alerte de confidentialité dans `Storage.device({ namespace: 'media' })`, clé `privacyAlertDate` ; la migration copie l'ancienne clé `privacyAlert` sans la supprimer (rétrocompatibilité).

## 3. Reste à faire

| Sujet                                       | Bloqué par         | Détail                                                                                                                             |
| ------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Supprimer `framework/util/media-deprecated` | —                  | **À supprimer entièrement** : ses importeurs passent aux composants de `src/modules/media`.                                     |
| Façades                                     | consommateurs      | `framework/modules/media/{index,types,mime,components/*,hooks}`, shim `framework/components/carousel-multimedia/openCarousel.tsx`. |

## 4. Décisions clés

- Pas de pont WebView (le `queryParamToken` connecte ; l'éditeur riche construit son propre HTML).
- La signature utilise le compte **connecté** (`getActiveAccount`, requirements compris).
- `openPdf` est un raccourci vers le carrousel (le carrousel est le lecteur PDF).
- Le barrel `hooks/index.ts` n'exporte **pas** `resource-display` (il charge les hooks de `myapps`, donc son store Redux et l'i18n).

## 5. Assainissement : écran `file-import` (2026-12-07)

Écran déplacé et assaini en une fois (`/sanitize-module`, règles du skill appliquées à un seul écran), à la demande du développeur. Il vient de l'ancienne modale globale `ModalsRouteNames.FileImport` (`src/framework/components/inputs/rich-text/file-import/`), ouverte par `RichEditorForm` (`rich-text/form`). Cette route n'existait plus dans la nouvelle navigation : ajouter une photo dans l'éditeur riche (`blog`, déjà basculé) ne faisait rien.

**Fait** (non commité) :

- Framework, à part : `handlers` de `navigateAsync` (`src/app/navigation-new/types.ts`, `hooks/promise.ts`) : fonctions données par l'écran qui ouvre, gardées hors des params avec la promesse, lues par `useScreenPromise(route).handlers`. Typées des deux côtés : `ScreenPromiseParams<Params, Result, Handlers>` ; l'argument est obligatoire dès qu'un handler l'est ; un écran avec handlers ne s'ouvre que par `navigateAsync` (`screenPromiseId` obligatoire, un `navigate` ne compile pas). Doc : ARCHITECTURE, [framework.md](../framework.md) (« Signaux connus »).
- Écran : `src/modules/media/screens/file-import/` (`screen.tsx`, `styles.ts`, `types.ts`), route `media/file-import`, `MediaFileImportScreen`, `defineModal` en `modal` (la présentation qui s'appliquait : l'option de l'écran l'emportait sur le `fullScreenModal` du groupe). Ouvert par `navigateAsync('media/file-import', { source, uploadParams }, { uploadFile })`, il rend `UploadedFile[]` au lieu d'appeler `onImportResult`.
- Sujets : `connect` (`withSession` au lieu de `getSession()`, plus d'`EmptyContentScreen`) ; `ui` (`useConfirmRemove`, en-tête par `useLayoutEffect` + `headerRightActions`, `testID` `media-file-import-validate` ajouté, titre par `setOptions({ title })`) ; `dette` (`PageView` retiré, pont `Image` de `media` avec `signed={false}` pour le fichier local, params morts `files` et `redirectTo` retirés, échec de `discardUploadedFiles` à la sortie journalisé, minuteur du sélecteur annulé au démontage, style orphelin `addFilesResultsTitle` retiré) ; `styles` (styles en ligne vers `styles.ts`, styles de navigation dans l'écran) ; `performance` (`useCallback`, `extraData` de la liste, constantes hors du composant) ; `erreurs` (3 TS18047 par `?.toString()`).
- Types `UploadStatus`, `UploadedFile` dans `screens/file-import/types.ts` (le type interne `UploadFile` reste dans l'écran) ; `rich-text/form` les importe de là.
- Supprimés : `rich-text/file-import/`, `ModalsRouteNames.FileImport` et son entrée dans l'ancien navigateur des modales.

**Décisions** (développeur, 2026-12-07) :

1. Une seule PR pour le déplacement, la bascule et l'assainissement : l'ancien écran était déjà injoignable.
2. `onUploadFile` (envoi Carbonio des images en ligne de `mails`) : pas de fonction dans les params, mais un `handlers` de `navigateAsync`, type-safe des deux côtés (l'écran reçoit ses handlers à coup sûr, l'appelant doit donner ceux qui sont obligatoires).
3. En-tête identique : transparent et flouté (`transparentHeaderOptions` + `headerBlurEffect: 'regular'`), liste décalée de la hauteur de l'en-tête.
4. Bug « Réessayer » corrigé (validé le 2026-12-07) : `retryFile` appelle `uploadFile` sans passer le fichier à `PENDING` avant (`uploadFile` sautait un fichier déjà `PENDING` : la ligne gardait son indicateur, sans envoi). Changement visible : un fichier en erreur se renvoie. `tsc` identique par fichier, ESLint du dossier sans erreur.

**Vérifié** : `tsc` 683 → 678, aucune erreur nouvelle par fichier (3 TS18047 déplacées puis corrigées, 2 TS2769 de `rich-text/form` en moins) ; typage des handlers contrôlé par un fichier temporaire (`@ts-expect-error` : handler mal typé, `navigate` simple, handlers donnés à un écran qui n'en déclare pas), supprimé ensuite ; ESLint des dossiers touchés 18 → 14 (tous antérieurs, aucun dans les fichiers nouveaux) ; `yarn lint-all` 1 897 → 1 893 ; Jest 601 / 601 (`media/source.test.ts` échouait déjà) ; `migration-status --check` passe. **Pas testé dans l'app.**

**Recette** (iOS et Android) : `blog` → nouveau billet → éditeur → photo :

1. « Prendre une photo » puis « Choisir dans la galerie » (plusieurs images) : la modale s'ouvre, le sélecteur s'ouvre ~350 ms après, une ligne par fichier, indicateur puis coche, vignette une fois envoyé.
2. Bouton « Ajouter (n) » désactivé tant qu'un envoi est en cours ou en erreur ; indicateur dans l'en-tête pendant les envois ; titre avec le nombre de fichiers.
3. Valider : les images sont insérées dans l'éditeur.
4. Fermer (croix ou geste) après un envoi : confirmation ; « Quitter » met les fichiers envoyés à la corbeille de l'Espace documentaire.
5. Annuler le sélecteur : la modale se ferme sans confirmation.
6. Supprimer une ligne : confirmation, le fichier est retiré (et mis à la corbeille s'il était envoyé).
7. Un envoi en erreur (ex. réseau coupé, ou fichier trop gros) : message sous le nom, « Réessayer » relance l'envoi (indicateur, puis coche ou erreur).

**Noté, non traité** :

- Valeurs en dur gardées (pas d'équivalent exact) : `h22` (`height: 22`), `size={36}` des placeholders, `getScaleWidth(36)`.
- `setTimeout` avant le sélecteur (350 ms) et avant l'ouverture de la modale dans `rich-text/form` (500 ms) : enchaînements à faire par la navigation (CONVENTIONS « UI »).
- Les fichiers sont des objets mutés en place, avec un compteur pour rafraîchir la vue : un état de liste immuable serait plus simple.
