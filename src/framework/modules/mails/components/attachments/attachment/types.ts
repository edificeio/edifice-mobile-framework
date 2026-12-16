import { IDistantFileWithId } from '~/framework/util/fileHandler';
import { AuthActiveAccount } from '~/modules/auth/model';

export interface AttachmentProps {
  data: IDistantFileWithId;
  session: AuthActiveAccount;
  isEditing?: boolean;
  removeAttachment?: (attachment: IDistantFileWithId) => Promise<void>;
}
