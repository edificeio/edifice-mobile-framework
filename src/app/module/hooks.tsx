import React from 'react';

import { useSession } from '~/modules/auth/store/accounts';

import {
  AllModulesArray,
  AllModulesReducers,
  AllModulesStaticModals,
  AllModulesStaticScreens,
  CoreModule,
  getUserMenuEntries,
  isModuleAvailableForUser,
  useModules,
  useModulesOfType,
  type UserMenuEntry,
  type UserMenuSection,
} from '.';

/**
 * Gather all static screens from modules.
 * @returns
 */
export const useModuleScreens = (): AllModulesStaticScreens => {
  const modules = useModules();
  return React.useMemo(() => Object.assign({}, ...modules.map(module => module.screens)) as AllModulesStaticScreens, [modules]);
};

/**
 * Gather all static modals from modules.
 * @returns
 */
export const useModuleModals = (): AllModulesStaticModals => {
  const modules = useModules();
  return React.useMemo(() => Object.assign({}, ...modules.map(module => module.modals)) as AllModulesStaticModals, [modules]);
};

/**
 * Gather all static screens from modules.
 * @returns
 */
export const useCoreModuleScreens = (): AllModulesStaticScreens => {
  const modules = useModulesOfType(CoreModule);
  return React.useMemo(() => Object.assign({}, ...modules.map(module => module.screens)) as AllModulesStaticScreens, [modules]);
};

/**
 * Gather all static modals from modules.
 * @returns
 */
export const useCoreModuleModals = (): AllModulesStaticModals => {
  const modules = useModulesOfType(CoreModule);
  return React.useMemo(() => Object.assign({}, ...modules.map(module => module.modals)) as AllModulesStaticModals, [modules]);
};

/**
 * Gather the routes of all modules that only host another navigation container, which tracks them itself (`delegatesTelemetry`).
 * @returns
 */
export const useTelemetryDelegatedRoutes = (): ReadonlySet<string> => {
  const modules = useModules();
  return React.useMemo(() => new Set(modules.flatMap(module => [...module.telemetryDelegatedRoutes])), [modules]);
};

/**
 * Retrieves all modules scopes in a set.
 * @returns
 */
export const useModuleScopes = (): Set<string> => {
  const modules = useModules();
  return React.useMemo(() => {
    const scopes = new Set<string>();
    modules.forEach(module => {
      module.scope?.forEach(scope => {
        scopes.add(scope);
      });
    });
    return scopes;
  }, [modules]);
};

/**
 * Retrieves all modules in a array.
 * @returns
 */
export const useModuleReducers = (): AllModulesReducers => {
  const modules = useModules();
  if (modules === undefined) throw new Error('[Modules]: `useModuleReducers` was called before all modules could be loaded.');
  return React.useMemo(
    () =>
      Object.fromEntries(
        modules.flatMap(module => (module.redux ? [[module.name, module.redux.reducer]] : [])),
      ) as AllModulesReducers,
    [modules],
  );
};

/**
 * The modules the user can use, by the rights of the session (see `isModuleAvailableForUser`). None without a session.
 */
export const useUserAvailableModules = (): AllModulesArray => {
  const modules = useModules();
  const session = useSession();
  return React.useMemo(
    () => (session === undefined ? [] : (modules.filter(module => isModuleAvailableForUser(module, session)) as AllModulesArray)),
    [modules, session],
  );
};

/**
 * The links that the modules available for the user add to a section of the home of `user` (`entries.userMenu`) and that are shown
 * for the session (their `if`), sorted (see `getUserMenuEntries`). None without a session.
 * Not memoized: the `if` are called on each render of the caller, which renders again when the links may have changed (the home of
 * `user` when it gets the focus back).
 */
export const useUserMenuEntries = (section: UserMenuSection): UserMenuEntry[] => {
  const modules = useUserAvailableModules();
  const session = useSession();
  return session === undefined ? [] : getUserMenuEntries(modules, section, session);
};
