import { LocalFile } from '~/framework/util/fileHandler/models';
import { AccountType } from '~/modules/auth/model';

export interface IUserCardProps {
  id: string;
  displayName: string;
  type: AccountType;
  canEdit: boolean;
  hasAvatar: boolean;
  updatingAvatar?: boolean;
  onPressInlineButton?: () => void;
  onChangeAvatar?: (image: LocalFile) => void;
  onDeleteAvatar?: () => void;
}
