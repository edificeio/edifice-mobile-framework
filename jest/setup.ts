/**
 * Globals the code expects, set before any test file runs (see `setupFiles` of `jest.config.js`).
 */

const globals = globalThis as { __DEV__?: boolean; IS_REACT_ACT_ENVIRONMENT?: boolean };

// React Native's own global
globals.__DEV__ = true;

// Tells React that state updates in tests are wrapped in `act` (see `src/test-utils/render-hook.tsx`)
globals.IS_REACT_ACT_ENVIRONMENT = true;

// The theme (`~/app/theme`), that most of the code imports, reads the device storage when it loads: its storage is replaced by the one of
// `src/app/theme/__mocks__/`, which stores nothing (first theme)
jest.mock('~/app/theme/storage');
