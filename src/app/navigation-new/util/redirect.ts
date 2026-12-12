/**
 * Redirection: opens a screen, or a whole stack of screens in a tab, from anywhere (a push notification, after a resource is created,
 * a link of the platform...), leaving first the screens in the way. A screen that uses `useConfirmRemove` asks the user before it is
 * left: the redirection goes on if they leave, stops if they stay. Opening a notification from the timeline is a plain `navigate`.
 * Pure navigation: it knows nothing of the modules (`getModuleTarget` builds the stack of a module, in its tab).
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

import type { AllModulesNavigationParams } from '~/app/module';

import { usePendingNavigationStore } from './pending';
import { isTabScreenName, TABS_SCREEN_NAME, type TabScreenName } from '../navigators/names';

/** What the redirection uses of a navigation object: any one of react-navigation, or the navigation container. */
type RedirectNavigation = {
  dispatch: (action: NavigationAction) => void;
  getParent?: () => RedirectNavigation | undefined;
  getState: () => NavigationState | undefined;
  /** The navigation container only: its state with the one of every navigator inside (see `getShownState`). */
  getRootState?: () => NavigationState | undefined;
};

type AnyNavigationState = NavigationState | PartialState<NavigationState>;

/** An action of the redirection, for one navigator (its key). */
type TargetedAction = NavigationAction & { target: string };

/**
 * A screen of a stack to open with `redirect`: its name, and the params that identify it. Same name and params as `navigate`.
 */
export type RedirectRoute = {
  [Name in keyof AllModulesNavigationParams]: undefined extends AllModulesNavigationParams[Name]
    ? { name: Name; params?: AllModulesNavigationParams[Name] }
    : { name: Name; params: AllModulesNavigationParams[Name] };
}[keyof AllModulesNavigationParams];

/** Params of a tab given to `redirect`: the stack to show in the tab, from its first screen (see `redirect`). */
export type RedirectTabParams = { state: { routes: readonly [RedirectRoute, ...RedirectRoute[]] } };

/** The form of `redirect` that opens a tab: `redirect(getTabScreenName(module), { state: { routes } })`. */
export type RedirectToTab = (name: TabScreenName<string>, params?: RedirectTabParams) => void;

/**
 * State of the navigators that are shown, to find one of them. The container stores the state of a navigator inside only once that
 * navigator changes it (an action): a navigator just mounted, that has not changed yet, is missing from `getState` (the tabs and the
 * stack of their tab, at the start of a session). `getRootState` of the container asks each navigator its state, so it has them all.
 * A navigation of a screen has no `getRootState`: its `getState` is read, and an action without a target that the root stack doesn't
 * handle is passed on to the navigators inside by react-navigation. `useNavigation` gives the container to the redirection.
 */
const getShownState = (navigation: RedirectNavigation) => navigation.getRootState?.() ?? navigation.getState();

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

/** Index of the screen shown by a stack: its last one, unless the state says otherwise. */
const getShownIndex = (state: AnyNavigationState) => state.index ?? state.routes.length - 1;

/**
 * Whether an open screen is the one of the redirection: same name, and each param given by the redirection has the same value
 * (`===`) in the params of the screen. The other params of the screen don't count. A param that is an object only matches the same
 * object: the screen is then opened again.
 */
const matchesRoute = (route: { name: string; params?: object }, target: { name: string; params?: object }) =>
  route.name === target.name &&
  Object.entries(target.params ?? {}).every(
    ([key, value]) => (route.params as Record<string, unknown> | undefined)?.[key] === value,
  );

/** The root stack leaves its modals: its `popToTop`, if a modal is open. */
const getLeaveModalsAction = (rootState: NavigationState | undefined): TargetedAction | undefined =>
  rootState?.type === 'stack' && getShownIndex(rootState) > 0 ? { ...StackActions.popToTop(), target: rootState.key } : undefined;

/**
 * Next screens to leave: the first stack shown, from the root, that is not on its first screen. Its `popToTop`, targeted on it.
 * With the navigators of the app: the root stack when a modal is open, then the stack of the current tab.
 */
const getNextLeaveAction = (rootState: NavigationState | undefined): TargetedAction | undefined => {
  const stack = getFocusedStates(rootState).find(
    state => state.type === 'stack' && state.key !== undefined && getShownIndex(state) > 0,
  );
  return stack?.key === undefined ? undefined : { ...StackActions.popToTop(), target: stack.key };
};

/**
 * Dispatches the actions that `getNextAction` gives, one after the other, then calls `then` once it gives none.
 * An action prevented by `useConfirmRemove` leaves the state unchanged: the screen asks the user, and queues its action in
 * `usePendingNavigationStore`. The next step is queued after it (`continueAfterConfirmation`), run when the user leaves, dropped when
 * they stay.
 * A screen that prevents its removal without asking (a plain `usePreventRemove`) queues nothing: the redirection is abandoned.
 */
const runSteps = (
  navigation: RedirectNavigation,
  getNextAction: (shownState: NavigationState | undefined) => TargetedAction | undefined,
  then: () => void,
) => {
  const root = getRootNavigation(navigation);
  // Navigator whose screens were already tried to be left: its action is not dispatched again, only the one confirmed by the user is
  // (another screen of the same navigator may then ask too).
  let triedTarget: string | undefined;
  const step = () => {
    // The stored state (`getState`) tells whether a dispatch changed something: `getRootState` builds a new object at each call while
    // a navigator inside has not stored its state.
    const storedState = root.getState();
    const action = getNextAction(getShownState(root));
    if (action === undefined) {
      then();
      return;
    }
    if (action.target !== triedTarget) {
      triedTarget = action.target;
      root.dispatch(action);
      // Same state: a screen prevented it. Else the next step goes on right away: react-navigation updates the state as soon as an
      // action is dispatched, so the next one is computed from it.
      if (root.getState() !== storedState) {
        step();
        return;
      }
    }
    // No screen asks the user (a plain `usePreventRemove`): nothing is queued, the redirection is abandoned
    usePendingNavigationStore.getState().continueAfterConfirmation(step);
  };
  step();
};

/**
 * Leaves the screens that are open (see `getNextLeaveAction`), one stack after the other, then calls `then`. See `runSteps` for the
 * screens that ask the user first.
 * @param navigation any navigation object of react-navigation, or the navigation container.
 */
export const leaveScreens = (navigation: RedirectNavigation, then: () => void) => runSteps(navigation, getNextLeaveAction, then);

/** Key of the deepest navigator shown that has the route `name`. */
const findNavigatorKey = (rootState: NavigationState | undefined, name: string) =>
  getFocusedStates(rootState).findLast(state => state.routeNames?.includes(name))?.key;

/** State of the tabs, if they are shown. */
const getTabsState = (rootState: NavigationState | undefined) => getFocusedStates(rootState).find(state => state.type === 'tab');

/** The current tab (its route) and the state of its stack (`undefined` if it has none). */
const getCurrentTab = (rootState: NavigationState | undefined) => {
  const tabs = getTabsState(rootState);
  const tab = tabs?.routes[tabs.index ?? 0];
  const stack = tab?.state?.type === 'stack' ? tab.state : undefined;
  return { stack, tab, tabsKey: tabs?.key };
};

/** Whether the stack of a tab is stored in the state of the container (see `getShownState`): it changed at least once. */
const isTabStackStored = (storedRootState: NavigationState | undefined, tabName: string) =>
  storedRootState?.routes.find(route => route.name === TABS_SCREEN_NAME)?.state?.routes.find(route => route.name === tabName)
    ?.state !== undefined;

/** A modal (a screen of the root stack): leaves the screens that are open (see `leaveScreens`), then opens it. */
const redirectToModal = (root: RedirectNavigation, name: string, params?: object) =>
  leaveScreens(root, () => {
    const action = CommonActions.navigate(name, params);
    const target = findNavigatorKey(getShownState(root), name);
    // Unknown route: dispatched as is, react-navigation reports it as not handled
    root.dispatch(target === undefined ? action : { ...action, target });
  });

/**
 * A screen of the tabs, in the current tab. The modals are left. Then, if the screen is open in the stack of the tab (see
 * `matchesRoute`; the deepest one), the screens above it are left: it is shown, with its params (they are the given ones). Else the
 * screens above the first one of the tab are left, and the screen is opened above it by `navigate`: if the first screen of the tab
 * has the same name, its params are replaced instead, so a screen never stands twice at the root of a tab (`myapps/home`...).
 */
const redirectToScreen = (root: RedirectNavigation, name: string, params?: object) => {
  const target = { name, params };
  runSteps(
    root,
    shownState => {
      const leaveModals = getLeaveModalsAction(shownState);
      if (leaveModals !== undefined) return leaveModals;
      const { stack } = getCurrentTab(shownState);
      if (stack?.key === undefined) return undefined;
      const kept = Math.max(
        stack.routes.findLastIndex(route => matchesRoute(route, target)),
        0,
      );
      const shownIndex = getShownIndex(stack);
      return shownIndex > kept ? { ...StackActions.pop(shownIndex - kept), target: stack.key } : undefined;
    },
    () => {
      const shownState = getShownState(root);
      const { stack } = getCurrentTab(shownState);
      const shown = stack?.routes[getShownIndex(stack)];
      // The screen was open (or is the first one of the tab): it is shown
      if (shown !== undefined && matchesRoute(shown, target)) return;
      const action = CommonActions.navigate(name, params);
      const navigatorKey = stack?.key ?? findNavigatorKey(shownState, name);
      root.dispatch(navigatorKey === undefined ? action : { ...action, target: navigatorKey });
    },
  );
};

/**
 * A tab, with the stack to show in it (`params.state.routes`, from its first screen), or on its first screen without one. The modals
 * are left. Then:
 * - the current tab: the part of its stack that is the same as the given one, from the first screen (see `matchesRoute`), is kept,
 *   the rest is replaced by the given screens. In one `reset` of the stack, dispatched: the screens kept stay mounted, the ones
 *   removed may ask the user (`useConfirmRemove`).
 * - another tab: the screens of the current tab are left, then the tab is shown with the given stack (`params.state` of react-
 *   navigation, `merge: false`: no former `state` is kept in the params of the tab). It is on its first screen (`popToTopOnBlur`), or
 *   not mounted yet (`lazy`): nothing is lost.
 *   A tab whose stack never changed is first shown, then given its stack at the next frame: a stack that starts from `params.state`
 *   doesn't store its state in the one of the container, so `popToTopOnBlur` (which reads it) would not leave it when the user
 *   leaves the tab. Once mounted, a stack given `params.state` is reset and stores its state.
 */
const redirectToTab = (root: RedirectNavigation, tabName: string, params?: RedirectTabParams) => {
  const routes = params?.state.routes;
  runSteps(
    root,
    shownState => {
      const leaveModals = getLeaveModalsAction(shownState);
      if (leaveModals !== undefined) return leaveModals;
      const { stack, tab } = getCurrentTab(shownState);
      if (stack?.key === undefined) return undefined;
      // Another tab, or the first screen of this one: the screens of the current tab are left
      if (tab?.name !== tabName || routes === undefined) {
        return getShownIndex(stack) > 0 ? { ...StackActions.popToTop(), target: stack.key } : undefined;
      }
      let common = 0;
      while (common < stack.routes.length && common < routes.length && matchesRoute(stack.routes[common], routes[common])) common++;
      if (common === stack.routes.length && common === routes.length) return undefined;
      // The screens added have no key: the router gives them one (`stale: false` state)
      const nextRoutes = [
        ...stack.routes.slice(0, common),
        ...routes.slice(common).map(({ name, params: routeParams }) => ({ name, params: routeParams })),
      ];
      return {
        ...CommonActions.reset({ ...stack, index: nextRoutes.length - 1, routes: nextRoutes } as NavigationState),
        target: stack.key,
      };
    },
    () => {
      const { stack, tab, tabsKey } = getCurrentTab(getShownState(root));
      const dispatchToTabs = (action: NavigationAction) =>
        root.dispatch(tabsKey === undefined ? action : { ...action, target: tabsKey });
      if (tab?.name === tabName) {
        // Done by the steps. Unless the stack of the tab is unknown (read from a screen, its stack never changed): on its first
        // screen, it is mounted, so it is reset by the given stack, and stores its state.
        if (stack === undefined && routes !== undefined) dispatchToTabs(CommonActions.navigate(tabName, params, { merge: false }));
        return;
      }
      if (routes === undefined || !isTabStackStored(root.getState(), tabName)) {
        dispatchToTabs(CommonActions.navigate(tabName, undefined, { merge: false }));
        if (routes !== undefined)
          requestAnimationFrame(() => dispatchToTabs(CommonActions.navigate(tabName, params, { merge: false })));
        return;
      }
      dispatchToTabs(CommonActions.navigate(tabName, params, { merge: false }));
    },
  );
};

/**
 * Builds the `redirect` of a navigation: same name and params as `navigate` (no options: the screen is found by its params), and a
 * form for a tab. Leaves first the screens in the way, the ones that ask the user included (`useConfirmRemove`):
 * - a screen of the tabs (`redirect('blog/list', { blogId })`): opened in the current tab. If it is open there, the screens above it
 *   are left; else it is opened above the first screen of the tab. See `redirectToScreen`.
 * - a tab with the stack to show in it (`redirect('$tab/myapps', { state: { routes } })`, built by `getModuleTarget`): the current
 *   tab keeps the part of its stack that is the same; another tab is shown with the stack. See `redirectToTab`.
 * - a modal: opened above the first screen of the current tab. See `redirectToModal`.
 * The modals are always left first.
 * @param navigation any navigation object of react-navigation, or the navigation container (better: it reads the state of every
 * navigator).
 */
export const createRedirect =
  (navigation: unknown) =>
  (name: string, params?: object): void => {
    // Any navigation object of react-navigation has these methods. Typed by them only, like `createNavigateAsync`.
    const root = getRootNavigation(navigation as RedirectNavigation);
    if (isTabScreenName(name)) {
      redirectToTab(root, name, params as RedirectTabParams | undefined);
      return;
    }
    if (name !== TABS_SCREEN_NAME && getShownState(root)?.routeNames.includes(name)) {
      redirectToModal(root, name, params);
      return;
    }
    redirectToScreen(root, name, params);
  };
