import { InvitationStatus } from '@edifice.io/community-client-rest-rn';
import { CommonActions, NavigationProp, ParamListBase } from '@react-navigation/native';

import { AuthActiveAccount } from '~/framework/modules/auth/model';
import { selectors } from '~/framework/modules/auth/redux/reducer';
import timelineModuleConfig from '~/framework/modules/timeline/module-config';
import { timelineRouteNames } from '~/framework/modules/timeline/navigation';
import { computeTabRouteName } from '~/framework/navigation/tabModules';
import { getAsResourceIdNotification, getAsResourceUriNotification, IAbstractNotification } from '~/framework/util/notifications';
import {
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';
import { communitiesRouteNames } from './navigation';
import { getUserInvitationForCommunity } from './service/invitations';

const COMMUNITY_ID_REGEX = /\/communities\/id\/([a-f0-9-]+)/i;

const extractCommunityInfoFromUrl = (notification: IAbstractNotification) => {
  const communityNotif = getAsResourceUriNotification(notification);
  if (!communityNotif) return {};
  const communityIdStr = communityNotif.resource.uri.match(COMMUNITY_ID_REGEX)?.[1];
  let communityIdInt = communityIdStr !== undefined ? parseInt(communityIdStr, 10) : undefined;
  if (communityIdInt !== undefined && isNaN(communityIdInt)) communityIdInt = undefined;
  return { communityId: communityIdInt };
};

const extractCommunityInfoFromId = (notification: IAbstractNotification) => {
  const communityNotif = getAsResourceIdNotification(notification);
  if (!communityNotif) return {};
  let communityIdInt = parseInt(communityNotif.resource.id, 10);
  return { communityId: isNaN(communityIdInt) ? undefined : communityIdInt };
};

const communityTabNavigate = (
  navigation: NavigationProp<ParamListBase>,
  dispatch: NavigationProp<ParamListBase>['dispatch'],
  allowSwitchTab: string | false,
  { name, params }: { name: string; params?: object },
) => {
  const navAction = allowSwitchTab
    ? CommonActions.navigate(computeTabRouteName(moduleConfig.routeName), { initial: false, params, screen: name })
    : CommonActions.navigate(name, params);

  handleNotificationNavigationAction(navAction, navigation, dispatch);
};

const getInvitationNavigationTarget = async (
  notification: IAbstractNotification,
  session: AuthActiveAccount,
): Promise<{ name: string; params?: object }> => {
  const listTarget = { name: communitiesRouteNames.list };
  try {
    const { communityId } = extractCommunityInfoFromId(notification);
    if (communityId === undefined) return listTarget;

    const invitation = await getUserInvitationForCommunity(session, communityId);
    switch (invitation?.status) {
      case InvitationStatus.PENDING:
        return {
          name: communitiesRouteNames.joinConfirm,
          params: { communityId, invitation, invitationId: invitation.id },
        };
      case InvitationStatus.ACCEPTED:
        return { name: communitiesRouteNames.home, params: { communityId, invitationId: invitation.id } };
      default:
        return listTarget;
    }
  } catch (e) {
    console.error('Error while loading the community invitation from a notification', e);
    return listTarget;
  }
};

const handleUrlNotificationAction: NotifHandlerThunkAction = (notification, allowSwitchTab, navigation, dispatch) => () => {
  try {
    const { communityId } = extractCommunityInfoFromUrl(notification);

    if (communityId === undefined) throw new Error('No communityId in notification data');
    communityTabNavigate(navigation, dispatch, allowSwitchTab, {
      name: communitiesRouteNames.home,
      params: {
        communityId,
      },
    });
    return Promise.resolve({
      managed: 1,
      trackInfo: { action: 'Communities', name: `${notification.type}.${notification['event-type']}` },
    });
  } catch (e) {
    console.error(e);
    return Promise.resolve({ managed: 0 });
  }
};

const handleInvitationNotificationAction: NotifHandlerThunkAction =
  (notification, allowSwitchTab, navigation, dispatch) => async (_reduxDispatch, getState) => {
    try {
      const session = selectors.session(getState());
      const target = session ? await getInvitationNavigationTarget(notification, session) : { name: communitiesRouteNames.list };
      communityTabNavigate(navigation, dispatch, allowSwitchTab, target);

      return {
        managed: 1,
        trackInfo: { action: 'Communities', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch (e) {
      console.error(e);
      return { managed: 0 };
    }
  };

const handleJoinRequestAcceptedNotificationAction: NotifHandlerThunkAction =
  (notification, allowSwitchTab, navigation, dispatch) => () => {
    try {
      const { communityId } = extractCommunityInfoFromUrl(notification);
      if (communityId === undefined) throw new Error('No communityId in notification data');

      communityTabNavigate(navigation, dispatch, allowSwitchTab, {
        name: communitiesRouteNames.home,
        params: {
          communityId,
          hasJoinedWithCode: true,
          showWelcome: true,
        },
      });

      return Promise.resolve({
        managed: 1,
        trackInfo: { action: 'Communities', name: `${notification.type}.${notification['event-type']}` },
      });
    } catch (e) {
      console.error(e);
      return Promise.resolve({ managed: 0 });
    }
  };

const handleDefaultNotificationAction: NotifHandlerThunkAction = (notification, allowSwitchTab, navigation, dispatch) => () => {
  try {
    handleNotificationNavigationAction(
      CommonActions.navigate(computeTabRouteName(timelineModuleConfig.routeName), {
        initial: true,
        params: {
          notification,
        },
        screen: timelineRouteNames.Home,
      }),
      navigation,
      dispatch,
    );

    return Promise.resolve({
      managed: 1,
      trackInfo: { action: 'Communities', name: `${notification.type}.${notification['event-type']}` },
    });
  } catch (e) {
    console.error(e);
    return Promise.resolve({ managed: 0 });
  }
};

export default () =>
  registerNotifHandlers([
    {
      'event-type': ['JOIN_REQUEST_ACCEPTED'],
      'notifHandlerAction': handleJoinRequestAcceptedNotificationAction,
      'type': 'COMMUNITIES',
    },
    {
      'event-type': ['JOIN_REQUEST_REJECTED'],
      'notifHandlerAction': handleDefaultNotificationAction,
      'type': 'COMMUNITIES',
    },
    {
      'event-type': ['ADD_MEMBER'],
      'notifHandlerAction': handleInvitationNotificationAction,
      'type': 'COMMUNITIES',
    },
    {
      'event-type': ['ANNOUNCEMENT_NEW', 'RESOURCE_NEW', 'COURSE_PAGE_NEW', 'DISCUSSION_MESSAGE_NEW'],
      'notifHandlerAction': handleUrlNotificationAction,
      'type': 'COMMUNITIES',
    },
  ]);
