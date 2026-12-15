import { Temporal } from '@js-temporal/polyfill';
import moment from 'moment';

import { AccountType } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

import { getSplashadsLanguage, getSplashadsUrl, isAvailableToday, shouldFetchSplashads, toSplashadsDate } from './business';

// `~/util/i18n` cannot load in Jest (ESM dependency): only its fallback language is read
jest.mock('~/util/i18n', () => ({ I18n: { fallbackLng: 'en' } }));

const PARIS = 'Europe/Paris';
const at = (isoDateTime: string, timeZone = PARIS) => Temporal.PlainDateTime.from(isoDateTime).toZonedDateTime(timeZone);
const BASE_URL = 'https://edifice.io/mobile/splashads';

describe('getSplashadsLanguage', () => {
  it('gives the language of the page for the languages that have one', () => {
    expect(getSplashadsLanguage('fr')).toBe('fr');
    expect(getSplashadsLanguage('en')).toBe('en');
    expect(getSplashadsLanguage('es')).toBe('es');
  });

  it('gives the fallback language of the app for Corsican and Italian', () => {
    expect(getSplashadsLanguage('co')).toBe(I18n.fallbackLng);
    expect(getSplashadsLanguage('it')).toBe(I18n.fallbackLng);
  });

  it('gives nothing for the other languages', () => {
    expect(getSplashadsLanguage('de')).toBeUndefined();
    expect(getSplashadsLanguage('pt')).toBeUndefined();
    expect(getSplashadsLanguage('fr-MQ')).toBeUndefined();
  });
});

describe('getSplashadsUrl', () => {
  it('builds the page of the profile and the language, in lower case', () => {
    expect(getSplashadsUrl('https://Edifice.io/Mobile/Splashads', AccountType.Student, 'fr')).toBe(
      'https://edifice.io/mobile/splashads/student/fr/',
    );
  });
});

describe('toSplashadsDate', () => {
  it('gives the start of the local day, as an instant with milliseconds', () => {
    expect(toSplashadsDate(at('2026-12-05T15:42:10'))).toBe('2026-12-04T23:00:00.000Z');
  });

  it('writes what the former version wrote (`moment().startOf("day")` in JSON)', () => {
    const now = Temporal.Now.zonedDateTimeISO();
    expect(toSplashadsDate(now)).toBe(moment(now.epochMilliseconds).startOf('day').toISOString());
  });
});

describe('shouldFetchSplashads', () => {
  const now = at('2026-12-05T15:42:10');

  it('fetches when the page was never checked on the platform', () => {
    expect(shouldFetchSplashads(BASE_URL, undefined, now)).toBe(true);
  });

  it('fetches when it was checked before today', () => {
    expect(shouldFetchSplashads(BASE_URL, { available: true, date: '2026-12-03T23:00:00.000Z' }, now)).toBe(true);
  });

  it('does not fetch when it was checked today, found or not', () => {
    expect(shouldFetchSplashads(BASE_URL, { available: true, date: '2026-12-04T23:00:00.000Z' }, now)).toBe(false);
    expect(shouldFetchSplashads(BASE_URL, { available: false, date: '2026-12-04T23:00:00.000Z' }, now)).toBe(false);
  });

  it('fetches at each session on a test address', () => {
    expect(shouldFetchSplashads(`${BASE_URL}/test`, { available: true, date: '2026-12-04T23:00:00.000Z' }, now)).toBe(true);
  });

  it('does not fetch when the stored date cannot be read, as before', () => {
    expect(shouldFetchSplashads(BASE_URL, { available: true, date: 'not a date' }, now)).toBe(false);
  });
});

describe('isAvailableToday', () => {
  const now = at('2026-12-05T08:00:00');

  it('is true when the page was found today', () => {
    expect(isAvailableToday({ available: true, date: '2026-12-04T23:00:00.000Z' }, now)).toBe(true);
  });

  it('is false when no page was found today', () => {
    expect(isAvailableToday({ available: false, date: '2026-12-04T23:00:00.000Z' }, now)).toBe(false);
  });

  it('is false when the page was checked another day, or never', () => {
    expect(isAvailableToday({ available: true, date: '2026-12-03T23:00:00.000Z' }, now)).toBe(false);
    expect(isAvailableToday(undefined, now)).toBe(false);
  });

  it('is true for an entry of a former version shown today (`{ date, url }`, without `available`)', () => {
    expect(isAvailableToday({ date: '2026-12-04T23:00:00.000Z', url: 'u' } as never, now)).toBe(true);
  });
});
