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
import MFAScreenTemplate, { getMobileMFATexts, mobileMFATestIds } from '~/modules/auth/templates/mfa';
import { profileUpdateAction } from '~/modules/user/actions';
import { I18n } from '~/util/i18n';

/**
 * The user types the code sent by SMS to its new mobile. Once the code is correct, the mobile is saved and the user is back to its account.
 */
const UserChangeMobileCodeScreen = withSession<StaticScreenProps<{ mobile: string }>>(function ({ route, session }) {
  const { mobile } = route.params;
  const navigation = useNavigation<StackNavigation>();
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, void, AnyAction>>();
  const onVerifyCode = React.useCallback((code: string) => service.mobileValidation.validate(session, code), [session]);
  const onResendCode = React.useCallback(async () => {
    await service.mobileValidation.requestCode(session, mobile);
  }, [mobile, session]);
  const onVerified = React.useCallback(async () => {
    await dispatch(profileUpdateAction({ mobile }));
    navigation.popTo('user');
    Toast.showSuccess(I18n.get('auth-change-mobile-edit-toast'), { testID: 'account-notification-message' });
  }, [dispatch, mobile, navigation]);
  return (
    <MFAScreenTemplate
      kind="mobile"
      onResendCode={onResendCode}
      onVerified={onVerified}
      onVerifyCode={onVerifyCode}
      testIds={mobileMFATestIds}
      texts={getMobileMFATexts(mobile)}
    />
  );
});
UserChangeMobileCodeScreen.displayName = 'UserChangeMobileCodeScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('user-page-editmobile') }),
  screen: UserChangeMobileCodeScreen,
});
