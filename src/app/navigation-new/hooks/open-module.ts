/**
 * Open a module from anywhere: « Mes applis », the screens that redirect to a module (after a resource is created...), the push
 * notifications, the urls of the platform (`useUrlOpening`). Where it opens is given by `getModuleTarget`, the only part of the redirection that knows the modules (`redirect`
 * stays pure navigation), and it is opened by `redirect` (`redirect(...target)`).
 * In a screen, use `useModuleTarget` or `useOpenModule`; outside React (`sessionEffect`), `createModuleTarget`. All of it in this
 * file, the functions usable without React included (an exception to `hooks/`): they only exist for these hooks and the push.
 */
import React from 'react';

import {
  type AnyTabModule,
  Module,
  type ModuleHomeRoute,
  type ModuleWithSessionLifecycle,
  type ModuleWithTab,
  type RoutesFromHome,
  runUrlIntents,
  useModules,
  useTabModules,
  useUserAvailableModules,
} from '~/app/module-toolkit';
import { isHomeRoute, resolveHomeRoute } from '~/app/module-toolkit/home-route';
import { isModuleAvailableForUser } from '~/app/module-toolkit/rights';
import { setUrlHandler } from '~/framework/util/linking';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { useSession } from '~/modules/auth/store/accounts';

import { useNavigation } from './navigation';
import { getTabScreenName, type TabScreenName } from '../navigators/names';
import type { RedirectRoute, RedirectRoutes, RedirectScreenRoute, RedirectTabParams } from '../util/redirect';

/** The module whose tab opens the modules that have no tab of their own (« Mes applis »). It is in the tabs of every level. */
const MY_APPS_MODULE_NAME = 'myapps';

/** What `getModuleTarget` reads: the modules (their home, their rights), the ones of the tab bar, the session. */
export interface ModuleTargetContext {
  modules: readonly ModuleWithSessionLifecycle[];
  session: AuthActiveAccount;
  tabModules: readonly ModuleWithTab[];
}

/** A route of the module `Name` (its name is `Name`, or starts with `Name/`). */
type OfModule<Route extends RedirectRoute, Name extends string> = Extract<Route, { name: Name | `${Name}/${string}` }>;

/** A screen or a modal of the module `Name`, to stack after the home of the module. */
export type ModuleRoute<Name extends string> = OfModule<RedirectRoute, Name>;

/**
 * Routes of the module `Name` to stack after the home of the module: screens, the last one may be a modal (see `RedirectRoutes`).
 * Empty: the home of the module. The first one may be its home, to give it params: `{ name: Module.HomeRoute, params }` (see
 * `Module.HomeRoute`).
 */
export type ModuleRoutes<Name extends string> =
  | readonly []
  | readonly [...OfModule<RedirectScreenRoute, Name>[], ModuleRoute<Name>]
  | RoutesFromHome<ModuleHomeRoute<Name>, OfModule<RedirectScreenRoute, Name>, ModuleRoute<Name>>;

/** Arguments of `redirect` that open a module: its tab, with the stack to show in it. */
export type ModuleTarget = [name: TabScreenName<string>, params: RedirectTabParams];

/**
 * Where the module opens, if it can be opened: it is loaded, the user can use it (`isModuleAvailableForUser`), and it has a home
 * (`entries.home`; without one, a warning in dev). Then:
 * - a module whose tab is in the tab bar (`tabModules`): its tab, with the stack `[its home, ...routes]`;
 * - another one: the tab of « Mes applis », with the stack `[first screen of « Mes applis », its home, ...routes]`.
 * Its home is the first route given if it is `Module.HomeRoute` (with its params), else it is added without params. A route that
 * has the name of the home is another screen, stacked above it (a folder of `workspace`).
 * A modal that ends `routes` stays last: `redirect` opens it above the tab, once the tab shows its stack.
 * Pure: it doesn't know the current tab. The tab of « Mes applis » must be in the tabs of every level (`~/app/config/tabs`): without
 * it, a module without tab can't be opened (warning in dev).
 * @param name the name of the module (any name: from data too).
 * @param routes the screens of the module to stack after its home (the last one may be a modal), from its home given with params
 * (`Module.HomeRoute`), if any.
 * @returns the arguments of `redirect`, `undefined` if the module can't be opened.
 */
export const getModuleTarget = <Name extends string>(
  { modules, session, tabModules }: ModuleTargetContext,
  name: Name,
  // `NoInfer`: the routes are checked against the module named, they don't widen `Name`
  routes: ModuleRoutes<NoInfer<Name>> = [],
): ModuleTarget | undefined => {
  const module = modules.find(m => m.name === name);
  if (module === undefined || !isModuleAvailableForUser(module, session)) return undefined;
  const homeRoute = module.entries?.home?.route;
  if (homeRoute === undefined) {
    if (__DEV__) console.warn(`[Navigation] The module ${name} can't be opened: it has no home (\`entries.home\`).`);
    return undefined;
  }
  const ownTab = tabModules.find(tab => tab.name === name);
  const tab = ownTab ?? tabModules.find(m => m.name === MY_APPS_MODULE_NAME);
  if (tab === undefined) {
    if (__DEV__)
      console.warn(`[Navigation] The module ${name} can't be opened: the tab of « Mes applis » is missing from the tabs.`);
    return undefined;
  }
  // The homes of the modules are screens of theirs that open without params
  const fromModuleHome = (isHomeRoute(routes[0]) ? routes : [{ name: Module.HomeRoute }, ...routes]) as readonly {
    name: unknown;
    params?: object;
  }[];
  const moduleStack = resolveHomeRoute(fromModuleHome, homeRoute) as readonly RedirectRoute[];
  const myAppsHome = { name: tab.entries.home.route } as RedirectScreenRoute;
  const stack: readonly RedirectRoute[] = ownTab === undefined ? [myAppsHome, ...moduleStack] : moduleStack;
  // Screens, then `routes` in order: a modal, if any, is still the last one (it never repeats a screen)
  return [getTabScreenName(tab.name as AnyTabModule['name']), { state: { routes: stack as RedirectRoutes } }];
};

/**
 * `getModuleTarget` for a context, outside React (`sessionEffect`: `modules`, `tabModules` and the session it is given).
 * @returns `(name, routes?)`, see `getModuleTarget`.
 */
export const createModuleTarget =
  (context: ModuleTargetContext) =>
  <Name extends string>(name: Name, routes?: ModuleRoutes<NoInfer<Name>>) =>
    getModuleTarget(context, name, routes);

/**
 * `getModuleTarget` in a screen: with the loaded modules, the ones of the tab bar and the session.
 * @returns `getTarget(name, routes?)`: the arguments of `redirect` that open the module, with `routes` stacked after its home;
 * `undefined` if it can't be opened (or without session). See `getModuleTarget`.
 * ```ts
 * const getTarget = useModuleTarget();
 * const target = getTarget('blog', blogPostRoutes(ids));
 * if (target) navigation.redirect(...target);
 * ```
 */
export const useModuleTarget = () => {
  const modules = useModules();
  const session = useSession();
  const tabModules = useTabModules();
  return React.useCallback(
    <Name extends string>(name: Name, routes?: ModuleRoutes<NoInfer<Name>>) =>
      session === undefined ? undefined : getModuleTarget({ modules, session, tabModules }, name, routes),
    [modules, session, tabModules],
  );
};

/**
 * Opens a module, by its name (any name: from data too), if it can be opened (see `getModuleTarget`): its tab if it has one in the
 * tab bar, else the tab of « Mes applis », on its home. By a redirection: the modals are closed, the screens left may ask the user
 * (`useConfirmRemove`). From any screen, a modal included.
 * @returns `openModule(name)`, which gives `false` and does nothing if the module can't be opened.
 */
export const useOpenModule = () => {
  const navigation = useNavigation();
  const getTarget = useModuleTarget();
  return React.useCallback(
    (name: string): boolean => {
      const target = getTarget(name);
      if (target === undefined) return false;
      navigation.redirect(...target);
      return true;
    },
    [getTarget, navigation],
  );
};

/**
 * Opens in the app the urls of the platform that a module takes (`intents.url`, mode `'redirect'`), instead of the browser: sets the
 * url handler of `openUrl` (`setUrlHandler`) while it is mounted. The url opens like a push notification: by a redirection to the
 * module (`getModuleTarget`), the modals closed first, without confirmation. An url no intent takes, or whose module can't be opened,
 * opens in the browser. `openUrl` is told how the redirection went: abandoned (the user stays on a screen that asks), it reports a
 * cancel, not a success.
 * Called once, by the layout of the tabs: it is only mounted with a session, the tabs shown, and stays under the modals. Without
 * session (sign-in screens...), there is no handler: the urls open in the browser.
 */
export const useUrlOpening = () => {
  const navigation = useNavigation();
  const modules = useUserAvailableModules();
  const getTarget = useModuleTarget();
  React.useEffect(
    () =>
      setUrlHandler(url => {
        const result = runUrlIntents(modules, url, 'redirect');
        const target = result && getTarget(result.module, result.routes);
        if (target === undefined) return false;
        return navigation.redirect(...target);
      }),
    [getTarget, modules, navigation],
  );
};
