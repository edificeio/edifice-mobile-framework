import { buildThemes, isLegacyThemeOverride } from './build';
import { defaultTheme } from './default';
import { THEME_LEVEL } from './selection';
import type { CustomThemeOverride } from './types';

describe('buildThemes', () => {
  it('gives the default theme alone when the override declares none', () => {
    const themes = buildThemes([]);
    expect(themes).toHaveLength(1);
    expect(themes[0].level).toBe(THEME_LEVEL.SECOND_DEGREE);
    expect(themes[0].is1D).toBe(false);
    expect(themes[0].palette.primary).toEqual(defaultTheme.palette.primary);
  });

  it('keeps the order of the override', () => {
    const themes = buildThemes([
      { displayName: 'theme-a', level: THEME_LEVEL.FIRST_DEGREE },
      { displayName: 'theme-b', level: THEME_LEVEL.SECOND_DEGREE },
    ]);
    expect(themes.map(({ displayName, is1D, level }) => ({ displayName, is1D, level }))).toEqual([
      { displayName: 'theme-a', is1D: true, level: THEME_LEVEL.FIRST_DEGREE },
      { displayName: 'theme-b', is1D: false, level: THEME_LEVEL.SECOND_DEGREE },
    ]);
  });

  it('gives each theme the wording of the moods of its level', () => {
    const [theme1D, theme2D] = buildThemes([
      { displayName: '1d', level: THEME_LEVEL.FIRST_DEGREE },
      { displayName: '2d', level: THEME_LEVEL.SECOND_DEGREE },
    ]);
    expect(theme1D.moods.happy).toEqual({ label: 'user-profile-mood-happy-1d', notification: 'timeline-notiftype-mood-happy-1d' });
    expect(theme2D.moods.happy).toEqual({ label: 'user-profile-mood-happy-2d', notification: 'timeline-notiftype-mood-happy-2d' });
  });

  it('computes the values of the theme from the palette of the override', () => {
    const [theme] = buildThemes([
      { displayName: 'x', level: THEME_LEVEL.SECOND_DEGREE, palette: { primary: { regular: '#123456' } } },
    ]);
    expect(theme.ui.button.background).toBe('#123456');
    expect(theme.ui.navigation.navBar.background).toBe('#123456');
  });

  it('uses the primary color as the accent one, unless the override declares it', () => {
    const [withoutAccent, withAccent] = buildThemes([
      { displayName: 'a', level: THEME_LEVEL.SECOND_DEGREE },
      { displayName: 'b', level: THEME_LEVEL.SECOND_DEGREE, palette: { accent: { regular: '#1C1C73' } } },
    ]);
    expect(withoutAccent.palette.accent).toEqual(withoutAccent.palette.primary);
    expect(withAccent.palette.accent.regular).toBe('#1C1C73');
  });

  it('completes an accent that the override only partly declares with the shades of the primary color', () => {
    const [theme] = buildThemes([
      {
        displayName: 'x',
        level: THEME_LEVEL.SECOND_DEGREE,
        palette: { accent: { regular: '#1C1C73' }, primary: { pale: '#F0F0FF' } },
      },
    ]);
    expect(theme.palette.accent).toEqual({ ...theme.palette.primary, regular: '#1C1C73' });
    expect(theme.palette.accent.pale).toBe('#F0F0FF');
  });

  it('lets the ui values of the override win over the computed ones', () => {
    const override: CustomThemeOverride = {
      displayName: 'x',
      level: THEME_LEVEL.SECOND_DEGREE,
      ui: { navigation: { statusBarStyle: 'dark' } },
    };
    const [theme] = buildThemes([override]);
    expect(theme.ui.navigation.statusBarStyle).toBe('dark');
    expect(theme.ui.navigation.tabBar.tintFocus).toBe(theme.palette.primary.regular);
  });

  it('does not change the default theme', () => {
    const primary = { ...defaultTheme.palette.primary };
    buildThemes([{ displayName: 'x', level: THEME_LEVEL.FIRST_DEGREE, palette: { primary: { regular: '#000000' } } }]);
    expect(defaultTheme.palette.primary).toEqual(primary);
    expect(defaultTheme.palette.accent).toBeUndefined();
  });
});

describe('isLegacyThemeOverride', () => {
  it('recognizes the override of a brand in the former format', () => {
    expect(isLegacyThemeOverride({ palette: { primary: { regular: '#3030D1' } } } as object)).toBe(true);
  });

  it('accepts an override that declares themes, or none at all', () => {
    expect(isLegacyThemeOverride({ themes: [{ displayName: 'x', level: THEME_LEVEL.SECOND_DEGREE }] })).toBe(false);
    expect(isLegacyThemeOverride({})).toBe(false);
  });
});
