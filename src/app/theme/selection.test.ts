import { isValidThemeIndex, pickThemeIndex, resolveThemeLevel, THEME_LEVEL } from './selection';

const { FIRST_DEGREE, SECOND_DEGREE } = THEME_LEVEL;

describe('resolveThemeLevel', () => {
  it('gives the 1st degree when every structure of the user is of the 1st degree', () => {
    expect(resolveThemeLevel([1])).toBe(THEME_LEVEL.FIRST_DEGREE);
    expect(resolveThemeLevel([1, 1])).toBe(THEME_LEVEL.FIRST_DEGREE);
  });

  it('gives the 2nd degree as soon as one structure is of the 2nd degree', () => {
    expect(resolveThemeLevel([2])).toBe(THEME_LEVEL.SECOND_DEGREE);
    expect(resolveThemeLevel([1, 2])).toBe(THEME_LEVEL.SECOND_DEGREE);
  });

  it('gives the 2nd degree when the levels are unknown', () => {
    expect(resolveThemeLevel(undefined)).toBe(THEME_LEVEL.SECOND_DEGREE);
    expect(resolveThemeLevel([])).toBe(THEME_LEVEL.SECOND_DEGREE);
  });

  it('reads the levels sent as strings', () => {
    expect(resolveThemeLevel(['1'])).toBe(THEME_LEVEL.FIRST_DEGREE);
    expect(resolveThemeLevel(['1', '2'])).toBe(THEME_LEVEL.SECOND_DEGREE);
  });
});

describe('isValidThemeIndex', () => {
  const themes = [{}, {}];

  it('accepts the index of a theme', () => {
    expect(isValidThemeIndex(themes, 0)).toBe(true);
    expect(isValidThemeIndex(themes, 1)).toBe(true);
  });

  it.each([undefined, -1, 2, 0.5, NaN])('refuses %p', index => {
    expect(isValidThemeIndex(themes, index)).toBe(false);
  });
});

describe('pickThemeIndex', () => {
  // As the brands declare them: the 2nd degree first, or the 1st degree first (`one`)
  const themes = [{ level: SECOND_DEGREE }, { level: FIRST_DEGREE }];

  it('picks the theme the user chose, whatever its level', () => {
    expect(pickThemeIndex(themes, { currentIndex: 0, preferredIndex: 1, structuresLevels: [2] })).toBe(1);
    expect(pickThemeIndex(themes, { currentIndex: 1, preferredIndex: 0, structuresLevels: [1] })).toBe(0);
  });

  it('picks the first theme of the level of the structures when the user chose none', () => {
    expect(pickThemeIndex(themes, { currentIndex: 0, preferredIndex: undefined, structuresLevels: [1] })).toBe(1);
    expect(pickThemeIndex(themes, { currentIndex: 1, preferredIndex: undefined, structuresLevels: [1, 2] })).toBe(0);
  });

  it('picks the first theme of the level when several themes have it', () => {
    const severalPerLevel = [{ level: SECOND_DEGREE }, { level: FIRST_DEGREE }, { level: FIRST_DEGREE }];
    expect(pickThemeIndex(severalPerLevel, { currentIndex: 2, preferredIndex: undefined, structuresLevels: [1] })).toBe(1);
  });

  it('ignores a choice that is no longer one of the themes', () => {
    expect(pickThemeIndex(themes, { currentIndex: 0, preferredIndex: 5, structuresLevels: [1] })).toBe(1);
  });

  it('keeps the current theme when no theme has the level of the structures', () => {
    const only2D = [{ level: SECOND_DEGREE }, { level: SECOND_DEGREE }];
    expect(pickThemeIndex(only2D, { currentIndex: 1, preferredIndex: undefined, structuresLevels: [1] })).toBe(1);
  });
});
