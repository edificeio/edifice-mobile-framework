/**
 * Navigation hooks of the app: the ones of react-navigation, with `navigateAsync` and `redirect` added to `useNavigation`.
 * Import them from `~/app/navigation-new` rather than from `@react-navigation/native`.
 */
import React from 'react';

import { type GenericNavigation, useNavigation as useReactNavigation } from '@react-navigation/native';

import { createNavigateAsync, type NavigateAsync } from './promise';
import { createRedirect } from '../util/redirect';

export { useFocusEffect, useIsFocused, useScrollToTop } from '@react-navigation/native';

/** `redirect` of a navigation: same arguments as its `navigate`. */
type Redirect<T> = T extends { navigate: unknown } ? T['navigate'] : never;

/**
 * Same as `useNavigation` of react-navigation (same typing), with two methods added:
 * - `navigateAsync` opens a screen (a modal or not) that gives back a result, and returns a promise of that result. See
 *   `ScreenPromiseParams` and `useScreenPromise` (`promise.ts`) for the side of the opened screen.
 * - `redirect` navigates like `navigate` (same arguments), after leaving the screens that are open: the modals, then the screens of the
 *   current tab above its first one. `merge` and `pop` are `true` by default. A screen that uses `useConfirmRemove` asks the user
 *   first: the redirection goes on if they leave, stops if they stay. For a push notification, after a resource is created, to open
 *   Nabook. See `redirect.ts`.
 * ```ts
 * const navigation = useNavigation();
 * const files = await navigation.navigateAsync('media/import', { source: 'camera' });
 * navigation.redirect('blog/details', { id });
 * ```
 */
export const useNavigation = <T = GenericNavigation<ReactNavigation.RootParamList>>() => {
  const navigation = useReactNavigation<T>();
  return React.useMemo(
    // Inherits from the navigation of react-navigation instead of copying it: its methods stay the ones of react-navigation.
    () =>
      Object.assign(Object.create(navigation as object), {
        navigateAsync: createNavigateAsync(navigation),
        redirect: createRedirect(navigation),
      }) as T & {
        navigateAsync: NavigateAsync;
        redirect: Redirect<T>;
      },
    [navigation],
  );
};
