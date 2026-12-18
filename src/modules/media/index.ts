/**
 * Media module
 * Shows the medias (images, videos, audios, pdf...) the user opens: the carousel is the viewer of the app, and the reader of pdf.
 * It imports the images of the device too (`media/file-import`, for the rich text editor).
 * It also holds what any module that shows medias needs: the model (`types`, `mime`, `util`), the components (`Image`, `FastImage`,
 * `Video`, `Pdf`, `MediaGrid`), which sign their sources by themselves (see `source.ts`), and the hooks (`useOpenMedia`...).
 * To open medias, use `useOpenMedia`.
 */

import { CoreModule } from '~/app/module-toolkit';

import MediaCarouselScreen from './screens/carousel/screen';
import MediaDownloadScreen from './screens/download/screen';
import MediaFileImportScreen from './screens/file-import/screen';
import { mediaStorage } from './storage';

export default new CoreModule({
  modals: {
    'media/carousel': MediaCarouselScreen,
    'media/download': MediaDownloadScreen,
    'media/file-import': MediaFileImportScreen,
  },
  name: 'media',
  scope: ['workspace'], // ensure that all ent-hosted documents are loadable.
  storages: [mediaStorage],
});
