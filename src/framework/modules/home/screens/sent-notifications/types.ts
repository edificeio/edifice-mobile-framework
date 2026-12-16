import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { UserNavigationParams } from '~/framework/modules/user/navigation';

export namespace HomeSentNotificationsScreen {
  export interface NavParams {
    tabBarVisible?: boolean;
  }
  export type NavigationProps = NativeStackScreenProps<UserNavigationParams, 'sentNotifications'>;
  export type AllProps = HomeSentNotificationsScreen.NavigationProps;
}
