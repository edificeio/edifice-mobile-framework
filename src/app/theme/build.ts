/**
 * Builds the themes of the app from the override of the brand.
 */
import deepmerge from 'deepmerge';

import { defaultTheme } from './default';
import type { CustomThemeOverride, ITheme, ThemeInitializer, ThemesOverride } from './types';

/**
 * Whether the override of the brand is in the format that came before the themes (`{ palette, color, init }`, one theme), which is not
 * read anymore: such an override declares values but no `themes`. An empty override (no brand) is not one.
 */
export const isLegacyThemeOverride = (override: ThemesOverride): boolean =>
  override.themes === undefined && Object.keys(override).length > 0;

/**
 * Each theme is the default theme merged with what the override declares for it, in the order of the override (a theme is stored by its
 * index). An override that declares none gives a single theme: the default one.
 * The override is merged twice: before `init`, so the values that `init` computes from the palette and the level use the ones of the
 * override; after `init`, so the `ui` and `color` values that the override declares win over the computed ones.
 */
export const buildThemes = (overrides: readonly CustomThemeOverride[]): ITheme[] =>
  overrides.length
    ? overrides.map(override =>
        deepmerge<ITheme, CustomThemeOverride>(
          deepmerge<ThemeInitializer, CustomThemeOverride>(defaultTheme, override).init(),
          override,
        ),
      )
    : [deepmerge<ThemeInitializer, object>(defaultTheme, {}).init()];
