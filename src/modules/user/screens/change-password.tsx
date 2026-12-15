import * as React from 'react';

import { type StaticScreenProps, useNavigation } from '@react-navigation/native';

import { defineModal } from '~/app/navigation-new';
import { useAuthFlows } from '~/modules/auth/flows';
import { withSession } from '~/modules/auth/hoc';
import ChangePasswordScreen, { type AuthChangePasswordScreenProps } from '~/modules/auth/templates/change-password';
import { I18n } from '~/util/i18n';

const UserChangePasswordScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation();
  const { changePassword } = useAuthFlows();
  const onSubmit: AuthChangePasswordScreenProps['onSubmit'] = React.useCallback(
    async payload => {
      await changePassword({ confirm: payload.confirm, newPassword: payload.newPassword, oldPassword: payload.oldPassword });
      navigation.goBack();
    },
    [changePassword, navigation],
  );
  return <ChangePasswordScreen onSubmit={onSubmit} prefillType="password" platform={session.platform.name} />;
});
UserChangePasswordScreen.displayName = 'UserChangePasswordScreen';

export default defineModal({
  options: () => ({ presentation: 'fullScreenModal', title: I18n.get('user-page-editpassword') }),
  screen: UserChangePasswordScreen,
});
