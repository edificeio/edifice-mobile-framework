import React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal, type ScreenPromiseParams, useScreenPromise } from '~/app/navigation-new';
import { withSession } from '~/modules/auth/hoc';
import service from '~/modules/auth/service';
import MFAScreenTemplate, { accountMFATestIds, getAccountMFATexts } from '~/modules/auth/templates/mfa';
import { I18n } from '~/util/i18n';

/**
 * The user confirms its identity with a code (MFA), before changing its email or mobile when the platform asks for it.
 * Opened with `navigateAsync('user/mfa')`: gives back `true` once the identity is confirmed (`undefined` if the user leaves). The screen
 * that opens it goes on with the change.
 */
const UserMFAModal = withSession<StaticScreenProps<ScreenPromiseParams<undefined, true>>>(function ({ route, session }) {
  const { resolve } = useScreenPromise(route);
  const onVerifyCode = React.useCallback((code: string) => service.mfaValidation.validate(session, code), [session]);
  const onResendCode = React.useCallback(async () => {
    await service.mfaValidation.getValidationState(session);
  }, [session]);
  const onVerified = React.useCallback(async () => {
    resolve(true);
  }, [resolve]);
  return (
    <MFAScreenTemplate
      kind="mfa"
      onResendCode={onResendCode}
      onVerified={onVerified}
      onVerifyCode={onVerifyCode}
      testIds={accountMFATestIds}
      texts={getAccountMFATexts(session.user.mobile)}
    />
  );
});
UserMFAModal.displayName = 'UserMFAModal';

export default defineModal({
  options: () => ({ presentation: 'fullScreenModal', title: I18n.get('auth-mfa-title') }),
  screen: UserMFAModal,
});
