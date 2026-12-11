/**
 * Confirmation before changing tab: the tabs leave the screens of the current tab like a redirection, asking the user to confirm
 * when a screen uses `useConfirmRemove`.
 */
import React from 'react';

import type { BottomTabNavigationOptions, BottomTabNavigatorProps } from '@react-navigation/bottom-tabs';
import { TabActions } from '@react-navigation/native';

import { leaveScreens } from './redirect';

/**
 * Listeners of the tabs that ask the user to confirm before changing tab: pressing another tab leaves first the screens that are open
 * in the current one, like a redirection (see `leaveScreens`), then jumps to the pressed tab. Stays on the current tab if the user
 * stays.
 * Pressing the current tab is left to the default behavior (back to the first screen of its stack, scroll to top).
 * Only when leaving a tab closes its screens (`popToTopOnBlur`, the one given to the tabs): otherwise they stay open in the tab left,
 * nothing is lost, the tab changes at once.
 * The option given applies to every tab: the listeners can't read the options of a tab (react-navigation only gives them its
 * `route` and `navigation`). Should a tab have its own `popToTopOnBlur`, the tab bar can read them (its props have the `descriptors`).
 * @param options the options that the tabs share (`popToTopOnBlur`).
 */
export function useConfirmChangeTab({ popToTopOnBlur }: Pick<BottomTabNavigationOptions, 'popToTopOnBlur'>) {
  const tabListeners: NonNullable<BottomTabNavigatorProps['screenListeners']> = React.useCallback(
    ({ navigation, route: nextRoute }) => ({
      tabPress: ({ preventDefault }) => {
        // The screens of the tab left stay open: nothing to confirm
        if (!popToTopOnBlur) return;
        const tabsState = navigation.getState();
        if (tabsState.routes[tabsState.index].key === nextRoute.key) return;
        // The tab change is canceled, then made again once the screens are left
        preventDefault();
        const action = TabActions.jumpTo(nextRoute.name, nextRoute.params);
        leaveScreens(navigation, () => navigation.dispatch(action));
      },
    }),
    [popToTopOnBlur],
  );
  return tabListeners;
}
