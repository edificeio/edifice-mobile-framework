import type {
  IntegratedAbsence,
  IntegratedHomework,
  IntegratedLesson,
  IntegratedNotebook,
} from '~/framework/modules/edificepronote/service/types';

// Lessons must be sorted by start: the one under way still counts as next.
export const nextLesson = (lessons: IntegratedLesson[], now = new Date()) =>
  lessons.find(lesson => !lesson.canceled && new Date(lesson.end) > now);

export const homeworkToDo = (items: IntegratedHomework[]) => items.filter(({ done }) => !done).length;

export const unjustifiedCount = (notebook: IntegratedNotebook) =>
  [...notebook.absences, ...notebook.delays].filter(({ justified }) => !justified).length;

export const missedMinutes = (absences: IntegratedAbsence[], { unjustifiedOnly = false } = {}) =>
  absences.filter(({ justified }) => !unjustifiedOnly || !justified).reduce((total, absence) => total + absence.missedMinutes, 0);

// PRONOTE writes names "NOM Prénom": the given names are the words not in capitals.
export const greetingName = (name: string) => {
  const givenNames = name.split(/\s+/).filter(word => word !== word.toUpperCase());
  return givenNames.length > 0 ? givenNames.join(' ') : name;
};
