/**
 * What the splashads module does: show the page of the day once the session started, and find it again for « Mon compte ».
 */
import { Temporal } from '@js-temporal/polyfill';
import i18n from 'i18next';

import type { SessionNavigation } from '~/app/module/types';
import { Platform } from '~/framework/util/appConf';
import { AccountType } from '~/modules/auth/model';

import { getSplashadsLanguage, getSplashadsUrl, isShownToday, shouldFetchSplashads, toSplashadsDate } from './model/business';
import { splashadsService } from './service';
import { readSplashadsData, writeSplashadsEntry } from './storage';

/** Delay before the modal opens, once the page is known to exist. */
const SHOW_DELAY_MS = 2000;

/**
 * Opens the splashads modal, 2 s later, unless the session ended meanwhile.
 * They are recorded as shown only when the modal opens: a session that ends before lets the next one show them.
 */
const showSplashads = (navigation: SessionNavigation, signal: AbortSignal, platformName: string, url: string) => {
  setTimeout(() => {
    if (signal.aborted) return;
    writeSplashadsEntry(platformName, { date: toSplashadsDate(Temporal.Now.zonedDateTimeISO()), url });
    navigation.navigate('splashads', { resourceUri: url });
  }, SHOW_DELAY_MS);
};

/**
 * Shows the splashads of the day, if the platform has some for the profile of the user and they were not shown today.
 * Called when a session starts (`onSessionStart`). Never throws: a page that is missing or too slow is only logged.
 */
export const checkAndShowSplashAds = async (
  platform: Platform,
  userType: AccountType,
  navigation: SessionNavigation,
  signal: AbortSignal,
) => {
  if (!platform.splashads || !userType) return;
  if (!shouldFetchSplashads(platform.splashads, readSplashadsData()[platform.name], Temporal.Now.zonedDateTimeISO())) {
    console.debug(`[Splashads]: Splash still shown for today`);
    return;
  }
  const language = getSplashadsLanguage(i18n.language);
  if (!language) {
    console.debug(`[Splashads]: No splashads in this language: ${i18n.language}`);
    return;
  }
  const url = getSplashadsUrl(platform.splashads, userType, language);
  try {
    if (!(await splashadsService.page.exists(url, signal))) {
      console.error(`[Splashads]: Failed to fetch splashads: status is not 200`);
      return;
    }
  } catch (error) {
    if (!signal.aborted) console.error(`[Splashads]: Failed to fetch splashads: ${error instanceof Error ? error.message : error}`);
    return;
  }
  showSplashads(navigation, signal, platform.name, url);
};

/** The page of the splashads shown today on the platform, or `undefined` if none was shown today. */
export const getTodaySplashadsUrl = (platformName: string) => {
  const entry = readSplashadsData()[platformName];
  return isShownToday(entry, Temporal.Now.zonedDateTimeISO()) ? entry?.url : undefined;
};
