import { MailsDefaultFolders, MailsFolderInfo } from '~/framework/modules/mails/model';

export type MailsListScreenNavParams = {
  idMailToRemove?: string;
  idMailToRecall?: string;
  idMailToMarkUnread?: string;
  reload?: boolean;
  from?: MailsDefaultFolders | MailsFolderInfo;
};
