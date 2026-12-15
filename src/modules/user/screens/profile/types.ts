import type { StaticScreenProps } from '@react-navigation/native';

import type { LocalFile, SyncedFile } from '~/framework/util/fileHandler/models';
import type { AuthActiveAccount } from '~/modules/auth/model';

/** Without `userId` (or with the user's own), the profile of the connected user, that the user can edit. */
export type UserProfileScreenParams = { userId?: string } | undefined;

export type ProfilePageProps = StaticScreenProps<UserProfileScreenParams> & {
  session: AuthActiveAccount;
  onUploadAvatar: (avatar: LocalFile) => Promise<SyncedFile>;
  onUpdateAvatar: (uploadedAvatarUrl: string) => Promise<void>;
  onUploadAvatarError: () => void;
};
