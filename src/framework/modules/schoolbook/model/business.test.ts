import type { AuthActiveAccount } from '~/modules/auth/model';

import {
  canCreateWord,
  canDeleteWord,
  canResendWord,
  createWordSchoolbookResourceRight,
  deleteWordSchoolbookResourceRight,
  getHasSingleRecipientForTeacher,
  getIsWordAcknowledgedForParent,
  getIsWordAcknowledgedForStudent,
  getIsWordAcknowledgedForTeacher,
  getIsWordRepliedToForParent,
  getReportByStudentForParent,
  getStudentsByAcknowledgementForTeacher,
  getStudentsForTeacher,
  resendWordSchoolbookResourceRight,
} from './business';

import type { IConcernedStudent } from '.';

// Only what `resourceHasRight` reads of the session
const session = { user: { groups: ['group-1'], id: 'user-1' } } as unknown as AuthActiveAccount;

const ack = (owner: string) => ({ id: 1, owner, parentName: `parent of ${owner}` });
const student = (owner: string, acknowledged: boolean): IConcernedStudent => ({
  acknowledgments: acknowledged ? [ack('parent-1')] : (null as unknown as IConcernedStudent['acknowledgments']),
  owner,
  ownerName: `name of ${owner}`,
  responses: null,
});

describe('canCreateWord', () => {
  it('needs the workflow right', () => {
    expect(canCreateWord([{ name: 'other|right' }, { name: createWordSchoolbookResourceRight }])).toBe(true);
    expect(canCreateWord([{ name: 'other|right' }])).toBe(false);
    expect(canCreateWord([])).toBe(false);
  });
});

describe('canDeleteWord / canResendWord', () => {
  it('are given to the author of the word', () => {
    expect(canDeleteWord({ ownerId: 'user-1', shared: [] }, session)).toBe(true);
    expect(canResendWord({ ownerId: 'user-1', shared: [] }, session)).toBe(true);
  });
  it('are given by the sharing, to the user or to one of their groups', () => {
    const word = {
      ownerId: 'user-2',
      shared: [
        { [deleteWordSchoolbookResourceRight]: true, userId: 'user-1' },
        { groupId: 'group-1', [resendWordSchoolbookResourceRight]: true },
      ],
    };
    expect(canDeleteWord(word, session)).toBe(true);
    expect(canResendWord(word, session)).toBe(true);
  });
  it('are not given otherwise, nor without a word', () => {
    const word = { ownerId: 'user-2', shared: [{ [deleteWordSchoolbookResourceRight]: true, userId: 'user-3' }] };
    expect(canDeleteWord(word, session)).toBe(false);
    expect(canResendWord(word, session)).toBe(false);
    expect(canDeleteWord(undefined, session)).toBe(false);
  });
});

describe('recipients of a word, for the teacher', () => {
  const report = [student('student-1', true), student('student-2', false)];

  it('lists the students', () => {
    expect(getStudentsForTeacher(report)).toEqual([
      { owner: 'student-1', ownerName: 'name of student-1' },
      { owner: 'student-2', ownerName: 'name of student-2' },
    ]);
  });
  it('splits the students by acknowledgement', () => {
    const { acknowledged, unacknowledged } = getStudentsByAcknowledgementForTeacher(report);
    expect(acknowledged.map(s => s.owner)).toEqual(['student-1']);
    expect(unacknowledged.map(s => s.owner)).toEqual(['student-2']);
  });
  it('tells whether the word is acknowledged by all and has a single recipient', () => {
    expect(getIsWordAcknowledgedForTeacher(2, 2)).toBe(true);
    expect(getIsWordAcknowledgedForTeacher(1, 2)).toBe(false);
    expect(getHasSingleRecipientForTeacher(report)).toBe(false);
    expect(getHasSingleRecipientForTeacher([report[0]])).toBe(true);
  });
});

describe('a word, for a student and a parent', () => {
  it('is acknowledged for the student once there is an acknowledgement', () => {
    expect(getIsWordAcknowledgedForStudent([ack('parent-1')])).toBe(true);
    expect(getIsWordAcknowledgedForStudent([])).toBe(false);
  });
  it('gives the report of a child of the parent', () => {
    const report = [student('student-1', true), student('student-2', false)];
    expect(getReportByStudentForParent('student-2', report)?.owner).toBe('student-2');
    expect(getReportByStudentForParent('student-3', report)).toBeUndefined();
  });
  it('is acknowledged and replied to by the parent only with their own acknowledgement and response', () => {
    expect(getIsWordAcknowledgedForParent('parent-1', [ack('parent-1')])).toBe(true);
    expect(getIsWordAcknowledgedForParent('parent-2', [ack('parent-1')])).toBe(false);
    const response = { comment: 'ok', id: 1, modified: undefined as never, owner: 'parent-1', parentName: 'parent' };
    expect(getIsWordRepliedToForParent('parent-1', [response])).toBe(true);
    expect(getIsWordRepliedToForParent('parent-2', [response])).toBe(false);
    expect(getIsWordRepliedToForParent('parent-1', null)).toBeUndefined();
  });
});
