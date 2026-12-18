/**
 * Tells the app each time the screens of the user are ready: the tabs, in the `UserScreens` group of the root stack, mounted with the
 * navigation container ready. Once for each user: they are mounted when the user signs in (or a signed-in account is restored at
 * launch), and mounted again at each sign-in and each account switch (reset to the tabs with a new route key, see
 * `useResetOnSignIn`). The app gives the container to the session then (`sessionEffect` waits for it, see `AppStartupHandler`).
 */
import React from 'react';

import { NavigationContainerRefContext } from '@react-navigation/native';

import type { SessionNavigation } from '~/app/module-toolkit/types';

/**
 * Called each time the screens of a user are ready (each sign-in, each account switch), with the navigation container: its
 * `getRootState` then has the tabs and the stack of their current tab. Gives back what to do when they are unmounted.
 */
export type OnUserScreensReady = (navigation: SessionNavigation) => () => void;

/** `onUserScreensReady` given to `AppNavigation`, for the tabs (`useUserScreensReady`). */
export const UserScreensReadyContext = React.createContext<OnUserScreensReady | undefined>(undefined);

/**
 * Calls `onUserScreensReady` while the component is mounted: to use around the tabs, above their navigators. Its effect runs after the
 * ones of the navigators inside it, which tell the container their state: `getRootState` then has them.
 * At launch, the container is not ready yet when the tabs are mounted (the root stack tells its state afterwards): it is called on the
 * `ready` event of the container.
 */
export const useUserScreensReady = () => {
  const onUserScreensReady = React.useContext(UserScreensReadyContext);
  const container = React.useContext(NavigationContainerRefContext);
  React.useEffect(() => {
    if (!onUserScreensReady || !container) return;
    // The container has the methods of `SessionNavigation`. Its type doesn't know the routes (`ReactNavigation.RootParamList` is not
    // declared), the root stack does: `SessionNavigation` takes them from `RootNavigation`.
    const navigation = container as unknown as SessionNavigation;
    if (container.isReady()) return onUserScreensReady(navigation);
    let cleanup: (() => void) | undefined;
    const unsubscribe = container.addListener('ready', () => {
      unsubscribe();
      cleanup = onUserScreensReady(navigation);
    });
    return () => {
      unsubscribe();
      cleanup?.();
    };
  }, [onUserScreensReady, container]);
};
