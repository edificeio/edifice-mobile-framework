import * as React from 'react';

import { setModalModeForRoutes } from '~/framework/navigation/hideTabBarAndroid';

import { ModalsRouteNames } from '.';

// The import of attachments (`attachments-import`) is now a modal of `mails` (`mails/attachments-import`)
export default <></>;

setModalModeForRoutes([ModalsRouteNames.RichTextEditor]);
