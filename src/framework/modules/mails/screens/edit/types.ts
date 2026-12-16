import type { StaticScreenProps } from '@react-navigation/native';

import type { RootNavigation, useNavigation } from '~/app/navigation-new';
import { UploadedAttachment } from '~/framework/modules/mails/components/attachments/modal-import/types';
import { MailsDefaultFolders, MailsFolderInfo, MailsRecipientInfo, MailsVisible } from '~/framework/modules/mails/model';
import { IDistantFileWithId } from '~/framework/util/fileHandler';

export enum MailsEditType {
  REPLY,
  FORWARD,
}

export type MailsEditScreenNavParams = {
  initialMailInfo?: {
    // Not given by the intent `user` (a new message to users of a profile)
    id?: string;
    body?: string;
    subject?: string;
    date?: number;
    from?: MailsRecipientInfo;
    to?: MailsVisible[];
    cc?: MailsVisible[];
    cci?: MailsVisible[];
    attachments?: IDistantFileWithId[];
    noReply?: boolean;
  };
  draftId?: string;
  type?: MailsEditType;
  // Not given by the intents (notification, `user`): decision 9 of the sheet
  fromFolder?: MailsDefaultFolders | MailsFolderInfo;
  importAttachmentsResult?: UploadedAttachment[];
  fromTimeline?: boolean;
};

export interface UseMailsEditControllerParams {
  navigation: ReturnType<typeof useNavigation<RootNavigation>>;
  route: StaticScreenProps<MailsEditScreenNavParams>['route'];
}
export interface NavPayload {
  name?: string;
  screen?: string;
  params?: { screen?: string };
}

export interface SendMailResponse {
  id: string;
  subject: string;
  body: string;
  thread_id: string;
  inactive: string[];
  undelivered: string[];
  sent: number;
  inactiveCount: number;
}
