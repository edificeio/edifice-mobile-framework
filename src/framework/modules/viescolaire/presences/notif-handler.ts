import type { IResourceUriNotification, ITimelineNotification } from '~/framework/util/notifications';
import {
  getNotificationScreenAction,
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';
import { presencesRouteNames } from './navigation';

export interface IPresencesNotification extends ITimelineNotification, IResourceUriNotification {}

const handlePresencesEventNotificationAction: NotifHandlerThunkAction<IPresencesNotification> =
  (notification, trackCategory, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        params: {
          notification,
        },
        screen: presencesRouteNames.history,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'Presences', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

export default () =>
  registerNotifHandlers([
    {
      'event-type': ['EVENT-CREATION', 'EVENT-UPDATE'],
      'notifHandlerAction': handlePresencesEventNotificationAction,
      'type': 'PRESENCES',
    },
  ]);
