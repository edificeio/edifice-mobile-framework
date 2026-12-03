/**
 * Replaces the package `react-native-restart` in every test (see `moduleNameMapper` of `jest.config.js`): restarting the app is native.
 */

const RNRestart = {
  getReason: jest.fn(async (): Promise<string | null> => null),
  restart: jest.fn(),
};

export default RNRestart;
