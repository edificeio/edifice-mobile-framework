import { wikiRouteNames } from '~/framework/modules/wiki/navigation';
import { getAsResourceUriNotification } from '~/framework/util/notifications';
import {
  getNotificationScreenAction,
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';

const WIKI_ID_REGEX = /\/wiki\/id\/([a-f0-9\-]+)/i;
const PAGE_ID_REGEX = /\/page\/([a-f0-9\-]+)/i;

const handleWikiNotificationAction: NotifHandlerThunkAction =
  (notification, _, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const wikiNotif = getAsResourceUriNotification(notification);
      if (!wikiNotif) return { managed: 0 };

      const wikiUri = wikiNotif?.resource.uri;
      const wikiId = wikiUri?.match(WIKI_ID_REGEX)?.[1];
      if (!wikiId) return { managed: 0 };

      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        params: {
          notification: wikiNotif,
          resourceId: wikiId,
        },
        screen: wikiRouteNames.summary,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'Wiki', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

const handlePageNotificationAction: NotifHandlerThunkAction =
  (notification, _, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const wikiNotif = getAsResourceUriNotification(notification);
      if (!wikiNotif) return { managed: 0 };

      const wikiUri = wikiNotif?.resource.uri;
      const wikiId = wikiUri?.match(WIKI_ID_REGEX)?.[1];
      if (!wikiId) return { managed: 0 };

      const pageId = wikiUri?.match(PAGE_ID_REGEX)?.[1];
      if (!pageId) return { managed: 0 };

      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        params: {
          notification: wikiNotif,
          pageId: pageId,
          resourceId: wikiId,
        },
        screen: wikiRouteNames.reader,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'Wiki', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

export default () =>
  registerNotifHandlers([
    {
      'event-type': ['SHARED', 'PAGE-DELETED'],
      'notifHandlerAction': handleWikiNotificationAction,
      'type': 'WIKI',
    },
    {
      'event-type': ['PAGE-UPDATED', 'PAGE-CREATED', 'PAGE-VISIBLE'],
      'notifHandlerAction': handlePageNotificationAction,
      'type': 'WIKI',
    },
  ]);
