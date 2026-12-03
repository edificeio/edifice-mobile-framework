/**
 * Which theme the app shows: the levels of the themes, and the rules that pick one.
 * - Level: the design of the 1st degree (primary school) or of the 2nd degree (secondary school). A theme declares its level. Some
 *   features follow the level of the current theme (home or timeline, labels…): this is wanted.
 * - A theme is designated by its index in the themes of the brand (`themes`, in the order of the override), as dev/comm stored it.
 * ToDo(theme-migration): a stable identifier instead of the index, in a next chantier (a theme added or moved in the override shifts the indexes).
 */
import type { ThemeLevel } from './types';

export const THEME_LEVEL = {
  FIRST_DEGREE: '1D',
  SECOND_DEGREE: '2D',
} as const;

/** Level of a structure of the 2nd degree, in the `structuresLevels` of the user info. */
const SECOND_DEGREE_STRUCTURE_LEVEL = 2;

/**
 * The level of the themes that suits a user, from the levels of its structures (rule of dev/comm): the 1st degree when the user has
 * structures and none of them is of the 2nd degree, else the 2nd degree (no structure, or at least one of the 2nd degree).
 * The levels are compared as numbers, as dev/comm did, in case the server sends them as strings.
 */
export const resolveThemeLevel = (structuresLevels: readonly (number | string)[] | undefined): ThemeLevel =>
  structuresLevels !== undefined &&
  structuresLevels.length > 0 &&
  !structuresLevels.some(level => Number(level) === SECOND_DEGREE_STRUCTURE_LEVEL)
    ? THEME_LEVEL.FIRST_DEGREE
    : THEME_LEVEL.SECOND_DEGREE;

/** Whether a stored value designates one of the themes. */
export const isValidThemeIndex = (themes: readonly unknown[], index: number | undefined): index is number =>
  index !== undefined && Number.isInteger(index) && index >= 0 && index < themes.length;

/**
 * The theme of an account, in this order:
 * 1. the one the user chose, if it is still one of the themes;
 * 2. else the first theme of the level that suits the user (see `resolveThemeLevel`), in the order of the override;
 * 3. else the current one, so the app doesn't restart for nothing.
 */
export const pickThemeIndex = (
  themes: readonly { level: ThemeLevel }[],
  {
    currentIndex,
    preferredIndex,
    structuresLevels,
  }: { currentIndex: number; preferredIndex: number | undefined; structuresLevels: readonly (number | string)[] | undefined },
): number => {
  if (isValidThemeIndex(themes, preferredIndex)) return preferredIndex;
  const level = resolveThemeLevel(structuresLevels);
  const levelIndex = themes.findIndex(theme => theme.level === level);
  return levelIndex >= 0 ? levelIndex : currentIndex;
};
