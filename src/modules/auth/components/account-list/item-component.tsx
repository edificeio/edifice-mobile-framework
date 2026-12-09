import * as React from 'react';
import { AccessibilityActionEvent, TouchableOpacity, View } from 'react-native';

import theme from '~/app/theme';
import { SingleAvatar } from '~/framework/components/avatar';
import IconButton from '~/framework/components/buttons/icon';
import { SmallBoldText, SmallText } from '~/framework/components/text';
import type { AccountListItemProps } from '~/modules/auth/components/account-list/item-types';
import styles from '~/modules/auth/components/account-list/styles';
import { i18nAccountTypes } from '~/modules/auth/components/account-type-text';
import { AuthLoggedAccount, AuthSavedAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

const REMOVE_ACTION = 'remove';

const AccountListItem = <ItemT extends AuthSavedAccount | AuthLoggedAccount>({
  getAvatarSource,
  index,
  item,
  item: {
    user: { displayName, id, type },
  },
  onDelete,
  onPress,
  selected,
  separators,
}: AccountListItemProps<ItemT>) => {
  const containerBackgroundColor = { backgroundColor: selected ? theme.palette.primary.pale : theme.ui.background.card };
  const typeColor = { color: theme.color.profileTypes[type] };
  const typeText = I18n.get(i18nAccountTypes[type]);
  const numberOfLines = 1;
  const onSelectAccount = async () => {
    onPress?.(item, index);
  };

  // No confirmation here: it is up to `onDelete` (see the `confirmRemoveAccount` flow)
  const onRemoveAccount = () => {
    onDelete?.(item, index);
  };

  // Translated at render: the language can change while the app runs.
  const removeLabel = I18n.get('accountlistitem-remove-a11y');
  const onRowAccessibilityAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === REMOVE_ACTION) onRemoveAccount();
  };
  // A pressable row is read as one element by screen readers, which hides the remove button inside: it is also an action of the row.
  const rowAccessibilityProps = onPress
    ? {
        accessibilityActions: onDelete ? [{ label: removeLabel, name: REMOVE_ACTION }] : undefined,
        accessibilityRole: 'button' as const,
        onAccessibilityAction: onDelete ? onRowAccessibilityAction : undefined,
      }
    : {};

  const avatarProps = React.useMemo(
    () => (getAvatarSource ? { source: getAvatarSource({ index, item, separators }) } : { userId: id }),
    [getAvatarSource, id, index, item, separators],
  );

  const WrapperComponent = onPress ? TouchableOpacity : View;

  return (
    <WrapperComponent {...rowAccessibilityProps} style={[styles.itemContainer, containerBackgroundColor]} onPress={onSelectAccount}>
      <SingleAvatar size="lg" {...avatarProps} border />
      <View style={styles.itemTextContainer}>
        <SmallText numberOfLines={numberOfLines}>{displayName}</SmallText>
        <SmallBoldText numberOfLines={numberOfLines} style={typeColor}>
          {typeText}
        </SmallBoldText>
      </View>
      {onDelete ? (
        <IconButton
          style={styles.iconButton}
          color={theme.palette.complementary.red.regular}
          icon="ui-delete"
          action={onRemoveAccount}
          accessibilityLabel={removeLabel}
        />
      ) : null}
    </WrapperComponent>
  );
};

export default AccountListItem;
