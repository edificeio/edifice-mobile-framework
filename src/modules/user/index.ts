/**
 * User module
 * The account of the user: its home (« Mon compte »), its profile and the profiles of the others, the changes of its password, email,
 * mobile, language and theme, the legal notices and « Qui sommes-nous ».
 *
 * A `CoreModule`: always available (every user has the app `Directory`), so the `EntModule`s can depend on it (`mails` and `timeline`
 * open `user/profile`). It depends on no `EntModule`: the other modules add their links to its home (`entries.userMenu`), and the
 * actions with users (write them a message) are done by the module that declares them (`intents.user`, see `useUserIntent` of
 * `hooks.ts`).
 */

import { CoreModule } from '~/app/module-toolkit';

import UserChangeEmailScreen from './screens/change-email';
import UserChangeEmailCodeScreen from './screens/change-email-code';
import UserChangeMobileScreen from './screens/change-mobile';
import UserChangeMobileCodeScreen from './screens/change-mobile-code';
import UserChangePasswordModal from './screens/change-password';
import UserHomeScreen from './screens/home';
import UserLangScreen from './screens/lang';
import UserLegalNoticeScreen from './screens/legal-notice';
import UserMFAModal from './screens/mfa';
import UserProfileScreen from './screens/profile';
import UserEditDescriptionModal from './screens/profile/edit-description';
import UserEditHobbiesModal from './screens/profile/edit-hobbies';
import UserEditMoodMottoModal from './screens/profile/edit-moodmotto';
import UserStructuresModal from './screens/profile/structures';
import UserThemeScreen from './screens/theme';
import UserWhoAreWeModal from './screens/who-are-we';

export default new CoreModule({
  entTrackingName: 'MyAccount',
  fileManager: {
    avatar: {
      allow: ['image'],
      multiple: false,
      sources: ['camera', 'gallery'],
    },
  },
  modals: {
    'user/change-password': UserChangePasswordModal,
    'user/mfa': UserMFAModal,
    'user/profile/edit-description': UserEditDescriptionModal,
    'user/profile/edit-hobbies': UserEditHobbiesModal,
    'user/profile/edit-moodmotto': UserEditMoodMottoModal,
    'user/profile/structures': UserStructuresModal,
    'user/who-are-we': UserWhoAreWeModal,
  },
  name: 'user',
  screens: {
    'user': UserHomeScreen,
    'user/change-email': UserChangeEmailScreen,
    'user/change-email-code': UserChangeEmailCodeScreen,
    'user/change-mobile': UserChangeMobileScreen,
    'user/change-mobile-code': UserChangeMobileCodeScreen,
    'user/lang': UserLangScreen,
    'user/legal-notice': UserLegalNoticeScreen,
    'user/profile': UserProfileScreen,
    'user/theme': UserThemeScreen,
  },
});
