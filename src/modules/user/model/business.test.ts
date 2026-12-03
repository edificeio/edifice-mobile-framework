import { canSwitchTheme, SWITCH_THEME_RIGHT } from './business';

describe('canSwitchTheme', () => {
  const withRight = [{ name: 'another-right' }, { name: SWITCH_THEME_RIGHT }];

  it('lets the user choose when the brand has several themes and the user has the right', () => {
    expect(canSwitchTheme(withRight, 2)).toBe(true);
  });

  it('does not when the brand has a single theme', () => {
    expect(canSwitchTheme(withRight, 1)).toBe(false);
  });

  it('does not without the right', () => {
    expect(canSwitchTheme([{ name: 'another-right' }], 2)).toBe(false);
    expect(canSwitchTheme([], 2)).toBe(false);
  });
});
