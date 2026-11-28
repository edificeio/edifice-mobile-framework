import type { IntegratedGrade, IntegratedMarkKind } from '~/framework/modules/edificepronote/service/types';

import { localDayKey } from './format';

export const AVERAGE_MODES = ['subjects', 'weighted', 'median'] as const;
export type AverageMode = (typeof AVERAGE_MODES)[number];

export type AveragePoint = { date: string; value: number };

type CountedGrade = {
  subject: string;
  value: number;
  coefficient: number;
  isBonus: boolean;
  isOptional: boolean;
};

const TWENTY = 20;
const BONUS_THRESHOLD = 10;
const ZERO_MARKS: readonly IntegratedMarkKind[] = ['absent-zero', 'unreturned-zero'];

export const onTwenty = (grade: IntegratedGrade): number | null => {
  if (ZERO_MARKS.includes(grade.mark.kind)) return 0;
  if (grade.mark.kind !== 'grade' || grade.mark.value === null) return null;
  if (!grade.outOf) return null;
  return (grade.mark.value * TWENTY) / grade.outOf;
};

const toCounted = (grades: IntegratedGrade[]): CountedGrade[] =>
  grades.flatMap(grade => {
    const value = onTwenty(grade);
    return value === null || grade.coefficient <= 0 ? [] : [{ ...grade, value }];
  });

// PRONOTE's rules: an optional grade only counts when it raises the average,
// a bonus grade only adds its points above ten.
const weightedAverage = (grades: CountedGrade[]): number | null => {
  const regular = grades.filter(({ isBonus, isOptional }) => !isBonus && !isOptional);
  let points = regular.reduce((sum, { coefficient, value }) => sum + value * coefficient, 0);
  let weight = regular.reduce((sum, { coefficient }) => sum + coefficient, 0);
  const optional = grades
    .filter(({ isBonus, isOptional }) => !isBonus && isOptional)
    .sort((left, right) => right.value - left.value);
  for (const { coefficient, value } of optional) {
    if (weight > 0 && value <= points / weight) break;
    points += value * coefficient;
    weight += coefficient;
  }
  if (weight === 0) return null;
  const bonus = grades
    .filter(({ isBonus }) => isBonus)
    .reduce((sum, { coefficient, value }) => sum + Math.max(0, value - BONUS_THRESHOLD) * coefficient, 0);
  return Math.min(TWENTY, (points + bonus) / weight);
};

const mean = (values: number[]) => (values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null);

const median = (values: number[]) => {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const subjectsAverage = (grades: CountedGrade[]) => {
  const bySubject = new Map<string, CountedGrade[]>();
  for (const grade of grades) {
    bySubject.set(grade.subject, [...(bySubject.get(grade.subject) ?? []), grade]);
  }
  return mean([...bySubject.values()].map(weightedAverage).filter((value): value is number => value !== null));
};

// An estimate: PRONOTE also weighs subjects with coefficients it does not send.
export const estimatedAverage = (grades: IntegratedGrade[], mode: AverageMode): number | null => {
  const counted = toCounted(grades);
  if (mode === 'weighted') return weightedAverage(counted);
  if (mode === 'median') return median(counted.filter(({ isBonus }) => !isBonus).map(({ value }) => value));
  return subjectsAverage(counted);
};

export const averageHistory = (grades: IntegratedGrade[], mode: AverageMode): AveragePoint[] => {
  const sorted = [...grades].sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime());
  return sorted.flatMap((grade, index) => {
    const next = sorted[index + 1];
    if (next && localDayKey(next.date) === localDayKey(grade.date)) return [];
    const value = estimatedAverage(sorted.slice(0, index + 1), mode);
    return value === null ? [] : [{ date: grade.date, value }];
  });
};
