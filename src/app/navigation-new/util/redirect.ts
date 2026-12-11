/**
 * Redirection: leaves the screens that are open (the modals, then the screens of the current tab above its first one), asking the
 * user to confirm when a screen uses `useConfirmRemove`, then navigates.
 * It is what the app does when a push notification is opened, after a resource is created, or to open Nabook. Opening a notification
 * from the timeline or the home is a plain `navigate`.
 * Use `redirect`, added to `useNavigation` (see `hooks/navigation.ts`).
 * The next steps waiting for the user to confirm are kept in `usePendingNavigationStore` (`pending.ts`), with the actions that
 * `useConfirmRemove` prevented.
 */
import {
  CommonActions,
  type NavigationAction,
  type NavigationState,
  type PartialState,
  StackActions,
} from '@react-navigation/native';

import { usePendingNavigationStore } from './pending';

/** What the redirection uses of a navigation object: any one of react-navigation, or the navigation container. */
type RedirectNavigation = {
  dispatch: (action: NavigationAction) => void;
  getParent?: () => RedirectNavigation | undefined;
  getState: () => NavigationState | undefined;
  /** The navigation container only: its state with the one of every navigator inside (see `getShownState`). */
  getRootState?: () => NavigationState | undefined;
};

/**
 * State of the navigators that are shown, to find one of them. The container stores the state of a navigator inside only once that
 * navigator changes it (an action): a navigator just mounted, that has not changed yet, is missing from `getState` (the tabs and the
 * stack of their tab, at the start of a session). `getRootState` of the container asks each navigator its state, so it has them all.
 * A navigation of a screen has no `getRootState`: its `getState` is read, and an action without a target that the root stack doesn't
 * handle is passed on to the navigators inside by react-navigation.
 */
const getShownState = (navigation: RedirectNavigation) => navigation.getRootState?.() ?? navigation.getState();

type AnyNavigationState = NavigationState | PartialState<NavigationState>;

/** Navigation of the root navigator: the last parent of the given one. */
const getRootNavigation = (navigation: RedirectNavigation) => {
  let root = navigation;
  for (let parent = root.getParent?.(); parent !== undefined; parent = parent.getParent?.()) root = parent;
  return root;
};

/** The states of the navigators that are shown, from the root one to the deepest. */
const getFocusedStates = (rootState: NavigationState | undefined) => {
  const states: AnyNavigationState[] = [];
  for (let state: AnyNavigationState | undefined = rootState; state !== undefined; state = state.routes[state.index ?? 0]?.state) {
    states.push(state);
  }
  return states;
};

/**
 * Next screens to leave: the first stack shown, from the root, that is not on its first screen. Its `popToTop`, targeted on it.
 * With the navigators of the app: the root stack when a modal is open, then the stack of the current tab.
 */
const getNextLeaveAction = (rootState: NavigationState | undefined) => {
  const stack = getFocusedStates(rootState).find(
    state => state.type === 'stack' && state.key !== undefined && (state.index ?? 0) > 0,
  );
  return stack?.key === undefined ? undefined : { ...StackActions.popToTop(), target: stack.key };
};

/**
 * Leaves the screens that are open (see `getNextLeaveAction`), one stack after the other, then calls `then`.
 * A `popToTop` prevented by `useConfirmRemove` leaves the state unchanged: the screen asks the user, and queues its action in
 * `usePendingNavigationStore`. The next step is queued after it (`continueAfterConfirmation`), run when the user leaves, dropped when
 * they stay.
 * A screen that prevents its removal without asking (a plain `usePreventRemove`) queues nothing: the redirection is abandoned.
 * @param navigation any navigation object of react-navigation, or the navigation container.
 */
export const leaveScreens = (navigation: RedirectNavigation, then: () => void) => {
  const root = getRootNavigation(navigation);
  // Stack whose screens were already tried to be left: its `popToTop` is not dispatched again, only the one confirmed by the user is.
  let triedTarget: string | undefined;
  const step = () => {
    // The stored state (`getState`), not `getShownState`: a stack to leave has screens above its first one, so it has changed and its
    // state is stored. And it tells whether a dispatch changed something: `getRootState` builds a new object at each call while a
    // navigator inside has not stored its state.
    const state = root.getState();
    const leaveAction = getNextLeaveAction(state);
    if (leaveAction === undefined) {
      then();
      return;
    }
    if (leaveAction.target !== triedTarget) {
      triedTarget = leaveAction.target;
      root.dispatch(leaveAction);
      // Same state: a screen prevented it. Else the screens are left, and the next step goes on right away: react-navigation updates
      // the state as soon as an action is dispatched, so the next one is computed from it.
      if (root.getState() !== state) {
        step();
        return;
      }
    }
    // No screen asks the user (a plain `usePreventRemove`): nothing is queued, the redirection is abandoned
    usePendingNavigationStore.getState().continueAfterConfirmation(step);
  };
  step();
};

/** Key of the deepest navigator shown that has the route `name`. */
const findNavigatorKey = (rootState: NavigationState | undefined, name: string) =>
  getFocusedStates(rootState).findLast(state => state.routeNames?.includes(name))?.key;

/**
 * Builds the `redirect` of a navigation: same arguments as `navigate`, but leaves first the screens that are open (see
 * `leaveScreens`). Then the route is opened by the deepest navigator shown that has it: the stack of the current tab for a screen,
 * the tabs for a tab (`getTabScreenName`, with `screen` and `params` to open a screen in it), the root stack for a modal.
 * Unlike `navigate`, `merge` and `pop` are `true` by default (only `false` turns them off): a route already in the stack is gone
 * back to, its params merged with the given ones.
 * @param navigation any navigation object of react-navigation, or the navigation container.
 */
export const createRedirect =
  (navigation: unknown) => (name: string, params?: object, options?: { merge?: boolean; pop?: boolean }) => {
    // Any navigation object of react-navigation has these methods. Typed by them only, like `createNavigateAsync`.
    const root = getRootNavigation(navigation as RedirectNavigation);
    leaveScreens(root, () => {
      const action = CommonActions.navigate(name, params, {
        merge: options?.merge ?? true,
        pop: options?.pop ?? true,
      });
      const target = findNavigatorKey(getShownState(root), name);
      // Unknown route: dispatched as is, react-navigation reports it as not handled
      root.dispatch(target === undefined ? action : { ...action, target });
    });
  };
