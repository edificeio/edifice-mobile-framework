import * as React from 'react';
import { AccessibilityActionEvent, Alert, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { SingleAvatar } from '~/framework/components/avatar';
import IconButton from '~/framework/components/buttons/icon';
import styles from '~/framework/components/list/account/item/styles';
import { AccountListItemProps } from '~/framework/components/list/account/item/types';
import { SmallBoldText, SmallText } from '~/framework/components/text';
import { i18nAccountTypes } from '~/framework/components/text/account-type';
import { AuthLoggedAccount, AuthSavedAccount } from '~/framework/modules/auth/model';

const REMOVE_ACTION = 'remove';

const AccountListItem = <ItemT extends AuthSavedAccount | AuthLoggedAccount>({
  getAvatarSource,
  index,
  item,
  item: {
    user: { displayName, id, loginUsed, type },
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

  const onRemoveAccount = () => {
    Alert.alert(I18n.get('accountlistitem-removealert-title'), I18n.get('accountlistitem-removealert-description'), [
      {
        onPress: () => onDelete?.(item, index),
        style: 'destructive',
        text: I18n.get('common-delete'),
      },
      {
        text: I18n.get('common-cancel'),
      },
    ]);
  };

  // Translated at render: the language can change while the app runs.
  const removeAccessibilityActions = [{ label: I18n.get('accountlistitem-remove-a11y'), name: REMOVE_ACTION }];
  const onRowAccessibilityAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === REMOVE_ACTION) onRemoveAccount();
  };

  const avatarProps = React.useMemo(
    () => (getAvatarSource ? { source: getAvatarSource({ index, item, separators }) } : { userId: id }),
    [getAvatarSource, id, index, item, separators],
  );

  return (
    // The remove button is inside the row, which screen readers read as one element: it is also an action of the row.
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityActions={removeAccessibilityActions}
      onAccessibilityAction={onRowAccessibilityAction}
      style={[styles.container, containerBackgroundColor]}
      onPress={onSelectAccount}>
      <SingleAvatar size="lg" {...avatarProps} border />
      <View style={styles.textContainer}>
        <SmallText numberOfLines={numberOfLines}>{displayName}</SmallText>
        <SmallBoldText numberOfLines={numberOfLines} style={typeColor}>
          {typeText}
        </SmallBoldText>
      </View>
      <IconButton
        style={styles.iconButton}
        color={theme.palette.complementary.red.regular}
        icon="ui-delete"
        action={onRemoveAccount}
        accessibilityLabel={I18n.get('accountlistitem-remove-a11y')}
      />
    </TouchableOpacity>
  );
};

export default AccountListItem;
