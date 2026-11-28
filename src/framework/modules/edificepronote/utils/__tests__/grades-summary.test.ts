import type { IntegratedNotebook, IntegratedSubjectAverage } from '~/framework/modules/edificepronote/service/types';
import { gradesBySubject, latestGrades } from '~/framework/modules/edificepronote/utils/grades';
import { greetingName, missedMinutes, nextLesson, unjustifiedCount } from '~/framework/modules/edificepronote/utils/summary';
import { grade, lesson } from '~/framework/modules/edificepronote/utils/test-fixtures';

const average = (subject: string): IntegratedSubjectAverage => ({
  classAverage: 11,
  color: null,
  outOf: 20,
  student: 13,
  subject,
});

describe('gradesBySubject', () => {
  const oldMaths = grade(10, { date: '2026-03-02T10:00:00', id: 'old', subject: 'Mathématiques' });
  const newMaths = grade(15, { date: '2026-03-05T10:00:00', id: 'new', subject: 'Mathématiques' });
  const sport = grade(18, { id: 'sport', subject: 'EPS' });

  it('follows the order of the averages and sorts the grades newest first', () => {
    const sections = gradesBySubject([oldMaths, newMaths], [average('Français'), average('Mathématiques')]);

    expect(sections.map(({ subject }) => subject)).toEqual(['Français', 'Mathématiques']);
    expect(sections[0].grades).toEqual([]);
    expect(sections[1].grades.map(({ id }) => id)).toEqual(['new', 'old']);
  });

  it('adds a subject that has grades but no average', () => {
    const sections = gradesBySubject([sport], [average('Mathématiques')]);

    expect(sections[1]).toMatchObject({ average: null, subject: 'EPS' });
  });

  it('keeps the latest grades only', () => {
    expect(latestGrades([oldMaths, newMaths], 1).map(({ id }) => id)).toEqual(['new']);
  });
});

describe('nextLesson', () => {
  const lessons = [
    lesson('2026-03-02T08:00:00', '2026-03-02T09:00:00', { subject: 'Français' }),
    lesson('2026-03-02T09:00:00', '2026-03-02T10:00:00', { canceled: true, subject: 'EPS' }),
    lesson('2026-03-02T10:00:00', '2026-03-02T11:00:00', { subject: 'Mathématiques' }),
  ];

  it('counts the lesson under way as the next one', () => {
    expect(nextLesson(lessons, new Date('2026-03-02T08:30:00'))?.subject).toBe('Français');
  });

  it('skips the canceled lessons', () => {
    expect(nextLesson(lessons, new Date('2026-03-02T09:10:00'))?.subject).toBe('Mathématiques');
  });

  it('has no next lesson once the week is over', () => {
    expect(nextLesson(lessons, new Date('2026-03-02T12:00:00'))).toBeUndefined();
  });
});

describe('notebook counts', () => {
  const notebook: IntegratedNotebook = {
    absences: [
      { end: '', id: 'a1', justified: true, missedMinutes: 60, reason: null, start: '' },
      { end: '', id: 'a2', justified: false, missedMinutes: 120, reason: null, start: '' },
    ],
    delays: [{ date: '', id: 'd1', justified: false, minutes: 5, reason: null }],
    periodId: null,
    periods: [],
    punishments: [],
  };

  it('counts the absences and delays left to justify', () => {
    expect(unjustifiedCount(notebook)).toBe(2);
  });

  it('adds the missed lesson time up', () => {
    expect(missedMinutes(notebook.absences)).toBe(180);
    expect(missedMinutes(notebook.absences, { unjustifiedOnly: true })).toBe(120);
  });
});

describe('greetingName', () => {
  it('keeps the given names of a "NOM Prénom" name', () => {
    expect(greetingName('DUPONT Jean-Marc')).toBe('Jean-Marc');
    expect(greetingName('DE LA FONTAINE Marie Anne')).toBe('Marie Anne');
  });

  it('keeps a name written in capitals only', () => {
    expect(greetingName('MARTIN')).toBe('MARTIN');
  });
});
