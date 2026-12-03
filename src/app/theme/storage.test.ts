import type { FakeStorageLib } from '~/test-utils/fake-storage-lib';

import type * as StorageModule from './storage';

// The real storage of the theme (the other tests get the fake one, see `jest/setup.ts`), on the same fakes as `loadStorageModules`,
// loaded together with it (it must be created by the same `Storage`)
jest.unmock('./storage');
jest.mock('~/framework/util/storage/mmkv');
jest.mock('~/framework/util/tracker', () => ({ Trackers: { trackDebugEvent: jest.fn() } }));

const setup = () => {
  let loaded!: { lib: FakeStorageLib; storage: typeof StorageModule };
  jest.isolateModules(() => {
    loaded = {
      lib: require('~/framework/util/storage/mmkv').mmkvInstance,
      storage: require('./storage'),
    };
  });
  loaded.lib.reset();
  return loaded;
};

// The keys that dev/comm wrote: a theme chosen with one of its builds must be found again
describe('the storage of the theme', () => {
  it('keeps the theme applied on the device under the raw key `theme`', () => {
    const { lib, storage } = setup();
    storage.appliedThemeStorage.write(1);
    expect(lib.data.get('theme')).toBe(1);
    lib.set('theme', 0);
    expect(storage.appliedThemeStorage.read()).toBe(0);
  });

  it('keeps the theme chosen for an account under `@<account>.user.theme`', () => {
    const { lib, storage } = setup();
    storage.chosenThemeStorage.write('acc1', 1);
    expect(lib.data.get('@acc1.user.theme')).toBe(1);
    lib.set('@acc2.user.theme', 0);
    expect(storage.chosenThemeStorage.read('acc2')).toBe(0);
  });

  it('gives nothing when nothing was stored', () => {
    const { storage } = setup();
    expect(storage.appliedThemeStorage.read()).toBeUndefined();
    expect(storage.chosenThemeStorage.read('acc1')).toBeUndefined();
  });
});
