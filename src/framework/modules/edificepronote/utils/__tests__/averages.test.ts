import { averageHistory, estimatedAverage, onTwenty } from '~/framework/modules/edificepronote/utils/averages';
import { grade } from '~/framework/modules/edificepronote/utils/test-fixtures';

describe('onTwenty', () => {
  it('brings a mark back on twenty', () => {
    expect(onTwenty(grade(15))).toBe(15);
    expect(onTwenty(grade(8, { outOf: 10 }))).toBe(16);
  });

  it('counts an unjustified absence as a zero', () => {
    expect(onTwenty(grade(null, { mark: { kind: 'absent-zero', value: null } }))).toBe(0);
  });

  it('ignores a mark without points or without a scale', () => {
    expect(onTwenty(grade(null, { mark: { kind: 'absent', value: null } }))).toBeNull();
    expect(onTwenty(grade(12, { outOf: null }))).toBeNull();
  });
});

describe('estimatedAverage', () => {
  const grades = [
    grade(10, { subject: 'Mathématiques' }),
    grade(20, { subject: 'Mathématiques' }),
    grade(12, { subject: 'Français' }),
  ];

  it('averages the subjects, each with its own average', () => {
    expect(estimatedAverage(grades, 'subjects')).toBe(13.5);
  });

  it('weighs every grade with its coefficient', () => {
    expect(estimatedAverage(grades, 'weighted')).toBe(14);
    expect(estimatedAverage([grade(10), grade(20, { coefficient: 3 })], 'weighted')).toBe(17.5);
  });

  it('takes the middle grade', () => {
    expect(estimatedAverage(grades, 'median')).toBe(12);
  });

  it('counts an optional grade only when it raises the average', () => {
    expect(estimatedAverage([grade(10), grade(15, { isOptional: true })], 'weighted')).toBe(12.5);
    expect(estimatedAverage([grade(10), grade(5, { isOptional: true })], 'weighted')).toBe(10);
  });

  it('adds only the points of a bonus grade above ten', () => {
    expect(estimatedAverage([grade(10), grade(14, { isBonus: true })], 'weighted')).toBe(14);
    expect(estimatedAverage([grade(10), grade(8, { isBonus: true })], 'weighted')).toBe(10);
  });

  it('has no value without a counted grade', () => {
    expect(estimatedAverage([], 'subjects')).toBeNull();
    expect(estimatedAverage([grade(12, { coefficient: 0 })], 'weighted')).toBeNull();
  });
});

describe('averageHistory', () => {
  it('gives one cumulative point per day, oldest first', () => {
    const history = averageHistory(
      [
        grade(16, { date: '2026-03-04T10:00:00' }),
        grade(10, { date: '2026-03-02T08:00:00' }),
        grade(14, { date: '2026-03-02T14:00:00' }),
      ],
      'weighted',
    );

    expect(history).toEqual([
      { date: '2026-03-02T14:00:00', value: 12 },
      { date: '2026-03-04T10:00:00', value: 40 / 3 },
    ]);
  });
});
