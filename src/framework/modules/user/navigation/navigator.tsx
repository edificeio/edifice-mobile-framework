import * as React from 'react';

import AuthChangeEmailScreen from '~/framework/modules/auth/screens/change-email';
import { requirementChangeEmailScreenOptions } from '~/framework/modules/auth/screens/change-email/screen';
import AuthChangeMobileScreen from '~/framework/modules/auth/screens/change-mobile';
import AuthMFAScreen, { computeNavBarModal as mfaNavBar } from '~/framework/modules/auth/screens/mfa';
import HomeSentNotificationFiltersScreen, {
  HomeSentNotificationFiltersScreenOptions,
} from '~/framework/modules/home/screens/sent-notification-filters';
import HomeSentNotificationsScreen, {
  HomeSentNotificationsScreenOptions,
} from '~/framework/modules/home/screens/sent-notifications';
import moduleConfig from '~/framework/modules/user/module-config';
import UserHomeScreen, { computeNavBar as homeNavBar } from '~/framework/modules/user/screens/home';
import UserLangScreen, { computeNavBar as langNavBar } from '~/framework/modules/user/screens/lang';
import UserLegalNoticeScreen, { computeNavBar as legalNoticeNavBar } from '~/framework/modules/user/screens/legal-notice';
import UserProfileScreen, { computeNavBar as profileNavBar } from '~/framework/modules/user/screens/profile';
import UserEditDescriptionScreen, {
  computeNavBar as editDescriptionNavBar,
} from '~/framework/modules/user/screens/profile/edit-description';
import UserEditHobbiesScreen, { computeNavBar as editHobbiesNavBar } from '~/framework/modules/user/screens/profile/edit-hobbies';
import UserEditMoodMottoScreen, {
  computeNavBar as editMoodMottoNavBar,
} from '~/framework/modules/user/screens/profile/edit-moodmotto';
import UserStructuresScreen, { computeNavBar as structuresNavBar } from '~/framework/modules/user/screens/profile/structures';
import PushNotifsItemsListScreen, {
  computeNavBar as pushNotifsItemsListNavBar,
} from '~/framework/modules/user/screens/PushNotifsItemsListScreen';
import PushNotifsTopicsListScreen, {
  computeNavBar as pushNotifsTopicsListNavBar,
} from '~/framework/modules/user/screens/PushNotifsTopicsListScreen';
import UserThemeScreen, { computeNavBar as themeNavBar } from '~/framework/modules/user/screens/theme';
import UserWhoAreWeScreen, { computeNavBar as whoAreWeNavBar } from '~/framework/modules/user/screens/who-are-we';
import { setModalModeForRoutes } from '~/framework/navigation/hideTabBarAndroid';
import { createModuleNavigator } from '~/framework/navigation/moduleScreens';

import { UserChangePasswordScreen, UserChangePasswordScreenOptions } from '../screens/change-password';

import { UserNavigationParams, userRouteNames } from './';

export default () =>
  createModuleNavigator<UserNavigationParams>(moduleConfig.name, Stack => (
    <>
      <Stack.Screen name={userRouteNames.home} component={UserHomeScreen} options={homeNavBar} initialParams={{}} />
      <Stack.Screen name={userRouteNames.profile} component={UserProfileScreen} options={profileNavBar} initialParams={{}} />
      <Stack.Screen
        name={userRouteNames.notifPrefs}
        component={PushNotifsTopicsListScreen}
        options={pushNotifsTopicsListNavBar}
        initialParams={{}}
      />
      <Stack.Screen
        name={userRouteNames.sentNotifications}
        component={HomeSentNotificationsScreen}
        options={HomeSentNotificationsScreenOptions}
        initialParams={{ tabBarVisible: false }}
      />
      <Stack.Screen
        name={userRouteNames.legalNotice}
        component={UserLegalNoticeScreen}
        options={legalNoticeNavBar}
        initialParams={{}}
      />
      <Stack.Screen name={userRouteNames.lang} component={UserLangScreen} options={langNavBar} initialParams={{}} />
      <Stack.Screen name={userRouteNames.theme} component={UserThemeScreen} options={themeNavBar} initialParams={{}} />
      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen
          name={userRouteNames.notifPrefsDetails}
          component={PushNotifsItemsListScreen}
          options={pushNotifsItemsListNavBar}
          initialParams={{}}
        />
        <Stack.Screen name={userRouteNames.whoAreWe} component={UserWhoAreWeScreen} options={whoAreWeNavBar} initialParams={{}} />
        <Stack.Screen
          name={userRouteNames.structures}
          component={UserStructuresScreen}
          options={structuresNavBar}
          initialParams={{}}
        />
      </Stack.Group>
      <Stack.Group screenOptions={{ presentation: 'fullScreenModal' }}>
        <Stack.Screen
          name={userRouteNames.editHobbies}
          component={UserEditHobbiesScreen}
          options={editHobbiesNavBar}
          initialParams={{}}
        />
        <Stack.Screen
          name={userRouteNames.editDescription}
          component={UserEditDescriptionScreen}
          options={editDescriptionNavBar}
          initialParams={{}}
        />
        <Stack.Screen
          name={userRouteNames.editMoodMotto}
          component={UserEditMoodMottoScreen}
          options={editMoodMottoNavBar}
          initialParams={{}}
        />
        <Stack.Screen
          name={userRouteNames.sentNotificationsFilters}
          component={HomeSentNotificationFiltersScreen}
          options={HomeSentNotificationFiltersScreenOptions}
          initialParams={{}}
        />
      </Stack.Group>
      <Stack.Screen name={'user/change-password'} component={UserChangePasswordScreen} options={UserChangePasswordScreenOptions} />
      <Stack.Screen name={'user/change-email'} component={AuthChangeEmailScreen} options={requirementChangeEmailScreenOptions} />
      <Stack.Screen name={'user/change-mobile'} component={AuthChangeMobileScreen} options={requirementChangeEmailScreenOptions} />
      <Stack.Screen name="auth/mfa-modal" component={AuthMFAScreen} options={mfaNavBar} />
    </>
  ));

setModalModeForRoutes([
  userRouteNames.notifPrefsDetails,
  userRouteNames.whoAreWe,
  userRouteNames.structures,
  userRouteNames.accountOnboarding,
  userRouteNames.editHobbies,
  userRouteNames.editDescription,
  userRouteNames.editMoodMotto,
  userRouteNames.sentNotificationsFilters,
  userRouteNames.space,
]);
