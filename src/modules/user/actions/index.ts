/**
 * Thunk actions for user module
 */
import { sessionFetch } from '~/framework/util/transport';
import { ILoggedUserProfile } from '~/modules/auth/model';
import { assertSession, useAccountsStore } from '~/modules/auth/store/accounts';
import { refreshSelfAvatarUniqueKey } from '~/ui/avatars/Avatar';

export function profileUpdateAction(newValues: Partial<ILoggedUserProfile>) {
  // A thunk that dispatches nothing: the profile of the account is in the accounts store
  return async () => {
    const isUpdatingPhoto = newValues.avatar !== undefined;

    const session = assertSession();

    for (const key in newValues) {
      if (newValues[key] !== undefined) {
        if (
          key.match(/Valid/) ||
          newValues[key as keyof Partial<ILoggedUserProfile>] === session.user[key] ||
          key === 'updatingAvatar'
        ) {
          delete newValues[key as keyof Partial<ILoggedUserProfile>];
        }
      }
    }

    try {
      const userId = session.user.id;
      const updatedValues = isUpdatingPhoto ? { ...newValues, picture: newValues.avatar } : newValues;
      const reponse = await sessionFetch.json(`/directory/user${isUpdatingPhoto ? 'book' : ''}/${userId}`, {
        body: JSON.stringify(updatedValues),
        method: 'PUT',
      });

      if ((reponse as any).error) {
        throw new Error((reponse as any).error);
      }
      useAccountsStore.getState().updateProfile(userId, newValues);
      if (isUpdatingPhoto) {
        refreshSelfAvatarUniqueKey();
      }
    } catch (e) {
      if ((e as Error).message.match(/loginAlias/)) {
        // Tracking was here
      } else {
        // Tracking was here
      }
    }
  };
}
