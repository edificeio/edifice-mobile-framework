import { lesson } from '~/framework/modules/edificepronote/utils/test-fixtures';
import { defaultDayKey, lessonTags, timetableDays, withBreaks } from '~/framework/modules/edificepronote/utils/timetable';

const MONDAY = '2026-03-02';
const WEDNESDAY = '2026-03-04';
const SATURDAY = '2026-03-07';

describe('timetableDays', () => {
  it('rebuilds the school week from the lessons', () => {
    const days = timetableDays([lesson(`${WEDNESDAY}T08:00:00`, `${WEDNESDAY}T09:00:00`)]);

    expect(days.map(({ key }) => key)).toEqual([MONDAY, '2026-03-03', WEDNESDAY, '2026-03-05', '2026-03-06']);
    expect(days.map(({ lessons }) => lessons.length)).toEqual([0, 0, 1, 0, 0]);
  });

  it('adds the weekend days only when they have lessons', () => {
    const days = timetableDays([
      lesson(`${MONDAY}T08:00:00`, `${MONDAY}T09:00:00`),
      lesson(`${SATURDAY}T08:00:00`, `${SATURDAY}T09:00:00`),
    ]);

    expect(days).toHaveLength(6);
    expect(days[5].key).toBe(SATURDAY);
  });

  it('has no day without lessons', () => {
    expect(timetableDays([])).toEqual([]);
  });
});

describe('defaultDayKey', () => {
  const days = timetableDays([
    lesson(`${MONDAY}T08:00:00`, `${MONDAY}T09:00:00`),
    lesson(`${WEDNESDAY}T08:00:00`, `${WEDNESDAY}T09:00:00`),
  ]);

  it('picks today when it has lessons', () => {
    expect(defaultDayKey(days, new Date(`${WEDNESDAY}T12:00:00`))).toBe(WEDNESDAY);
  });

  it('skips to the next day with lessons', () => {
    expect(defaultDayKey(days, new Date('2026-03-03T12:00:00'))).toBe(WEDNESDAY);
  });

  it('falls back on the first day with lessons once the week is over', () => {
    expect(defaultDayKey(days, new Date('2026-03-08T12:00:00'))).toBe(MONDAY);
  });
});

describe('withBreaks', () => {
  it('inserts a break in a gap longer than half an hour', () => {
    const entries = withBreaks([
      lesson(`${MONDAY}T10:00:00`, `${MONDAY}T12:00:00`),
      lesson(`${MONDAY}T13:30:00`, `${MONDAY}T14:30:00`),
    ]);

    expect(entries.map(({ kind }) => kind)).toEqual(['lesson', 'break', 'lesson']);
    expect(entries[1]).toMatchObject({ end: `${MONDAY}T13:30:00`, moment: 'lunch', start: `${MONDAY}T12:00:00` });
  });

  it('leaves a short gap between two lessons alone', () => {
    const entries = withBreaks([
      lesson(`${MONDAY}T08:00:00`, `${MONDAY}T09:00:00`),
      lesson(`${MONDAY}T09:15:00`, `${MONDAY}T10:15:00`),
    ]);

    expect(entries.map(({ kind }) => kind)).toEqual(['lesson', 'lesson']);
  });

  it('counts a parallel group lesson as busy time', () => {
    const entries = withBreaks([
      lesson(`${MONDAY}T08:00:00`, `${MONDAY}T11:00:00`, { subject: 'Groupe A' }),
      lesson(`${MONDAY}T08:00:00`, `${MONDAY}T09:00:00`, { subject: 'Groupe B' }),
      lesson(`${MONDAY}T11:10:00`, `${MONDAY}T12:00:00`),
    ]);

    expect(entries.map(({ kind }) => kind)).toEqual(['lesson', 'lesson', 'lesson']);
  });
});

describe('lessonTags', () => {
  it('lists the test label then the status', () => {
    const tagged = lesson(`${MONDAY}T08:00:00`, `${MONDAY}T09:00:00`, { status: 'Changement de salle', test: true });

    expect(lessonTags(tagged, 'Évaluation')).toEqual(['Évaluation', 'Changement de salle']);
  });

  it('drops the status of a canceled lesson, shown on its own', () => {
    const canceled = lesson(`${MONDAY}T08:00:00`, `${MONDAY}T09:00:00`, { canceled: true, status: 'Prof. absent' });

    expect(lessonTags(canceled, 'Évaluation')).toEqual([]);
  });
});
