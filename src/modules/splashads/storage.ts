/**
 * Storage of the splashads shown (`Storage.device`, namespace and key `splashads`): one entry per platform. Internal to the module.
 */
import { Storage } from '~/framework/util/storage';

import type { SplashadsData, SplashadsEntry } from './model';

interface SplashadsStorageData {
  splashads: SplashadsData;
}

const storage = Storage.device<SplashadsStorageData>({ namespace: 'splashads' });

const SPLASHADS_KEY = 'splashads';

export const readSplashadsData = (): SplashadsData => storage.getJSON(SPLASHADS_KEY) ?? {};

export const writeSplashadsEntry = (platformName: string, entry: SplashadsEntry) => {
  const splashads = readSplashadsData();
  splashads[platformName] = entry;
  storage.setJSON(SPLASHADS_KEY, splashads);
};
