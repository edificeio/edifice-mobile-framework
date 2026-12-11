import React from 'react';

import { getInAppMessaging, setMessagesDisplaySuppressed } from '@react-native-firebase/in-app-messaging';
import BootSplash from 'react-native-bootsplash';
import { useDispatch, useSelector } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

// import { initEditor } from '~/framework/components/inputs/rich-text/editor/editor';
import { useConstructor } from '~/framework/hooks/constructor';
import { useAuthFlows } from '~/modules/auth/flows';

import { AppNavigation } from './navigation-new';
import { appReadyAction, getState as getAppStartupState } from './store/startup';

/**
 * Logic code that is run for the app start
 * It must only run inside the `AuthSessionProvider` (itself inside the `ModuleLoader`, which suspends until every module is imported):
 * the sessions it starts rely on all the modules (`sessionSetup`, `sessionEffect`...).
 */
export function useAppStartup(dispatch: ThunkDispatch<any, any, any>) {
  const { restoreAtStartup } = useAuthFlows();
  useConstructor(async () => {
    try {
      await restoreAtStartup();
    } catch (e) {
      console.error('[Startup] Startup failed. Cause :', e);
    } finally {
      // ToDo: put these custom logic bits where it belongs to
      // initEditor().finally(null); // -> rich-editor
      dispatch(appReadyAction()); // -> switch to async component
      setMessagesDisplaySuppressed(getInAppMessaging(), false).catch(e =>
        console.warn('[InAppMessaging] Unable to change messages display suppression:', e),
      ); // -> refacto with app.tsx logic
    }
  });
}

/**
 * Hides the splash screen once the navigation is ready, so there is no blank frame while it is rendering.
 * Declared outside of the component to be a stable reference.
 */
const hideSplashScreen = () => {
  requestAnimationFrame(() => {
    BootSplash.hide({ fade: true });
  });
};

export function AppStartupHandler() {
  useAppStartup(useDispatch());
  const isAppReady = useSelector(getAppStartupState).isReady;
  // The screens of the user show its session: each time they are ready, the session gets the navigation (`sessionEffect` waits for
  // it, see `SessionLifecycle.attachNavigation`)
  const { attachNavigation } = useAuthFlows();
  return isAppReady && <AppNavigation onReady={hideSplashScreen} onUserScreensReady={attachNavigation} />;
}
