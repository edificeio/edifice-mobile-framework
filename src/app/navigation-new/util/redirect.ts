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

import type { AllModulesModalsParams, AllModulesScreensParams } from '~/app/module-toolkit';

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

/** Routes (`{ name, params }`) of a list of params: `params` optional only when the screen accepts `undefined`. */
type RoutesOf<Params> = {
  [Name in keyof Params]: undefined extends Params[Name]
    ? { name: Name; params?: Params[Name] }
    : { name: Name; params: Params[Name] };
}[keyof Params];

/** A screen of the tabs (not a modal) to open with `redirect`: its name, and the params that identify it. Same as `navigate`. */
export type RedirectScreenRoute = RoutesOf<AllModulesScreensParams>;

/** A modal (a screen of the root stack) to open with `redirect`: its name and params. Same as `navigate`. */
export type RedirectModalRoute = RoutesOf<AllModulesModalsParams>;

/** A screen or a modal to open with `redirect`. */
export type RedirectRoute = RedirectScreenRoute | RedirectModalRoute;

/**
 * Routes to open one above the other, never empty: screens of a stack of the tabs, the last one may be a modal (opened above them,
 * in the root stack). A modal anywhere else is refused: a stack of the tabs has no modal.
 */
export type RedirectRoutes = readonly [...RedirectScreenRoute[], RedirectRoute];

/**
 * Params of a tab given to `redirect`: the stack to show in the tab, from its first screen, and a modal above it if the last route
 * is one (see `redirect`).
 */
export type RedirectTabParams = { state: { routes: RedirectRoutes } };

/**
 * The form of `redirect` that opens a tab: `redirect(getTabScreenName(module), { state: { routes } })`. Resolves `true` once the tab
 * shows the stack, `false` if the user stays on a screen that asks (`useConfirmRemove`): see `createRedirect`.
 */
export type RedirectToTab = (name: TabScreenName<string>, params?: RedirectTabParams) => Promise<boolean>;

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

/** Whether two routes have the same params: the same keys, each with the same value (`===`). No params is the same as `{}`. */
const hasSameParams = (params: object | undefined, other: object | undefined) => {
  const entries = Object.entries(params ?? {});
  const otherParams = (other ?? {}) as Record<string, unknown>;
  return entries.length === Object.keys(otherParams).length && entries.every(([key, value]) => otherParams[key] === value);
};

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
 * @returns a promise of how it went: `true` once `then` is called, `false` if the redirection is abandoned (the user stays, or a
 * screen prevents its removal without asking). Without a screen that asks, it is settled before `runSteps` returns: the steps run
 * synchronously.
 */
const runSteps = (
  navigation: RedirectNavigation,
  getNextAction: (shownState: NavigationState | undefined) => TargetedAction | undefined,
  then: () => void,
): Promise<boolean> =>
  new Promise(resolve => {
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
        resolve(true);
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
      const waits = usePendingNavigationStore.getState().continueAfterConfirmation({ drop: () => resolve(false), run: step });
      // No screen asks the user (a plain `usePreventRemove`): nothing is queued, the redirection is abandoned
      if (!waits) resolve(false);
    };
    step();
  });

/**
 * Leaves the screens that are open (see `getNextLeaveAction`), one stack after the other, then calls `then`. See `runSteps` for the
 * screens that ask the user first.
 * @param navigation any navigation object of react-navigation, or the navigation container.
 */
export const leaveScreens = (navigation: RedirectNavigation, then: () => void): Promise<boolean> =>
  runSteps(navigation, getNextLeaveAction, then);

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

/** Whether a route is a modal: a route of the root stack, other than the tabs. */
const isModalName = (root: RedirectNavigation, name: string) =>
  name !== TABS_SCREEN_NAME && getShownState(root)?.routeNames.includes(name) === true;

/** Opens a modal, in the root stack (the deepest navigator shown that has the route). */
const openModal = (root: RedirectNavigation, name: string, params?: object) => {
  const action = CommonActions.navigate(name, params);
  const target = findNavigatorKey(getShownState(root), name);
  // Unknown route: dispatched as is, react-navigation reports it as not handled
  root.dispatch(target === undefined ? action : { ...action, target });
};

/** A modal (a screen of the root stack): leaves the screens that are open (see `leaveScreens`), then opens it. */
const redirectToModal = (root: RedirectNavigation, name: string, params?: object) =>
  leaveScreens(root, () => openModal(root, name, params));

/**
 * A screen of the tabs, in the current tab. The modals are left. Then, if the screen is open in the stack of the tab (see
 * `matchesRoute`; the deepest one), the screens above it are left: it is shown, with its params (they are the given ones). Else the
 * screens above the first one of the tab are left, and the screen is opened above it by `navigate`: if the first screen of the tab
 * has the same name, its params are replaced instead, so a screen never stands twice at the root of a tab (`myapps/home`...).
 */
const redirectToScreen = (root: RedirectNavigation, name: string, params?: object) => {
  const target = { name, params };
  return runSteps(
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
 * A tab, with the stack to show in it (`params.state.routes`, from its first screen), or on its first screen without one. A modal
 * that ends the routes is not a screen of the stack: it is opened last, above the tab, in the root stack. The modals are left. Then:
 * - the current tab: the part of its stack that is the same as the given one, from the first screen, is kept, the rest is replaced
 *   by the given screens. The first screen is the same by its name only: it is kept, with the params given (the home of a module,
 *   whose params change with the redirection: `Module.HomeRoute`). The next ones by `matchesRoute`. In one `reset` of the stack,
 *   dispatched: the screens kept stay mounted, the ones removed may ask the user (`useConfirmRemove`).
 * - another tab: the screens of the current tab are left, then the tab is shown with the given stack (`params.state` of react-
 *   navigation, `merge: false`: no former `state` is kept in the params of the tab). It is on its first screen (`popToTopOnBlur`), or
 *   not mounted yet (`lazy`): nothing is lost.
 *   A tab whose stack never changed is first shown, then given its stack at the next frame: a stack that starts from `params.state`
 *   doesn't store its state in the one of the container, so `popToTopOnBlur` (which reads it) would not leave it when the user
 *   leaves the tab. Once mounted, a stack given `params.state` is reset and stores its state.
 */
const redirectToTab = (root: RedirectNavigation, tabName: string, params?: RedirectTabParams) => {
  const allRoutes = params?.state.routes;
  const last = allRoutes?.at(-1);
  const modal = last !== undefined && isModalName(root, last.name) ? last : undefined;
  // The screens of the stack of the tab: `undefined` for its first screen only
  const screens = modal === undefined ? allRoutes : allRoutes?.slice(0, -1);
  const routes = screens !== undefined && screens.length > 0 ? screens : undefined;
  const tabParams = routes === undefined ? undefined : { state: { routes } };
  const openFinalModal = () => {
    if (modal !== undefined) openModal(root, modal.name, modal.params);
  };
  return runSteps(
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
      const isSame = (index: number) =>
        index === 0 ? stack.routes[0].name === routes[0].name : matchesRoute(stack.routes[index], routes[index]);
      let common = 0;
      while (common < stack.routes.length && common < routes.length && isSame(common)) common++;
      const keepsFirstParams = common === 0 || hasSameParams(stack.routes[0].params, routes[0].params);
      if (common === stack.routes.length && common === routes.length && keepsFirstParams) return undefined;
      // The first screen kept takes the params given. The screens added have no key: the router gives them one (`stale: false` state)
      const kept = stack.routes
        .slice(0, common)
        .map((route, index) => (index === 0 ? { ...route, params: routes[0].params } : route));
      const nextRoutes = [...kept, ...routes.slice(common).map(({ name, params: routeParams }) => ({ name, params: routeParams }))];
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
        if (stack === undefined && routes !== undefined)
          dispatchToTabs(CommonActions.navigate(tabName, tabParams, { merge: false }));
        openFinalModal();
        return;
      }
      if (routes === undefined || !isTabStackStored(root.getState(), tabName)) {
        dispatchToTabs(CommonActions.navigate(tabName, undefined, { merge: false }));
        if (routes === undefined) {
          openFinalModal();
          return;
        }
        requestAnimationFrame(() => {
          dispatchToTabs(CommonActions.navigate(tabName, tabParams, { merge: false }));
          openFinalModal();
        });
        return;
      }
      dispatchToTabs(CommonActions.navigate(tabName, tabParams, { merge: false }));
      openFinalModal();
    },
  );
};

/**
 * The routes, above the screen shown in the current tab: the modals are left first (see `runSteps` for the ones that ask the user),
 * then each screen is pushed on the stack of the current tab, in order; a modal that ends the routes is opened above them, in the root
 * stack. Nothing else of the tab is left: unlike `redirectToTab`, the user stays in the tab, where they were.
 */
const pushInCurrentTab = (root: RedirectNavigation, routes: RedirectRoutes) =>
  runSteps(root, getLeaveModalsAction, () => {
    for (const { name, params } of routes) {
      if (isModalName(root, name)) {
        openModal(root, name, params);
        continue;
      }
      const shownState = getShownState(root);
      const action = StackActions.push(name, params);
      // The stack of the current tab; unknown (read from a screen, it never changed): the deepest navigator shown that has the route
      const target = getCurrentTab(shownState).stack?.key ?? findNavigatorKey(shownState, name);
      root.dispatch(target === undefined ? action : { ...action, target });
    }
  });

/**
 * Builds the `pushInTab` of a navigation: pushes routes above the screen shown in the current tab, after leaving the modals (with
 * the confirmations of `useConfirmRemove`). For what opens in the tab where the user is, even from a modal (a resource touched in a
 * content, `useOpenMedia`), where `push` from the modal would reach the root stack, which has no screen of the tabs.
 * @param navigation any navigation object of react-navigation, or the navigation container (better: it reads the state of every
 * navigator).
 */
export const createPushInTab =
  (navigation: unknown) =>
  (routes: RedirectRoutes): Promise<boolean> =>
    pushInCurrentTab(getRootNavigation(navigation as RedirectNavigation), routes);

/**
 * Builds the `redirect` of a navigation: same name and params as `navigate` (no options: the screen is found by its params), and a
 * form for a tab. Leaves first the screens in the way, the ones that ask the user included (`useConfirmRemove`):
 * - a screen of the tabs (`redirect('blog/list', { blogId })`): opened in the current tab. If it is open there, the screens above it
 *   are left; else it is opened above the first screen of the tab. See `redirectToScreen`.
 * - a tab with the stack to show in it (`redirect('$tab/myapps', { state: { routes } })`, built by `getModuleTarget`): the current
 *   tab keeps the part of its stack that is the same; another tab is shown with the stack. A modal that ends the routes is opened
 *   above the tab, once it shows its stack. See `redirectToTab`.
 * - a modal: opened above the first screen of the current tab. See `redirectToModal`.
 * The modals are always left first.
 * Returns a promise of how it went: `true` once the screen is opened (handed to react-navigation: a tab whose stack never changed
 * gets it at the next frame), `false` if the redirection is abandoned, because the user stays on a screen that asks
 * (`useConfirmRemove`). See `runSteps`. Typed on the form for a tab only (`RedirectToTab`), the one of the intents.
 * @param navigation any navigation object of react-navigation, or the navigation container (better: it reads the state of every
 * navigator).
 */
export const createRedirect =
  (navigation: unknown) =>
  (name: string, params?: object): Promise<boolean> => {
    // Any navigation object of react-navigation has these methods. Typed by them only, like `createNavigateAsync`.
    const root = getRootNavigation(navigation as RedirectNavigation);
    if (isTabScreenName(name)) return redirectToTab(root, name, params as RedirectTabParams | undefined);
    if (isModalName(root, name)) return redirectToModal(root, name, params);
    return redirectToScreen(root, name, params);
  };
