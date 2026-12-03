/**
 * Theme of the app. Its default export is the current theme, read once when the code loads (see `current.ts`).
 * The override of the brand (`src/app/override/theme.ts`) declares its themes, each one of a level (1D / 2D): the user can choose one,
 * else the app shows the one that suits the levels of its structures.
 */
import { currentTheme } from './current';

export {
  applyAccountTheme,
  getCurrentThemeIndex,
  getThemeColorShades,
  getThemes,
  isLegacyTheme,
  isThemeColorName,
  navBarActionColor,
  setTheme,
} from './current';
export { defaultTheme } from './default';
export { THEME_LEVEL } from './selection';
export type {
  CustomThemeOverride,
  EntAppTheme,
  IButtonColors,
  ICheckboxColors,
  IControlColors,
  IntentIcon,
  ISelectionColors,
  IShades,
  ITheme,
  MoodName,
  ThemeColorName,
  ThemeLevel,
} from './types';

export default currentTheme;
