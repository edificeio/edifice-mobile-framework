/**
 * Navigation
 *
 * All navigation-powered structure of the app
 *
 * RootStack (all modules' modals) -> Tabs -> TabStack (all modules' screns)
 *
 * Entry point of the navigation: the modules import from `~/app/navigation-new`, never from a file of this folder. It re-exports
 * `types.ts` and the index of each subfolder (which exports its whole folder), except `navigators/` and `theme.ts`.
 * Inside this folder, files import each other directly (not through an index), so that the indexes don't make import cycles.
 *
 * `navigators/` must not be re-exported here: an `export *` is evaluated as soon as this file is (unlike an import used only inside a
 * function, deferred by Metro's inline requires). `root-stack.tsx` imports `~/modules/auth/requirements`, whose screens call
 * `defineScreen` from this file while loading: re-exported, it would run before `./screen` and crash the app at startup.
 */

import React from 'react';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  createStaticNavigation,
  type NavigationContainerRefWithCurrent,
  useNavigationContainerRef,
} from '@react-navigation/native';

import { useTelemetryDelegatedRoutes } from '~/app/module/hooks';
import type { SessionNavigation } from '~/app/module/types';
import { ToastContainer } from '~/framework/components/toast';
import { CloudMessagingProvider } from '~/framework/util/notifications/cloudMessaging';
import { selectActiveAccount, useAccountsStore } from '~/modules/auth/store/accounts';

import { ConfirmRemoveProvider, useScreenTelemetry } from './hooks';
import { TABS_SCREEN_NAME, useRootStackNavigation } from './navigators';
import { navigationLightTheme } from './theme';

export * from './types';
export * from './components';
export * from './header';
export * from './hooks';
export * from './screen';

export interface AppNavigationProps {
  /**
   * Called once the navigation is ready, after the telemetry, with the navigation container (to navigate from outside the screens,
   * see `SessionNavigation`). Must be stable (the navigation is not meant to re-render).
   */
  onReady?: (navigation: SessionNavigation) => void;
}

/**
 * Goes back to the home (the tabs, reset) each time an account signs in again (its `logTimestamp` is not the one of the previous
 * sign-in): the modals close and the screens the user was on are left.
 * Neither the stage nor the connected account tell it: signing in with the account that is already connected changes none of them, and
 * when the account changes, putting the previous one to sleep and connecting the next happen in the same tick, so the stage is never
 * rendered as signed out (which would have replaced the screens, modals included).
 * Listens to the store, instead of reading it with a hook: the navigation must not re-render.
 */
const useResetOnSignIn = (navigationRef: NavigationContainerRefWithCurrent<ReactNavigation.RootParamList>) => {
  React.useEffect(() => {
    // Last sign-in known: it is kept while nobody is connected, so the next one is compared to it
    let previous = selectActiveAccount(useAccountsStore.getState())?.logTimestamp;
    return useAccountsStore.subscribe(state => {
      const current = selectActiveAccount(state)?.logTimestamp;
      if (current === undefined || current === previous) return;
      // The first sign-in of the session starts the navigation from the home anyway
      if (previous !== undefined && navigationRef.isReady()) {
        navigationRef.reset({ index: 0, routes: [{ name: TABS_SCREEN_NAME }] });
      }
      previous = current;
    });
  }, [navigationRef]);
};

export const AppNavigation = React.memo(function ({ onReady: _onReady }: AppNavigationProps) {
  // Ensure static navigation is only created once.
  const isMounted = React.useRef(false);
  if (isMounted.current) {
    console.error(`[Navigation] Static navigation was re-rendered and this should not happen.`);
  }
  React.useEffect(() => {
    isMounted.current = true;
  }, []);

  const rootStack = useRootStackNavigation().with(({ Navigator }) => (
    // Note : these providers depends on navigation so we can't put them in app providers.
    <ConfirmRemoveProvider>
      <BottomSheetModalProvider>
        <CloudMessagingProvider>
          <BottomSheetModalProvider>
            <Navigator />
            <ToastContainer />
          </BottomSheetModalProvider>
        </CloudMessagingProvider>
      </BottomSheetModalProvider>
    </ConfirmRemoveProvider>
  ));
  const Navigation = createStaticNavigation(rootStack);
  const navigationRef = useNavigationContainerRef();
  useResetOnSignIn(navigationRef);
  const ignoredRoutes = useTelemetryDelegatedRoutes();
  const { onReady: onReadyTelemetry, onScreenChange, onUnhandledAction } = useScreenTelemetry({ ignoredRoutes });
  const onReady = React.useCallback(() => {
    onReadyTelemetry();
    // The container has the methods of `SessionNavigation`. Its type doesn't know the routes (`ReactNavigation.RootParamList` is not
    // declared), the root stack does: `SessionNavigation` takes them from `RootNavigation`.
    _onReady?.(navigationRef as unknown as SessionNavigation);
  }, [_onReady, navigationRef, onReadyTelemetry]);
  return (
    <Navigation
      ref={navigationRef}
      theme={navigationLightTheme}
      onReady={onReady}
      onStateChange={onScreenChange}
      onUnhandledAction={onUnhandledAction}
    />
  );
});
AppNavigation.displayName = 'AppNavigation';
