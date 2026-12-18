import React from 'react';

import { runResourceIntents, useUserAvailableModules } from '~/app/module-toolkit';
import { type RootNavigation, useNavigation } from '~/app/navigation-new';
import toast from '~/framework/components/toast';
import { openUrl } from '~/framework/util/linking';
import type { MediaCarouselParams } from '~/modules/media/screens/carousel/screen';
import { isFileMedia, isResourceMedia, type Media, MediaType, type ResourceMedia } from '~/modules/media/types';
import { toURISource } from '~/modules/media/util';

/**
 * The functions that open medias, with the navigation of the screen that calls the hook:
 * - `openCarousel`: the carousel on the files given;
 * - `openPdf`: a pdf in the carousel, which is the reader of the app;
 * - `openResource`: a resource with the intents of the modules the user can use (`intents.resource` of its `resourceType`): the
 *   screens of the first one that gives some (mode `'navigate'`) are pushed in the current tab, the modals left first (`pushInTab`:
 *   from a modal too, the resource opens in the tab under it); else in the browser;
 * - `openMedias`: the one of the medias that was touched, the way its type needs: the files in the carousel (with the other files of the
 *   list, the touched one first), a resource with `openResource`, anything else in the browser;
 * - `openMedia`: the same for a single media.
 * They keep the same reference as long as the navigation and the modules available for the user do.
 */
export const useOpenMedia = () => {
  const navigation = useNavigation<RootNavigation>();
  const modules = useUserAvailableModules();

  return React.useMemo(() => {
    const openCarousel = (params: MediaCarouselParams) => {
      navigation.navigate('media/carousel', params);
    };

    const openPdf = ({ src, title }: { src: string; title?: string }) => {
      openCarousel({ media: [{ mime: 'application/pdf', src, type: MediaType.ATTACHMENT }], startIndex: 0, title });
    };

    const openInBrowser = (media: Media) => {
      const url = toURISource(media.src).uri;
      if (url) {
        openUrl(url);
      } else {
        toast.showError();
      }
    };

    const openResource = (media: ResourceMedia) => {
      const result = runResourceIntents(modules, media, 'navigate');
      if (result) {
        navigation.pushInTab(result.routes);
      } else {
        openInBrowser(media);
      }
    };

    const openMedias = (medias: Media[], index = 0, opts?: { title?: string }) => {
      const media = medias[index];
      if (!media) {
        toast.showError();
        return;
      }
      if (isFileMedia(media)) {
        const files = medias.filter(isFileMedia);
        openCarousel({ media: files, startIndex: Math.max(files.indexOf(media), 0), title: opts?.title });
        return;
      }
      if (isResourceMedia(media)) {
        openResource(media);
      } else {
        openInBrowser(media);
      }
    };

    const openMedia = (media: Media, opts?: Parameters<typeof openMedias>[2]) => openMedias([media], 0, opts);

    return { openCarousel, openMedia, openMedias, openPdf, openResource };
  }, [modules, navigation]);
};
