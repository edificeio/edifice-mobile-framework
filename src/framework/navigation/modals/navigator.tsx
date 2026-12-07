import * as React from 'react';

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
  </>
);

setModalModeForRoutes([ModalsRouteNames.AttachmentsImport, ModalsRouteNames.RichTextEditor]);

setCrossIconBlackForRoutes([ModalsRouteNames.AttachmentsImport]);
