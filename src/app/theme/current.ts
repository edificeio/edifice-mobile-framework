/**
 * The themes of the app, the current one and what derives from it, and the change of theme.
 * The current theme is read once, when the code loads: the styles are computed from it when their files are imported, so another theme
 * only shows after a restart of the app (see `setTheme`, `applyAccountTheme`).
 */
import RNRestart from 'react-native-restart';

import themeOverrides from '~/app/override/theme';

import { buildThemes, isLegacyThemeOverride } from './build';
import { isValidThemeIndex, pickThemeIndex } from './selection';
import { appliedThemeStorage, chosenThemeStorage } from './storage';
import type { IShades, ThemeColorName, ThemeLevel, ThemesOverride } from './types';

const overrides = themeOverrides as ThemesOverride;

if (isLegacyThemeOverride(overrides)) {
  console.error(
    '[Theme] The override of the brand is in the former format (`{ palette, color… }`): it is ignored, the default theme is shown. ' +
      'Declare the themes of the brand in `themes` (see `ThemesOverride`).',
  );
}

export const themes = buildThemes(overrides.themes ?? []);

/** The theme applied on the device, else the first one. */
const readAppliedThemeIndex = (): number => {
  try {
    const stored = appliedThemeStorage.read();
    if (isValidThemeIndex(themes, stored)) return stored;
  } catch (e) {
    console.error('[Theme] Unable to read the theme applied on the device, the first one is shown:', e);
  }
  return 0;
};

export const currentThemeIndex = readAppliedThemeIndex();

export const currentTheme = themes[currentThemeIndex];

/** The themes the user can choose from, in the order of the override: a theme is designated by its index in this list. */
export const getThemes = (): { displayName: string; level: ThemeLevel }[] =>
  themes.map(({ displayName, level }) => ({ displayName, level }));

/** The index of the current theme in `getThemes()`. */
export const getCurrentThemeIndex = (): number => currentThemeIndex;

/**
 * Whether the current theme has the look of the former generation. It is about the look only: the code gives what differs for the legacy
 * theme apart, as overrides of the normal values, so that it can be removed with it (see `navigation-new/screen/options.tsx` and
 * `navigation-new/navigators/tabs.tsx`).
 * Today it is the 1D themes, but it could depend on other values than the level. What depends on the level itself (what a module shows
 * to the 1D / 2D schools: presences, profile…) reads `level` / `is1D`, never this.
 * @todo remove, with every branch on it, when the legacy themes are deleted.
 */
export const isLegacyTheme = currentTheme.is1D;

/** Color of the buttons of the navBar (back, close, actions): `navBar.actionTint`, else the one of its title (`navBar.tint`). */
export const navBarActionColor = currentTheme.ui.navigation.navBar.actionTint ?? currentTheme.ui.navigation.navBar.tint;

/** Whether a name (sent by a server: the color of an app…) is the one of a color of the palette (see `ThemeColorName`). */
export const isThemeColorName = (name: string | null | undefined): name is ThemeColorName =>
  !!name && (name === 'primary' || name === 'secondary' || Object.hasOwn(currentTheme.palette.complementary, name));

/** The shades of a color of the palette, if it has all of them (`nabook-color` only has `regular`). */
export const getThemeColorShades = (name: ThemeColorName | undefined): IShades | undefined => {
  if (name === undefined) return undefined;
  const shades = name === 'primary' || name === 'secondary' ? currentTheme.palette[name] : currentTheme.palette.complementary[name];
  return 'pale' in shades ? (shades as IShades) : undefined;
};

/** Applies the theme of the given index on the device, and restarts the app to show it. */
const loadTheme = (index: number) => {
  appliedThemeStorage.write(index);
  RNRestart.restart();
};

/**
 * The user chooses the theme of its account. Nothing happens if the index is not the one of a theme, or is the current one.
 * @returns whether the app restarts to show the chosen theme.
 */
export const setTheme = (accountId: string, index: number): boolean => {
  if (!isValidThemeIndex(themes, index) || index === currentThemeIndex) return false;
  try {
    chosenThemeStorage.write(accountId, index);
    loadTheme(index);
    return true;
  } catch (e) {
    console.error('[Theme] Unable to set the theme:', e);
    return false;
  }
};

/**
 * Shows the theme of an account whose session opens: the one the user chose, else the one that suits the levels of its structures (see
 * `pickThemeIndex`). The theme picked from the levels is not stored for the account: it is picked again at each session, so it follows
 * the structures of the user.
 * @returns whether the app restarts to show the theme of the account.
 */
export const applyAccountTheme = (accountId: string, structuresLevels: readonly (number | string)[] | undefined): boolean => {
  try {
    const index = pickThemeIndex(themes, {
      currentIndex: currentThemeIndex,
      preferredIndex: chosenThemeStorage.read(accountId),
      structuresLevels,
    });
    if (index === currentThemeIndex) return false;
    loadTheme(index);
    return true;
  } catch (e) {
    console.error('[Theme] Unable to apply the theme of the account:', e);
    return false;
  }
};
