import type { IntegratedGrade, IntegratedLesson } from '~/framework/modules/edificepronote/service/types';

// Dates carry no time zone on purpose: they are read in the zone of the machine that runs the tests.
export const lesson = (start: string, end: string, overrides: Partial<IntegratedLesson> = {}): IntegratedLesson => ({
  canceled: false,
  color: null,
  end,
  id: `${start}-${overrides.subject ?? 'lesson'}`,
  rooms: [],
  start,
  status: null,
  subject: 'Mathématiques',
  teachers: [],
  test: false,
  ...overrides,
});

export const grade = (value: number | null, overrides: Partial<IntegratedGrade> = {}): IntegratedGrade => ({
  classAverage: null,
  coefficient: 1,
  comment: '',
  date: '2026-03-02T10:00:00',
  id: `grade-${Math.random()}`,
  isBonus: false,
  isOptional: false,
  mark: { kind: 'grade', value },
  max: null,
  min: null,
  outOf: 20,
  subject: 'Mathématiques',
  ...overrides,
});
