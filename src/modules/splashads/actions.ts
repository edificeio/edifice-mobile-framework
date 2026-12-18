/**
 * What the splashads module does: show the page of the day once the session started, and tell « Mon compte » whether it can show it
 * again.
 */
import { Temporal } from '@js-temporal/polyfill';
import i18n from 'i18next';

import type { SessionNavigation } from '~/app/module-toolkit/types';
import { Platform } from '~/framework/util/appConf';
import { AccountType, type AuthActiveAccount } from '~/modules/auth/model';

import { getSplashadsLanguage, getSplashadsUrl, isAvailableToday, shouldFetchSplashads, toSplashadsDate } from './model/business';
import { splashadsService } from './service';
import { readSplashadsData, writeSplashadsEntry } from './storage';

/** Delay before the modal opens, once the page is known to exist. */
const SHOW_DELAY_MS = 2000;

/**
 * The page of the day for a profile on a platform, in the language of the app: computed, never stored.
 * @returns the url, `undefined` if the platform has no splashads or the language of the app has no page.
 */
export const getCurrentSplashadsUrl = (platform: Platform, userType: AccountType) => {
  if (!platform.splashads) return undefined;
  const language = getSplashadsLanguage(i18n.language);
  return language ? getSplashadsUrl(platform.splashads, userType, language) : undefined;
};

/**
 * Opens the splashads modal, 2 s later, unless the session ended meanwhile.
 * They are recorded as found only when the modal opens: a session that ends before lets the next one show them.
 */
const showSplashads = (navigation: SessionNavigation, signal: AbortSignal, platformName: string) => {
  setTimeout(() => {
    if (signal.aborted) return;
    writeSplashadsEntry(platformName, { available: true, date: toSplashadsDate(Temporal.Now.zonedDateTimeISO()) });
    navigation.navigate('splashads');
  }, SHOW_DELAY_MS);
};

/**
 * Shows the splashads of the day, if the platform has some for the profile of the user and they were not checked today.
 * The result of the check is stored for the day: found (when the modal opens) or not. A request that fails stores nothing: the next
 * session checks again.
 * Called when a session starts (`sessionEffect`). Never throws: a page that is missing or too slow is only logged.
 */
export const checkAndShowSplashAds = async (
  platform: Platform,
  userType: AccountType,
  navigation: SessionNavigation,
  signal: AbortSignal,
) => {
  if (!platform.splashads || !userType) return;
  if (!shouldFetchSplashads(platform.splashads, readSplashadsData()[platform.name], Temporal.Now.zonedDateTimeISO())) {
    console.debug(`[Splashads]: Splash already checked today`);
    return;
  }
  const url = getCurrentSplashadsUrl(platform, userType);
  if (!url) {
    console.debug(`[Splashads]: No splashads in this language: ${i18n.language}`);
    return;
  }
  let exists: boolean;
  try {
    exists = await splashadsService.page.exists(url, signal);
  } catch (error) {
    if (!signal.aborted) console.error(`[Splashads]: Failed to fetch splashads: ${error instanceof Error ? error.message : error}`);
    return;
  }
  if (!exists) {
    console.debug(`[Splashads]: No splashads today`);
    writeSplashadsEntry(platform.name, { available: false, date: toSplashadsDate(Temporal.Now.zonedDateTimeISO()) });
    return;
  }
  showSplashads(navigation, signal, platform.name);
};

/**
 * Whether the splashads of the day were found on the platform of the session, and can be shown again (« Annonce du jour » in « Mon
 * compte », `if` of the link of `entries.userMenu`). Synchronous: reads the result of the last check (`checkAndShowSplashAds`).
 */
export const hasTodaySplashads = (session: AuthActiveAccount) =>
  isAvailableToday(readSplashadsData()[session.platform.name], Temporal.Now.zonedDateTimeISO()) &&
  getCurrentSplashadsUrl(session.platform, session.user.type) !== undefined;
