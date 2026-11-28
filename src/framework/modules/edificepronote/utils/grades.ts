import type { IntegratedGrade, IntegratedSubjectAverage } from '~/framework/modules/edificepronote/service/types';

export type SubjectGrades = {
  subject: string;
  average: IntegratedSubjectAverage | null;
  grades: IntegratedGrade[];
};

const newestFirst = (first: IntegratedGrade, second: IntegratedGrade) =>
  new Date(second.date).getTime() - new Date(first.date).getTime();

export const latestGrades = (grades: IntegratedGrade[], count: number) => [...grades].sort(newestFirst).slice(0, count);

export const gradesBySubject = (grades: IntegratedGrade[], averages: IntegratedSubjectAverage[]): SubjectGrades[] => {
  const sections = new Map<string, SubjectGrades>(
    averages.map(average => [average.subject, { average, grades: [], subject: average.subject }]),
  );
  for (const grade of [...grades].sort(newestFirst)) {
    const section = sections.get(grade.subject) ?? { average: null, grades: [], subject: grade.subject };
    section.grades.push(grade);
    sections.set(grade.subject, section);
  }
  return [...sections.values()];
};
