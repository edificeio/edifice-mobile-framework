/**
 * Notification routing
 * Router operations on opeening a notification
 */
import { CommonActions, NavigationAction, NavigationProp, ParamListBase } from '@react-navigation/native';
import { Action, AnyAction } from 'redux';
import { ThunkAction, ThunkDispatch } from 'redux-thunk';

import { navigateToHome } from '~/framework/navigation/homeTab';
import { getNotificationTabRouteName } from '~/framework/navigation/tabTarget';
import { openUrl } from '~/framework/util/linking';

import { getAsResourceUriNotification, IAbstractNotification } from '.';

// Module Map

export interface INotifHandlerTrackInfo {
  action: string;
  value?: number;
}
export interface INotifHandlerReturnType {
  managed: number;
  trackInfo?: INotifHandlerTrackInfo;
}

export type NotifHandlerThunk = ThunkAction<Promise<INotifHandlerReturnType>, any, void, AnyAction>;
export type NotifHandlerThunkAction<NotifType extends IAbstractNotification = IAbstractNotification> = (
  notification: NotifType,
  trackCategory: false | string,
  navigation: NavigationProp<ParamListBase>,
  dispatch: NavigationProp<ParamListBase>['dispatch'],
  allowSwitchTab?: boolean,
) => NotifHandlerThunk;

export interface INotifHandlerDefinition<NotifType extends IAbstractNotification = IAbstractNotification> {
  'type': string;
  'event-type'?: string | string[];
  'notifHandlerAction': NotifHandlerThunkAction<NotifType>;
}

export type IAnyNotification = IAbstractNotification & any;

const registeredNotifHandlers: INotifHandlerDefinition[] = [];
export const registerNotifHandler = (def: INotifHandlerDefinition<IAnyNotification>) => {
  registeredNotifHandlers.push(def);
  return def;
};
export const registerNotifHandlers = (def: INotifHandlerDefinition<IAnyNotification>[]) => {
  return def.map(d => registerNotifHandler(d));
};
export const getRegisteredNotifHandlers = () => registeredNotifHandlers;

// Notif screen navigation
const getNotificationNavigateAction = (screen: string, params?: object) => CommonActions.navigate(screen, params);

const getNotificationRedirectAction = (moduleName: string, screen: string, params?: object) =>
  CommonActions.navigate(getNotificationTabRouteName(moduleName), { initial: false, params, screen });

export const getNotificationScreenAction = ({
  allowSwitchTab,
  moduleName,
  params,
  screen,
}: {
  allowSwitchTab?: boolean;
  moduleName: string;
  screen: string;
  params?: object;
}) => (allowSwitchTab ? getNotificationRedirectAction(moduleName, screen, params) : getNotificationNavigateAction(screen, params));

// Notif Handler Action

export const defaultNotificationActions: { [k: string]: NotifHandlerThunkAction } = {
  // Check for all module notif-handler that are registered.
  moduleRedirection: (n, trackCategory, navigation, navDispatch, allowSwitchTab) => async dispatch => {
    const rets = await Promise.all(
      registeredNotifHandlers.map(async def => {
        if (n.type !== def.type) return false;
        const eventTypeArray = typeof def['event-type'] === 'string' ? [def['event-type']] : def['event-type'];
        if (eventTypeArray !== undefined && !eventTypeArray.includes(n['event-type'])) return false;
        const thunkAction = def.notifHandlerAction(n, trackCategory, navigation, navDispatch, allowSwitchTab);
        const ret = await (dispatch(thunkAction) as unknown as Promise<INotifHandlerReturnType>); // TS BUG ThunkDispatch is treated like a regular Dispatch
        return ret;
      }),
    );
    return {
      managed: rets.reduce((total, ret) => total + (ret ? ret.managed : 0), 0),
    };
  },

  // Only redirect to the home
  timelineRedirection: (n, trackCategory, navigation) => async () => {
    navigateToHome(navigation, { notification: n });
    return { managed: 1 };
  },

  // Redirect the user to the home + go to native browser
  webRedirection: (n, trackCategory, navigation) => async () => {
    const notifWithUri = getAsResourceUriNotification(n);
    if (!notifWithUri) {
      return { managed: 0 };
    }

    // We want to navigate on home even if this is a web redirection.
    navigateToHome(navigation, { notification: n });
    openUrl(notifWithUri.resource.uri);
    return { managed: 1 };
  },
};

export const defaultNotificationActionStack = [
  defaultNotificationActions.moduleRedirection,
  defaultNotificationActions.webRedirection,
  defaultNotificationActions.timelineRedirection,
];

export const handleNotificationAction =
  (
    notification: IAbstractNotification,
    actionStack: NotifHandlerThunkAction[],
    navigation: NavigationProp<ParamListBase>,
    navDispatch: NavigationProp<ParamListBase>['dispatch'],
    trackCategory: false | string = false,
    allowSwitchTab?: boolean,
  ) =>
  async (dispatch: ThunkDispatch<any, any, any>) => {
    let manageCount = 0;
    for (const action of actionStack) {
      if (manageCount > 0) return;
      const ret = (await dispatch(
        action(notification, trackCategory, navigation, navDispatch, allowSwitchTab),
      )) as unknown as INotifHandlerReturnType;
      manageCount += ret.managed;
    }
  };

export interface NotificationData {
  resourceUri: string;
}
export interface NotificationHandler {
  (notificationData: NotificationData, apps: string[], trackCategory: string | false): Promise<boolean>;
}
export interface NotificationHandlerFactory<S, E, A extends Action> {
  (dispatch: ThunkDispatch<S, E, A>, getState: () => S): NotificationHandler;
}

// let notificationThrotlingEvent = false;
// const NOTIFICATION_THROTLE_DELAY = 250;

// the tab targeted by a navigate action that opens a screen inside it, if any
const getNestedNavigationTarget = (navAction: NavigationAction): string | undefined => {
  if (navAction.type !== 'NAVIGATE') return undefined;
  const payload = navAction.payload as { name?: string; params?: { screen?: string } } | undefined;
  return payload?.name && payload.params?.screen ? payload.name : undefined;
};

/**
 * Handles every action that must be dispatched, then dispatch the given navigation action.
 * Manage dispatch schedule if necessary.
 * @param navAction the navigation action to dispatch in fine
 */
export const handleNotificationNavigationAction = (
  navAction: NavigationAction,
  navigation: NavigationProp<ParamListBase>,
  dispatch: NavigationProp<ParamListBase>['dispatch'],
) => {
  // const previousNavState = navigation.getState();
  // const previousRoute = previousNavState.routes[previousNavState.index];
  // a screen pushed into the stack of a hidden tab gets a header height of 0 and draws under the
  // navBar: show the tab first, then push the screen once the tab is displayed
  const tabRouteName = getNestedNavigationTarget(navAction);
  if (tabRouteName) {
    dispatch(CommonActions.navigate(tabRouteName));
    requestAnimationFrame(() => dispatch(navAction));
    return;
  }
  dispatch(navAction);
  // 1. popToTop to trigger any preventRemove in screens.

  // // 1. Pop to top current stack. This allow to close open modals & trigger preventRemove handlers.
  // if (notificationThrotlingEvent) return;
  // notificationThrotlingEvent = true;
  // let preventMove = false;
  // const navState = navigation.getState();
  // let leafState: Pick<typeof navState, 'index' | 'routes'> = navState;
  // while (leafState.routes[leafState.index].state !== undefined) {
  //   leafState = leafState.routes[leafState.index].state as Pick<typeof navState, 'index' | 'routes'>;
  // }
  // // We try popToTop only if the user is not at the root of its stack.
  // if (leafState.index !== undefined && leafState.index !== 0) {
  //   navigation.dispatch(StackActions.popToTop());
  //   const newState = navigation.getState();
  //   preventMove = JSON.stringify(navState) === JSON.stringify(newState); // It's ugly but the two states are not the same object even when the content is the same. :/
  // }

  // // 2. Call / schedule given nav action. If there was preventRemove, we must include popToTop again in the scheduled actions to close the modal.
  // if (preventMove) {
  //   // We set the `delayed` argument to true to ensure native modals are closed before triggering any other action.
  //   // This seems to be an issue of React Navigation 6 at this time. In the future, we can test with `false` to not use setTimeout to delay each nav action.
  //   setConfirmQuitAction([StackActions.popToTop(), navAction], true);
  //   notificationThrotlingEvent = false;
  // } else {
  //   // If current route is modal, we'll need to wait until it closes.
  //   if (isModalModeOnThisRoute(leafState.routes[leafState.index].name)) {
  //     setModalCloseAction([navAction], true);
  //     notificationThrotlingEvent = false;
  //   } else {
  //     // We use setTimeout here to ensure native modals are closed before triggering any other action.
  //     // This seems to be an issue of React Navigation 6 at this time. In the future, we can test by calling directly dispatch function.
  //     setTimeout(() => {
  //       navigation.dispatch(navAction);
  //       setTimeout(() => {
  //         notificationThrotlingEvent = false;
  //       }, NOTIFICATION_THROTLE_DELAY);
  //     });
  //   }
  // }
};
