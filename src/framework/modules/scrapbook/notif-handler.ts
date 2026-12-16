import { scrapbookRouteNames } from '~/framework/modules/scrapbook/navigation';
import type { IResourceUriNotification, ITimelineNotification } from '~/framework/util/notifications';
import {
  getNotificationScreenAction,
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';

export interface IScrapbookNotification extends ITimelineNotification, IResourceUriNotification {}

const handleSomeNotificationAction: NotifHandlerThunkAction<IScrapbookNotification> =
  (notification, trackCategory, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        params: {
          resourceUri: notification.resource.uri,
        },
        screen: scrapbookRouteNames.details,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'Scrapbook', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

export default () =>
  registerNotifHandlers([
    {
      'event-type': ['SHARE', 'MODIFIED'],
      'notifHandlerAction': handleSomeNotificationAction,
      'type': 'SCRAPBOOK',
    },
  ]);
