/**
 * Entries of the modules (`entries` of their config): what other modules read of them.
 */
import type { AuthActiveAccount } from '~/modules/auth/model';

import type { AllModulesNames, AllModulesRecord, ConfigForUserMenuEntry, ModuleEntries, UserMenuSection } from './types';

/** A link of `entries.userMenu` of a module of the app, with the name of that module. */
export type UserMenuEntry = {
  [Name in AllModulesNames]: ModuleEntries<AllModulesRecord[Name]> extends { userMenu: readonly (infer Entry)[] }
    ? Entry & { module: Name }
    : never;
}[AllModulesNames];

/** What `getUserMenuEntries` reads of a module. */
type ModuleWithUserMenu = { name: string; entries: { userMenu?: readonly ConfigForUserMenuEntry<PropertyKey>[] } };

/**
 * The links that the modules add to a section of the home of `user` (`entries.userMenu`) and that are shown for the session (their
 * `if`), with the name of their module. Sorted by `order` (ascending), then those without one, in the order of the modules (and of
 * their own list).
 * @param modules the modules available for the user.
 */
export const getUserMenuEntries = (
  modules: readonly ModuleWithUserMenu[],
  section: UserMenuSection,
  session: AuthActiveAccount,
): UserMenuEntry[] =>
  modules
    .flatMap(module => (module.entries.userMenu ?? []).map(entry => ({ ...entry, module: module.name })))
    .filter(entry => entry.section === section && (entry.if?.(session) ?? true))
    // `sort` is stable: links with the same order keep the order of the modules
    .sort((a, b) => {
      if (a.order === b.order) return 0;
      if (a.order === undefined) return 1;
      if (b.order === undefined) return -1;
      return a.order - b.order;
    }) as UserMenuEntry[];
