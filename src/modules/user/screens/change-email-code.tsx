import React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import type { AnyAction } from 'redux';
import type { ThunkDispatch } from 'redux-thunk';

import { defineScreen, type StackNavigation, useNavigation } from '~/app/navigation-new';
import type { IGlobalState } from '~/app/store';
import Toast from '~/framework/components/toast';
import { withSession } from '~/modules/auth/hoc';
import service from '~/modules/auth/service';
import MFAScreenTemplate, { emailMFATestIds, getEmailMFATexts } from '~/modules/auth/templates/mfa';
import { profileUpdateAction } from '~/modules/user/actions';
import { I18n } from '~/util/i18n';

/**
 * The user types the code sent to its new email. Once the code is correct, the email is saved and the user is back to its account.
 */
const UserChangeEmailCodeScreen = withSession<StaticScreenProps<{ email: string }>>(function ({ route, session }) {
  const { email } = route.params;
  const navigation = useNavigation<StackNavigation>();
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, void, AnyAction>>();
  const onVerifyCode = React.useCallback((code: string) => service.emailValidation.validate(session, code), [session]);
  const onResendCode = React.useCallback(async () => {
    await service.emailValidation.requestCode(session, email);
  }, [email, session]);
  const onVerified = React.useCallback(async () => {
    await dispatch(profileUpdateAction({ email }));
    navigation.popTo('user');
    Toast.showSuccess(I18n.get('auth-change-email-edit-toast'), { testID: 'account-notification-message' });
  }, [dispatch, email, navigation]);
  return (
    <MFAScreenTemplate
      kind="email"
      onResendCode={onResendCode}
      onVerified={onVerified}
      onVerifyCode={onVerifyCode}
      testIds={emailMFATestIds}
      texts={getEmailMFATexts(email)}
    />
  );
});
UserChangeEmailCodeScreen.displayName = 'UserChangeEmailCodeScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('user-page-editemail') }),
  screen: UserChangeEmailCodeScreen,
});
