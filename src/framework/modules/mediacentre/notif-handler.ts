/**
 * Mediacentre notif handler
 * @scaffolder Remove this file if your module handles no notification.
 *
 * The notifHandler registers some behaviours for given notif types and event-types.
 * It applicates to both timelineNotififation and pushNotifications.
 */
import {
  getNotificationScreenAction,
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';
import { mediacentreRouteNames } from './navigation';

const handleMediacentreNotificationAction: NotifHandlerThunkAction =
  (notification, _, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        screen: mediacentreRouteNames.home,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'Mediacentre', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

export default () =>
  registerNotifHandlers([
    {
      'event-type': 'PINNED_RESOURCE_NOTIFICATION',
      'notifHandlerAction': handleMediacentreNotificationAction,
      'type': 'MEDIACENTRE',
    },
  ]);
