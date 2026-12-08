/**
 * The domain of `schoolbook`: words sent by the teachers to the families, their acknowledgements and the replies of the parents.
 */
import type { Moment } from 'moment';

export interface IChildWithUnacknowledgedWordsCount {
  id: string;
  name: string;
  unacknowledgedWordsCount: number;
}

export type IChildrenWithUnacknowledgedWordsCount = IChildWithUnacknowledgedWordsCount[];

export interface ITeacherWord {
  ackNumber: number;
  category: string;
  id: number;
  respNumber: number;
  sendingDate: Moment;
  title: string;
  total: number;
}

export type ITeacherWordList = ITeacherWord[];

export interface IStudentAndParentWord {
  acknowledgments: IAcknowledgment[];
  category: string;
  id: number;
  owner: string;
  ownerName: string;
  responses: IResponse[] | null;
  sendingDate: Moment;
  title: string;
}

export type IStudentAndParentWordList = IStudentAndParentWord[];

export interface IAcknowledgment {
  id: number;
  owner: string;
  parentName: string;
}

export interface IResponse {
  comment: string;
  id: number;
  modified: Moment;
  owner: string;
  parentName: string;
}

export interface IConcernedStudent {
  acknowledgments: IAcknowledgment[];
  owner: string;
  ownerName: string;
  responses: IResponse[] | null;
}

export interface IWord {
  category: string;
  id: number;
  ownerId: string;
  ownerName: string;
  reply: boolean;
  sendingDate: Moment;
  shared: ({ userId?: string; groupId?: string } & any)[] | [];
  text: string;
  title: string;
}

export interface IReportedWord extends IWord {
  ackNumber: number;
  respNumber: number;
  total: number;
}

export interface IWordReport {
  report: IConcernedStudent[];
  word: IReportedWord;
}
