import * as React from 'react';

import CarouselScreen from '~/framework/components/carousel';
import MultimediaCarousel, { CarouselMultimediaNavBar } from '~/framework/components/carousel-multimedia/';
// eslint-disable-next-line import/order
import { computeNavBar as CarouselNavBar } from '~/framework/components/carousel/screen';
import H5PViewerScreen, { H5PViewerScreenOptions } from '~/framework/components/media/h5p-viewer';
import MediaPlayer from '~/framework/components/media/player';
import DownloadModal from '~/framework/components/modals/download/component';
import { computeNavBar as PDFNavBar, PDFReader } from '~/framework/components/pdf/pdf-reader';
import FileImportScreen, { computeNavBar as FileAddNavBar } from '~/framework/components/rich-text/editor/file-import';
import AudienceReactionsScreen, { computeNavBar as audienceReactionsNavBar } from '~/framework/modules/audience/screens/reactions';
import AudienceViewsScreen, { computeNavBar as audienceViewsNavBar } from '~/framework/modules/audience/screens/views';
import { infosNavBar, InfosScreen, logNavBar, LogScreen, networkNavBar, NetworkScreen } from '~/framework/modules/debug';
import { NotificationFiltersScreen, NotificationFiltersScreenOptions } from '~/framework/modules/home/screens/notification-filters';
import AttachmentsImportScreen, {
  computeNavBar as AttachmentsImportAddNavBar,
} from '~/framework/modules/mails/components/attachments/modal-import';
import {
  computeNavBar as ManageFavoritesAddNavbar,
  ManageFavoritesModalScreen,
} from '~/framework/modules/myapps/components/manage-favorite-modal';
import MyAppsFavoritesReorderScreen, {
  computeNavBar as MyAppsFavoritesReorderNavBar,
} from '~/framework/modules/myapps/screens/favorites-reorder';
import SplashadsScreen, { computeNavBar as SplashadsNavBar } from '~/framework/modules/splashads/screen';
import { setCrossIconBlackForRoutes, setModalModeForRoutes } from '~/framework/navigation/hideTabBarAndroid';
import { getTypedRootStack } from '~/framework/navigation/navigators';

import { IModalsNavigationParams, ModalsRouteNames } from '.';

const RootStack = getTypedRootStack<IModalsNavigationParams>();
export default (
  <>
    <RootStack.Screen
      name={ModalsRouteNames.AttachmentsImport}
      options={AttachmentsImportAddNavBar}
      component={AttachmentsImportScreen}
      initialParams={{}}
    />
    <RootStack.Group
      screenOptions={{
        presentation: 'modal',
      }}>
      <RootStack.Screen
        name={ModalsRouteNames.AudienceReactions}
        options={audienceReactionsNavBar}
        component={AudienceReactionsScreen}
      />
      <RootStack.Screen name={ModalsRouteNames.AudienceViews} options={audienceViewsNavBar} component={AudienceViewsScreen} />
      <RootStack.Screen name={ModalsRouteNames.Pdf} options={PDFNavBar} component={PDFReader} initialParams={{ title: '' }} />
      <RootStack.Screen
        name={ModalsRouteNames.Download}
        component={DownloadModal}
        options={{ headerShown: false, presentation: 'transparentModal' }}
      />
    </RootStack.Group>
    <RootStack.Group
      screenOptions={{
        presentation: 'fullScreenModal',
      }}>
      <RootStack.Screen
        name={ModalsRouteNames.CarouselMultimedia}
        options={CarouselMultimediaNavBar}
        component={MultimediaCarousel}
      />
      <RootStack.Screen name={ModalsRouteNames.Carousel} options={CarouselNavBar} component={CarouselScreen} />
      <RootStack.Screen
        name={ModalsRouteNames.FileImport}
        options={FileAddNavBar}
        component={FileImportScreen}
        initialParams={{}}
      />
      <RootStack.Screen name={ModalsRouteNames.H5PViewer} options={H5PViewerScreenOptions} component={H5PViewerScreen} />
      <RootStack.Screen name={ModalsRouteNames.Infos} options={infosNavBar} component={InfosScreen} />
      <RootStack.Screen name={ModalsRouteNames.MediaPlayer} options={{ headerShown: false }} component={MediaPlayer} />
      <RootStack.Screen name={ModalsRouteNames.Log} options={logNavBar} component={LogScreen} />
      <RootStack.Screen name={ModalsRouteNames.Network} options={networkNavBar} component={NetworkScreen} />
      <RootStack.Screen
        name={ModalsRouteNames.SplashAds}
        options={SplashadsNavBar}
        component={SplashadsScreen}
        initialParams={{}}
      />
      <RootStack.Screen
        name={ModalsRouteNames.FavoritesManagement}
        options={ManageFavoritesAddNavbar}
        component={ManageFavoritesModalScreen}
      />
      <RootStack.Screen
        name={ModalsRouteNames.FavoritesReorder}
        options={MyAppsFavoritesReorderNavBar}
        component={MyAppsFavoritesReorderScreen}
      />
      <RootStack.Screen
        name={ModalsRouteNames.NotificationFilters}
        options={NotificationFiltersScreenOptions}
        component={NotificationFiltersScreen}
      />
    </RootStack.Group>
  </>
);

setModalModeForRoutes([
  ModalsRouteNames.AudienceReactions,
  ModalsRouteNames.AudienceViews,
  ModalsRouteNames.AttachmentsImport,
  ModalsRouteNames.Carousel,
  ModalsRouteNames.CarouselMultimedia,
  ModalsRouteNames.Download,
  ModalsRouteNames.FileImport,
  ModalsRouteNames.H5PViewer,
  ModalsRouteNames.Infos,
  ModalsRouteNames.Log,
  ModalsRouteNames.MediaPlayer,
  ModalsRouteNames.Network,
  ModalsRouteNames.Pdf,
  ModalsRouteNames.RichTextEditor,
  ModalsRouteNames.SplashAds,
  ModalsRouteNames.FavoritesManagement,
  ModalsRouteNames.FavoritesReorder,
  ModalsRouteNames.NotificationFilters,
]);

setCrossIconBlackForRoutes([ModalsRouteNames.AttachmentsImport, ModalsRouteNames.FileImport, ModalsRouteNames.SplashAds]);
