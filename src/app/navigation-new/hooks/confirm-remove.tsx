/**
 * Navigation Confirm Remove
 *
 * Provides all toolchain to prompt user a confirmation to change screen
 *
 * Use `useConfirmRemove` in your screen to handle most regular use cases.
 * To navigate after leaving the screens that are open (a redirection), use `redirect` of `useNavigation` (see `util/redirect.ts`).
 * The tabs ask too before changing tab: `useConfirmChangeTab` (`util/change-tab.ts`).
 * The action prevented waits in `usePendingNavigationStore` (`util/pending.ts`), with what navigates after it.
 *
 */
import { Alert } from 'react-native';

import { NavigationProp, ParamListBase, useNavigation, usePreventRemove } from '@react-navigation/native';

import { I18n } from '~/util/i18n';

import { usePendingNavigationStore } from '../util/pending';

/**
 * Ask user a confirmation popup to remove the screen.
 * @param preventRemove boolean evaluated at each render to tell if the remove has to be prevented or not.
 * @param options texts for the alert and optional callbacks
 */
export function useConfirmRemove(
  preventRemove: Parameters<typeof usePreventRemove>[0],
  {
    onCancel,
    onConfirm,
    text,
    title,
  }: {
    title: string;
    text: string;
    onConfirm?: Parameters<typeof usePreventRemove>[1];
    onCancel?: Parameters<typeof usePreventRemove>[1];
  },
) {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  usePreventRemove(preventRemove, options => {
    usePendingNavigationStore.getState().addPendingAction(options.data.action);
    Alert.alert(title, text, [
      {
        onPress: () => {
          onConfirm?.(options);
          usePendingNavigationStore
            .getState()
            .consumePendingActions()
            .forEach(pending => (typeof pending === 'function' ? pending() : navigation.dispatch(pending)));
        },
        style: 'destructive',
        text: I18n.get('common-quit'),
      },
      {
        onPress: () => {
          onCancel?.(options);
          usePendingNavigationStore.getState().clearPendingActions();
        },
        style: 'default',
        text: I18n.get('common-continue'),
      },
    ]);
  });
}
