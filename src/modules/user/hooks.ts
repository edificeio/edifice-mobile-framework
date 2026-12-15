/**
 * Public API of the module `user`, for the other modules.
 */
import React from 'react';

import { hasUserIntent, type IntentUser, runUserIntents, type UserIntentAction, useUserAvailableModules } from '~/app/module';
import { type RootNavigation, useNavigation } from '~/app/navigation-new';
import toast from '~/framework/components/toast';

/**
 * Does an action with users (write them a message...) with the module that declares it (`intents.user`, mode `'navigate'`), like
 * `useOpenMedia` for the resources: the screens of the first intent that gives some are pushed in the current tab, the modals left
 * first (`pushInTab`). A toast tells when no intent gives any.
 * @returns the function that does the action with the users given, `undefined` if no module available for the user declares the
 * action (show nothing that does it then).
 */
export const useUserIntent = (action: UserIntentAction) => {
  const navigation = useNavigation<RootNavigation>();
  const modules = useUserAvailableModules();
  return React.useMemo(
    () =>
      hasUserIntent(modules, action)
        ? (users: readonly IntentUser[]) => {
            const result = runUserIntents(modules, action, users, 'navigate');
            if (result) {
              navigation.pushInTab(result.routes);
            } else {
              toast.showError();
            }
          }
        : undefined,
    [action, modules, navigation],
  );
};
