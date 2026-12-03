/**
 * Replaces `storage.ts` in every test (`jest/setup.ts`): the theme is read from the device storage when its code loads, and the real
 * storage needs the device. Nothing is stored, so the tests see the first theme.
 * A test that checks what the theme stores asserts on the `write` mocks below, or loads the real storage with
 * `jest.unmock('~/app/theme/storage')` (as `storage.test.ts` does).
 */

export const appliedThemeStorage = {
  read: (): number | undefined => undefined,
  write: jest.fn(),
};

export const chosenThemeStorage = {
  read: (): number | undefined => undefined,
  write: jest.fn(),
};
