import type { AuthActiveAccount } from '~/modules/auth/model';

export const showMottoMood = 'org.entcore.directory.controllers.UserBookController|userBookMottoMood';

export const getShowMottoMoodRight = (session: AuthActiveAccount): boolean => {
  return session.rights.authorizedActions.some(a => a.name === showMottoMood);
};
