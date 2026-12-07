import * as React from 'react';

import { computeNavBar as PDFNavBar, PDFReader } from '~/framework/components/pdf/pdf-reader';
import AttachmentsImportScreen, {
  computeNavBar as AttachmentsImportAddNavBar,
} from '~/framework/modules/mails/components/attachments/modal-import';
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
      <RootStack.Screen name={ModalsRouteNames.Pdf} options={PDFNavBar} component={PDFReader} initialParams={{ title: '' }} />
    </RootStack.Group>
  </>
);

setModalModeForRoutes([ModalsRouteNames.AttachmentsImport, ModalsRouteNames.Pdf, ModalsRouteNames.RichTextEditor]);

setCrossIconBlackForRoutes([ModalsRouteNames.AttachmentsImport]);
