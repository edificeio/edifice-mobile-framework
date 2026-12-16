import type { ImagePicked } from '~/framework/components/menus/actions';
import { IMailsMailAttachment } from '~/framework/modules/mails/model';
import { LocalFile } from '~/framework/util/fileHandler/models';
import { FileSource } from '~/framework/util/fileHandler/types';

// `uploadParams` and `redirectTo`, never given nor read, are removed
export type AttachmentsImportScreenNavParams = {
  // Never given: the files are picked by the modal, from `source`
  files?: ImagePicked[];
  source: FileSource;
  draftId: string;
  // ToDo(mails-migration): a function in the params (not serializable): `navigateAsync` + `useScreenPromise` (sheet, backlog)
  onImportAttachmentsResult?: (
    result: Array<{ filename: string; id: string | undefined; url: string | undefined }>,
    inlinePartMapping?: Record<string, string>,
    attachments?: IMailsMailAttachment[],
  ) => void;
};

export enum UploadAttachmentStatus {
  IDLE,
  OK,
  KO,
  PENDING,
}

export interface UploadAttachment {
  localFile: LocalFile;
  status: UploadAttachmentStatus;
  id?: string;
  url?: string;
  error?: string;
}

export interface UploadedAttachment {
  filename: string;
  id: string;
  url: string;
}
