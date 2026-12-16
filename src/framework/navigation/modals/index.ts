/**
 * Modals screens available globally
 */
import { ParamListBase } from '@react-navigation/native';

import { MultimediaCarouselNavParams } from '~/framework/components/carousel-multimedia/openCarousel';

// import type { ICarouselNavParams } from '~/framework/components/carousel/screen';
import type { H5PViewerNavParams } from '~/framework/components/media/h5p-viewer/types';
import type { MediaPlayerParams } from '~/framework/components/media/player/types';
import type { DownloadModalNavParams } from '~/framework/components/modals/download/types';
import type { FileImportScreenProps } from '~/framework/components/rich-text/editor/file-import';
import type { RichEditorFormReduxNavParams } from '~/framework/components/rich-text/editor/form/types';
import { AudienceReactionsScreenNavParams } from '~/framework/modules/audience/screens/reactions/types';
import { AudienceViewsScreenNavParams } from '~/framework/modules/audience/screens/views/types';
import { AttachmentsImportScreenProps } from '~/framework/modules/mails/components/attachments/modal-import';
import { SplashadsScreenNavParams } from '~/framework/modules/splashads/screen/types';

export enum ModalsRouteNames {
  AttachmentsImport = 'attachments-import',
  AudienceReactions = 'audience-reactions',
  AudienceViews = 'audience-views',
  Carousel = 'carousel',
  CarouselMultimedia = 'carousel-multimedia',
  Download = 'download',
  FileImport = 'file-import',
  H5PViewer = 'h5p-viewer',
  Infos = 'infos',
  Log = 'log',
  MediaPlayer = 'media-player',
  Network = 'network',
  Pdf = 'pdf',
  RichTextEditor = 'rich-editor',
  SplashAds = 'splashads',
  FavoritesManagement = 'favorites-management',
  FavoritesReorder = 'favorites-reorder',
  NotificationFilters = 'notification-filters',
}

export interface IModalsNavigationParams extends ParamListBase {
  [ModalsRouteNames.Pdf]: { title: string; src?: string };
  // [ModalsRouteNames.Carousel]: ICarouselNavParams;
  [ModalsRouteNames.CarouselMultimedia]: MultimediaCarouselNavParams;
  [ModalsRouteNames.Download]: DownloadModalNavParams;
  [ModalsRouteNames.MediaPlayer]: MediaPlayerParams;
  [ModalsRouteNames.AudienceReactions]: AudienceReactionsScreenNavParams;
  [ModalsRouteNames.AudienceViews]: AudienceViewsScreenNavParams;
  [ModalsRouteNames.FileImport]: FileImportScreenProps.NavParams;
  [ModalsRouteNames.H5PViewer]: H5PViewerNavParams;
  [ModalsRouteNames.AttachmentsImport]: AttachmentsImportScreenProps.NavParams;
  [ModalsRouteNames.RichTextEditor]: RichEditorFormReduxNavParams;
  [ModalsRouteNames.SplashAds]: SplashadsScreenNavParams;
  [ModalsRouteNames.FavoritesManagement]: undefined;
  [ModalsRouteNames.FavoritesReorder]: undefined;
  [ModalsRouteNames.NotificationFilters]: undefined;
}
