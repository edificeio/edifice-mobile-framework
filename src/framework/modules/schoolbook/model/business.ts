/**
 * Rules of `schoolbook`: who acknowledged or replied to a word, and the rights of the user on the words.
 */
import { IResource, resourceHasRight } from '~/framework/util/resourceRights';
import type { AuthActiveAccount } from '~/modules/auth/model';

import type { IAcknowledgment, IConcernedStudent, IResponse, IWord } from '.';

// Rights

export const createWordSchoolbookResourceRight = 'fr.wseduc.schoolbook.controllers.SchoolBookController|createWord';
export const resendWordSchoolbookResourceRight = 'fr-wseduc-schoolbook-controllers-SchoolBookController|resend';
export const deleteWordSchoolbookResourceRight = 'fr-wseduc-schoolbook-controllers-SchoolBookController|deleteWord';

/** Workflow right to create a word (on the web: the app has no screen for it). */
export const canCreateWord = (authorizedActions: { name: string }[]) =>
  authorizedActions.some(a => a.name === createWordSchoolbookResourceRight);

/** The word as a resource with rights: its author and its sharing. */
const toResource = (word: Pick<IWord, 'ownerId' | 'shared'> | undefined): IResource => ({
  author: word?.ownerId ? { userId: word.ownerId } : undefined,
  shared: word?.shared,
});

/** Right to send a reminder to the families that didn't acknowledge the word (the author always has it). */
export const canResendWord = (word: Pick<IWord, 'ownerId' | 'shared'> | undefined, session: AuthActiveAccount) =>
  resourceHasRight(toResource(word), resendWordSchoolbookResourceRight, session);

/** Right to delete the word (the author always has it). */
export const canDeleteWord = (word: Pick<IWord, 'ownerId' | 'shared'> | undefined, session: AuthActiveAccount) =>
  resourceHasRight(toResource(word), deleteWordSchoolbookResourceRight, session);

// Recipients, acknowledgements and replies

export const getStudentsForTeacher = (recipients: IConcernedStudent[]) => {
  return recipients?.map(student => ({
    owner: student.owner,
    ownerName: student.ownerName,
  }));
};

export const getStudentsByAcknowledgementForTeacher = (recipients: IConcernedStudent[]) => {
  const acknowledgedStudents = recipients?.filter(student => student.acknowledgments);
  const unacknowledgedStudents = recipients?.filter(student => !student.acknowledgments);
  return {
    acknowledged: acknowledgedStudents,
    unacknowledged: unacknowledgedStudents,
  };
};

export const getIsWordAcknowledgedForTeacher = (ackNumber: number, total: number) => {
  return ackNumber === total;
};

export const getHasSingleRecipientForTeacher = (recipients: IConcernedStudent[]) => {
  return recipients?.length === 1;
};

export const getIsWordAcknowledgedForStudent = (acknowledgments: IAcknowledgment[]) => {
  return acknowledgments?.length > 0;
};

export const getReportByStudentForParent = (studentId: string, report: IConcernedStudent[]) => {
  return report?.find(concernedStudent => concernedStudent.owner === studentId);
};

export const getIsWordAcknowledgedForParent = (parentId: string, acknowledgments: IAcknowledgment[]) => {
  return acknowledgments?.some(acknowledgment => acknowledgment.owner === parentId);
};

export const getIsWordRepliedToForParent = (parentId: string, responses: IResponse[] | null) => {
  return responses?.some(response => response.owner === parentId);
};
