/**
 * News notif handler
 * @scaffolder Remove this file if your module handles no notification.
 *
 * The notifHandler registers some behaviours for given notif types and event-types.
 * It applicates to both timelineNotififation and pushNotifications.
 */
import type { IResourceIdNotification, ITimelineNotification } from '~/framework/util/notifications';
import {
  getNotificationScreenAction,
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';
import { newsRouteNames } from './navigation';

export interface INewsNotification extends ITimelineNotification, IResourceIdNotification {}

const handleNewsPostNotificationAction: NotifHandlerThunkAction<INewsNotification> =
  (notification, trackCategory, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        params: { notification },
        screen: newsRouteNames.details,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'News', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

const handleNewsThreadNotificationAction: NotifHandlerThunkAction<INewsNotification> =
  (notification, trackCategory, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const navAction = getNotificationScreenAction({ allowSwitchTab, moduleName: moduleConfig.name, screen: newsRouteNames.home });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'News', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

export default () =>
  registerNotifHandlers([
    {
      'event-type': ['INFO-SHARED', 'NEWS-PUBLISHED', 'NEWS-COMMENT', 'NEWS-UPDATE'],
      'notifHandlerAction': handleNewsPostNotificationAction,
      'type': 'NEWS',
    },
    {
      'event-type': 'THREAD-SHARED',
      'notifHandlerAction': handleNewsThreadNotificationAction,
      'type': 'NEWS',
    },
  ]);
