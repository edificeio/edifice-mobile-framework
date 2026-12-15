import React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen, type StackNavigation, useNavigation } from '~/app/navigation-new';
import { withSession } from '~/modules/auth/hoc';
import service from '~/modules/auth/service';
import VerifyEmailScreenTemplate, { EmailState, getEditEmailTexts } from '~/modules/auth/templates/verify-email';
import { I18n } from '~/util/i18n';

/**
 * The user gives its new email: a code is sent to it, to type in the next screen (`user/change-email-code`).
 */
const UserChangeEmailScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation<StackNavigation>();
  const onSubmit = React.useCallback(
    async (email: string) => {
      // Exit if email has already been verified
      const emailValidationInfos = await service.emailValidation.getValidationState(session);
      if (email === emailValidationInfos?.emailState?.valid) return EmailState.EMAIL_ALREADY_VERIFIED;
      await service.emailValidation.requestCode(session, email);
      navigation.navigate('user/change-email-code', { email });
    },
    [navigation, session],
  );
  return <VerifyEmailScreenTemplate confirmLeaveWhenEdited onSubmit={onSubmit} texts={getEditEmailTexts()} />;
});
UserChangeEmailScreen.displayName = 'UserChangeEmailScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('user-page-editemail') }),
  screen: UserChangeEmailScreen,
});
