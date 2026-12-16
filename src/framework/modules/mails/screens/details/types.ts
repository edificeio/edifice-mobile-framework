import { IMailsFolder, MailsDefaultFolders, MailsFolderInfo } from '~/framework/modules/mails/model';

export type MailsDetailsScreenNavParams = {
  id: string;
  // Not given by the notification intent: decision 9 of the sheet
  fromFolder?: MailsDefaultFolders | MailsFolderInfo;
  fromTimeline?: boolean;
  folders?: IMailsFolder[];
};
