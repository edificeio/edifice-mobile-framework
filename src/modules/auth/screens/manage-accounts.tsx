import React from 'react';

import { StaticScreenProps } from '@react-navigation/native';

import { defineModal } from '~/app/navigation-new';
import { useRemoveAccountHandler } from '~/modules/auth/screens/hooks';
import AccountListSheetScreenTemplate, { accountListSheetOptions } from '~/modules/auth/templates/account-list-sheet';
import { trackingAccountEvents } from '~/modules/auth/tracking';
import { I18n } from '~/util/i18n';

/**
 * The user can remove the saved accounts it doesn't use anymore.
 */
const AuthManageAccountsScreen = React.memo(function ({}: StaticScreenProps<undefined>) {
  const onDelete = useRemoveAccountHandler(trackingAccountEvents.deleteAccountFromManageAccounts);

  return (
    <AccountListSheetScreenTemplate
      description={I18n.get('auth-accountlist-handle-description')}
      title={I18n.get('auth-accountlist-handle-title')}
      onDelete={onDelete}
    />
  );
});
AuthManageAccountsScreen.displayName = 'AuthManageAccountsScreen';

export default defineModal({
  // No header: the title names the screen in the menu of the native back button of a screen above it
  options: () => ({ ...accountListSheetOptions(), title: I18n.get('auth-accountlist-handle-title') }),
  screen: AuthManageAccountsScreen,
});
