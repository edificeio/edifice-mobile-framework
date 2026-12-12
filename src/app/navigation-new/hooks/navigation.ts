/**
 * Navigation hooks of the app: the ones of react-navigation, with `navigateAsync` and `redirect` added to `useNavigation`.
 * Import them from `~/app/navigation-new` rather than from `@react-navigation/native`.
 */
import React from 'react';

import {
  type GenericNavigation,
  NavigationContainerRefContext,
  useNavigation as useReactNavigation,
} from '@react-navigation/native';

import { createNavigateAsync, type NavigateAsync } from './promise';
import { createPushInTab, createRedirect, type RedirectRoutes, type RedirectToTab } from '../util/redirect';

export { useFocusEffect, useIsFocused, useScrollToTop } from '@react-navigation/native';

/**
 * `redirect` of a navigation: same name and params as its `navigate` (its options are not read), and the form for a tab, with the
 * stack to show in it.
 */
type Redirect<T> = (T extends { navigate: unknown } ? T['navigate'] : never) & RedirectToTab;

/**
 * Same as `useNavigation` of react-navigation (same typing), with three methods added:
 * - `navigateAsync` opens a screen (a modal or not) that gives back a result, and returns a promise of that result. See
 *   `ScreenPromiseParams` and `useScreenPromise` (`promise.ts`) for the side of the opened screen.
 * - `redirect` opens a screen after leaving the screens in the way: the modals, then the screens of the current tab above the one
 *   to show. A screen already open with the same params is gone back to, else it is opened above the first screen of the tab. The
 *   form for a tab (`'$tab/x'`, with `{ state: { routes } }`) shows that stack in the tab, the current one or another one (see
 *   `getModuleTarget` for a module). A screen that uses `useConfirmRemove` asks the user first: the redirection goes on if they
 *   leave, stops if they stay. For a push notification, after a resource is created, for a link of the platform. See `redirect.ts`.
 * - `pushInTab` pushes routes (the ones of an intent in mode `'navigate'`) above the screen shown in the current tab, after leaving
 *   the modals (with their confirmations): the user stays in their tab, even when it is called from a modal. A modal that ends the
 *   routes is opened above them. See `createPushInTab` (`redirect.ts`).
 * ```ts
 * const navigation = useNavigation();
 * const files = await navigation.navigateAsync('media/import', { source: 'camera' });
 * navigation.redirect('mails/list', { folder });
 * navigation.pushInTab([{ name: 'blog/list', params: { blogId } }]);
 * ```
 */
export const useNavigation = <T = GenericNavigation<ReactNavigation.RootParamList>>() => {
  const navigation = useReactNavigation<T>();
  // The redirection (and `pushInTab`) reads the state of every navigator shown, from the container (see `getShownState` of `redirect.ts`)
  const container = React.useContext(NavigationContainerRefContext);
  return React.useMemo(
    // Inherits from the navigation of react-navigation instead of copying it: its methods stay the ones of react-navigation.
    () =>
      Object.assign(Object.create(navigation as object), {
        navigateAsync: createNavigateAsync(navigation),
        pushInTab: createPushInTab(container ?? navigation),
        redirect: createRedirect(container ?? navigation),
      }) as T & {
        navigateAsync: NavigateAsync;
        pushInTab: (routes: RedirectRoutes) => Promise<boolean>;
        redirect: Redirect<T>;
      },
    [container, navigation],
  );
};
