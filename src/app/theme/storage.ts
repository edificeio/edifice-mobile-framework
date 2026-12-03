/**
 * Where the theme is kept: its index in the themes of the brand (see `selection.ts`), under the keys that dev/comm wrote, so a theme chosen
 * with a build of dev/comm is found again (no migration).
 * ToDo(theme-migration): a namespaced key for the device, with the stable identifier of the themes, in a next chantier.
 *
 * Loaded with the theme, before almost all the code: what it runs when it loads (the storage, `mmkv.tsx`, `app-info`, `string.ts`) must
 * never import the theme, or the files that import the theme would get it half evaluated. Checked on 2026-12-01: the other imports of
 * these files (the tracker of the storage, `I18n` of `string.ts`) are only used in functions, so Metro (`inlineRequires`) loads them later.
 */
import { Storage } from '~/framework/util/storage';

/** The key of dev/comm, for the device and for the accounts. */
const THEME_KEY = 'theme';

/**
 * The theme applied on the device: the one the app shows when it starts, before any account is known.
 * Raw key `theme` of the device storage, out of any namespace (as dev/comm wrote it). It is read when the code loads: before the
 * storages are migrated, so it can't be a storage with migrations.
 */
export const appliedThemeStorage = {
  read: (): number | undefined => Storage.global.getNumber(THEME_KEY),
  write: (index: number) => Storage.global.set(THEME_KEY, index),
};

/**
 * The theme that the user chose for an account, in the namespace of the module `user` (`@<accountId>.user.theme`, as dev/comm wrote it).
 * Only a choice of the user is written here, never the theme picked from the levels of its structures.
 */
const accountStorage = Storage.account<{ [THEME_KEY]: number }>({ namespace: 'user' });

export const chosenThemeStorage = {
  read: (accountId: string): number | undefined => accountStorage.for(accountId).getNumber(THEME_KEY),
  write: (accountId: string, index: number) => accountStorage.for(accountId).set(THEME_KEY, index),
};
