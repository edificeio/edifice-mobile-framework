/**
 * Rules of the splashads: which page to ask for, and when. Pure: the current time is given (`now`).
 */
import { Temporal } from '@js-temporal/polyfill';

import type { AccountType } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

import type { SplashadsEntry } from '.';

/**
 * Language of the page, by language of the app. The pages exist in French, English and Spanish; Corsican and Italian take
 * the fallback language of the app (`I18n.fallbackLng`). The other languages have no page.
 */
const SPLASHADS_LANGUAGES: Partial<Record<string, string>> = {
  co: I18n.fallbackLng,
  en: 'en',
  es: 'es',
  fr: 'fr',
  it: I18n.fallbackLng,
};

/** The language of the page for the language of the app, or `undefined` if there is no page in this language. */
export const getSplashadsLanguage = (appLanguage: string) => SPLASHADS_LANGUAGES[appLanguage];

/** The page of the day for a profile: `<splashads of the platform>/<profile>/<language>/`, in lower case. */
export const getSplashadsUrl = (baseUrl: string, userType: AccountType, language: string) =>
  `${baseUrl}/${userType}/${language}/`.toLocaleLowerCase();

/** The date stored for the day of `now`: the start of the local day, as an ISO instant with milliseconds (see `SplashadsEntry`). */
export const toSplashadsDate = (now: Temporal.ZonedDateTime) =>
  now.startOfDay().toInstant().toString({ fractionalSecondDigits: 3 });

/** Whether the stored date is before the start of the day of `now`. A date that cannot be read is not. */
const isBeforeToday = (date: string, now: Temporal.ZonedDateTime) => {
  try {
    return Temporal.Instant.compare(now.startOfDay().toInstant(), Temporal.Instant.from(date)) > 0;
  } catch {
    return false;
  }
};

/**
 * Whether the page of the day must be asked for: it was never checked on the platform, or before today.
 * A platform whose `splashads` contains `test` asks at each session, to test the page.
 */
export const shouldFetchSplashads = (baseUrl: string, entry: SplashadsEntry | undefined, now: Temporal.ZonedDateTime) =>
  !entry || isBeforeToday(entry.date, now) || baseUrl.includes('test');

/**
 * Whether the page was found (and shown) on the day of `now`: « Mon compte » offers to show it again. An entry without `available`
 * was written by a former version, only when the page was shown (see `SplashadsEntry`).
 */
export const isAvailableToday = (entry: SplashadsEntry | undefined, now: Temporal.ZonedDateTime) =>
  entry !== undefined && entry.date === toSplashadsDate(now) && (entry.available ?? true);
