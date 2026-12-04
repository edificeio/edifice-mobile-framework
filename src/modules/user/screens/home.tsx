import React from 'react';
import { StyleSheet, View } from 'react-native';

import { StaticScreenProps, useNavigation } from '@react-navigation/native';

import { defineScreen } from '~/app/navigation-new';
import { getThemes } from '~/app/theme';
import { PrimaryButton } from '~/framework/components/button';
import { LineButton } from '~/framework/components/buttons/line';
import { UI_SIZES } from '~/framework/components/constants';
import { AccountsButton } from '~/modules/auth/components';
import { useAuthFlows } from '~/modules/auth/flows';
import { withSession } from '~/modules/auth/hoc';
import { useOpenTodaySplashads } from '~/modules/splashads/hooks';
import { I18n } from '~/util/i18n';

import { canSwitchTheme } from '../model/business';

const styles = StyleSheet.create({
  container: { padding: UI_SIZES.spacing.medium },
});

/**
 * Home of the user module.
 * ToDo: bring the content of the legacy user module (`framework/modules/user`) here, step by step. For now the accounts button and the
 * link to the choice of the theme (in the section « Préférences » of dev/comm), and the link to the ad of the day, shown again on the
 * day it was shown (`splashads`).
 */
const UserHomeScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const { confirmLogout } = useAuthFlows();
  const navigation = useNavigation();
  const canChooseTheme = canSwitchTheme(session.rights.authorizedActions, getThemes().length);
  const openTheme = React.useCallback(() => navigation.navigate('user/theme'), [navigation]);
  const openSplashads = useOpenTodaySplashads();
  return (
    <View style={styles.container}>
      {canChooseTheme ? (
        <LineButton
          alone
          title={I18n.get('user-page-edittheme')}
          icon="ui-image"
          onPress={openTheme}
          testID="account-change-theme"
        />
      ) : null}
      {openSplashads ? (
        <LineButton
          alone
          title={I18n.get('user-page-splashads')}
          icon="ui-megaphone"
          onPress={openSplashads}
          testID="account-splashads"
        />
      ) : null}
      <AccountsButton testID="account-add-account" />
      <PrimaryButton testID="account-logout" text="Se déconnecter" onPress={confirmLogout} />
    </View>
  );
});

export default defineScreen({
  options: () => ({ title: I18n.get('user-profile-myaccount') }),
  screen: UserHomeScreen,
});
