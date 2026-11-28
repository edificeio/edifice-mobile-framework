import type { IntegratedLesson } from '~/framework/modules/edificepronote/service/types';

import { localDayKey, minutesBetween } from './format';

const SCHOOL_DAYS = 5;
const BREAK_MIN_MINUTES = 30;
const LUNCH_HOUR = 11;
const AFTERNOON_HOUR = 14;
const EVENING_HOUR = 18;

export type BreakMoment = 'morning' | 'lunch' | 'afternoon' | 'evening';

export type TimetableEntry =
  | { kind: 'lesson'; lesson: IntegratedLesson }
  | { kind: 'break'; start: string; end: string; moment: BreakMoment };

export type TimetableDay = {
  key: string;
  date: string;
  lessons: IntegratedLesson[];
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const mondayOf = (iso: string) => {
  const date = new Date(iso);
  date.setHours(0, 0, 0, 0);
  return addDays(date, -((date.getDay() + 6) % 7));
};

const weekdayOffset = (iso: string) => (new Date(iso).getDay() + 6) % 7;

// PRONOTE only sends lessons: the week is rebuilt from them, weekend days only when they have lessons.
export const timetableDays = (lessons: IntegratedLesson[]): TimetableDay[] => {
  if (lessons.length === 0) return [];
  const monday = mondayOf(lessons[0].start);
  const byDay = new Map<string, IntegratedLesson[]>();
  for (const lesson of lessons) {
    const key = localDayKey(lesson.start);
    byDay.set(key, [...(byDay.get(key) ?? []), lesson]);
  }
  const dayCount = Math.max(SCHOOL_DAYS, ...lessons.map(({ start }) => weekdayOffset(start) + 1));
  return Array.from({ length: dayCount }, (_, offset) => {
    const date = addDays(monday, offset);
    const key = localDayKey(date);
    return { date: date.toISOString(), key, lessons: byDay.get(key) ?? [] };
  });
};

export const defaultDayKey = (days: TimetableDay[], now = new Date()) => {
  const today = localDayKey(now);
  const withLessons = days.filter(({ lessons }) => lessons.length > 0);
  return (withLessons.find(({ key }) => key >= today) ?? withLessons[0])?.key;
};

const breakMoment = (iso: string): BreakMoment => {
  const hour = new Date(iso).getHours();
  if (hour < LUNCH_HOUR) return 'morning';
  if (hour < AFTERNOON_HOUR) return 'lunch';
  if (hour < EVENING_HOUR) return 'afternoon';
  return 'evening';
};

const later = (first: string, second: string) => (new Date(second) > new Date(first) ? second : first);

// Lessons must be sorted by start; parallel group lessons count as busy time.
export const withBreaks = (lessons: IntegratedLesson[]): TimetableEntry[] => {
  const entries: TimetableEntry[] = [];
  let busyUntil: string | null = null;
  for (const lesson of lessons) {
    if (busyUntil && minutesBetween(busyUntil, lesson.start) > BREAK_MIN_MINUTES) {
      entries.push({ end: lesson.start, kind: 'break', moment: breakMoment(busyUntil), start: busyUntil });
    }
    entries.push({ kind: 'lesson', lesson });
    busyUntil = busyUntil ? later(busyUntil, lesson.end) : lesson.end;
  }
  return entries;
};

export const lessonTags = (lesson: IntegratedLesson, testLabel: string) =>
  [lesson.test ? testLabel : null, lesson.canceled ? null : lesson.status].filter((tag): tag is string => Boolean(tag));
