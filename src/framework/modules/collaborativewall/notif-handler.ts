/**
 * Collaborativewall notif handler
 * @scaffolder Remove this file if your module handles no notification.
 *
 * The notifHandler registers some behaviours for given notif types and event-types.
 * It applicates to both timelineNotififation and pushNotifications.
 */
import { collaborativewallRouteNames } from '~/framework/modules/collaborativewall/navigation';
import appConf from '~/framework/util/appConf';
import { getAsResourceUriNotification } from '~/framework/util/notifications';
import {
  getNotificationScreenAction,
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';
import { collaborativewallUriParser } from './service';

const handleCollaborativeWallNotificationAction: NotifHandlerThunkAction =
  (notification, _, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const notifData = getAsResourceUriNotification(notification);
      if (!notifData) return { managed: 0 };

      const cwallId = collaborativewallUriParser.parse(notifData.resource.uri);
      if (!cwallId) return { managed: 0 };

      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        params: {
          id: cwallId,
        },
        screen: collaborativewallRouteNames.viewer,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'Mur Collaboratif', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

export default () =>
  registerNotifHandlers(
    appConf.isDevOrAlpha // Remove this line when this modules goes in production !
      ? [
          {
            'event-type': 'SHARE',
            'notifHandlerAction': handleCollaborativeWallNotificationAction,
            'type': 'COLLABORATIVEWALL',
          },
        ]
      : [],
  );
