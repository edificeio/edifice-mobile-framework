import moment from 'moment';

// Loaded through Jest: TypeScript has no declaration for moment's locale files.
jest.requireActual('moment/locale/fr');

import {
  daysFromToday,
  formatDay,
  formatDuration,
  formatPoints,
  formatWeekRange,
  groupByDay,
  localDayKey,
  minutesBetween,
  weekStartDay,
} from '~/framework/modules/edificepronote/utils/format';

beforeEach(() => {
  moment.locale('fr');
});

describe('formatDuration', () => {
  it('writes minutes, hours or both', () => {
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(120)).toBe('2 h');
    expect(formatDuration(95)).toBe('1 h 35');
    expect(formatDuration(65)).toBe('1 h 05');
  });
});

describe('formatPoints', () => {
  it('keeps two decimals at most, with the decimal sign of the language', () => {
    expect(formatPoints(15)).toBe('15');
    expect(formatPoints(12.5)).toBe('12,5');
    expect(formatPoints(40 / 3)).toBe('13,33');

    moment.locale('en');
    expect(formatPoints(12.5)).toBe('12.5');
  });
});

describe('week dates', () => {
  it('reads a Monday midnight shifted by the time zone as that Monday', () => {
    expect(localDayKey(weekStartDay('2026-03-01T23:00:00'))).toBe('2026-03-02');
    expect(localDayKey(weekStartDay('2026-03-02T01:00:00'))).toBe('2026-03-02');
  });

  it('writes the school week, from Monday to Friday', () => {
    expect(formatWeekRange('2026-03-02T00:00:00')).toBe('2–6 mars');
    expect(formatWeekRange('2026-03-30T00:00:00')).toBe('30 mars – 3 avr.');
  });

  it('capitalizes a full day', () => {
    expect(formatDay('2026-03-02T08:00:00')).toBe('Lundi 2 mars');
  });
});

describe('day arithmetic', () => {
  it('counts the minutes between two instants', () => {
    expect(minutesBetween('2026-03-02T08:00:00', '2026-03-02T09:30:00')).toBe(90);
  });

  it('counts whole days whatever the time of day', () => {
    const now = new Date('2026-03-02T23:30:00');

    expect(daysFromToday('2026-03-02T00:10:00', now)).toBe(0);
    expect(daysFromToday('2026-03-03T00:10:00', now)).toBe(1);
    expect(daysFromToday('2026-02-28T18:00:00', now)).toBe(-2);
  });
});

describe('groupByDay', () => {
  it('groups sorted items by local day, in their first-seen order', () => {
    const groups = groupByDay(['2026-03-02T08:00:00', '2026-03-02T15:00:00', '2026-03-03T08:00:00'], date => date);

    expect(groups.map(({ key }) => key)).toEqual(['2026-03-02', '2026-03-03']);
    expect(groups[0].items).toHaveLength(2);
    expect(groups[0].date).toBe('2026-03-02T08:00:00');
  });
});
