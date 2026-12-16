import { IMailsMailAttachment } from '~/framework/modules/mails/model';
import { IDistantFileWithId, SyncedFileWithId } from '~/framework/util/fileHandler/models';
import { AuthActiveAccount } from '~/modules/auth/model';

export interface AttachmentsProps {
  session: AuthActiveAccount;
  isEditing?: boolean;
  attachments?: IDistantFileWithId[];
  draftId?: string;
  addAttachmentAction?: (attachment: IDistantFileWithId) => Promise<SyncedFileWithId>;
  removeAttachmentAction?: (attachment: IDistantFileWithId) => Promise<void>;
  onPressAddAttachments?: () => void;
  onImportAttachmentsResult?: (
    result: Array<{ filename: string; id: string | undefined; url: string | undefined }>,
    inlinePartMapping?: Record<string, string>,
    attachments?: IMailsMailAttachment[],
  ) => void;
}
