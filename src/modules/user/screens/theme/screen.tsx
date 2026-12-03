import * as React from 'react';
import { Alert, View } from 'react-native';

import { StaticScreenProps } from '@react-navigation/native';
import type { ItemType } from 'react-native-dropdown-picker';

import { defineScreen } from '~/app/navigation-new';
import { getCurrentThemeIndex, getThemes, setTheme } from '~/app/theme';
import DropdownPicker from '~/framework/components/pickers/dropdown';
import { HeadingXSText, SmallText } from '~/framework/components/text';
import Toast from '~/framework/components/toast';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

import styles from './styles';

/** The picker shows the current theme: it only changes when the app restarts to show the chosen one (see `setTheme`). */
const keepCurrentTheme = () => {};

/**
 * The user chooses the theme of the app (« Mon compte »). Choosing another theme, once confirmed, restarts the app to show it.
 * Reached from the home of the module when the user can choose (see `canSwitchTheme`).
 */
const UserThemeScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const currentIndex = getCurrentThemeIndex();
  const items = React.useMemo(
    () => getThemes().map(({ displayName }, index): ItemType<number> => ({ label: I18n.get(displayName), value: index })),
    [],
  );

  const onSelectItem = React.useCallback(
    ({ value }: ItemType<number>) => {
      if (value === undefined || value === currentIndex) return;
      Alert.alert(I18n.get('user-theme-alerttitle'), I18n.get('user-theme-alerttext'), [
        { style: 'cancel', text: I18n.get('common-cancel') },
        {
          onPress: () => {
            if (!setTheme(session.user.id, value)) Toast.showError(I18n.get('toast-error-text'));
          },
          text: I18n.get('common-ok'),
        },
      ]);
    },
    [currentIndex, session.user.id],
  );

  return (
    <View style={styles.page}>
      <HeadingXSText style={styles.title}>{I18n.get('user-theme-toptitle')}</HeadingXSText>
      <SmallText style={styles.text}>{I18n.get('user-theme-text')}</SmallText>
      <DropdownPicker
        open={isOpen}
        setOpen={setIsOpen}
        items={items}
        value={currentIndex}
        setValue={keepCurrentTheme}
        onSelectItem={onSelectItem}
      />
    </View>
  );
});

export default defineScreen({
  options: () => ({ title: I18n.get('user-theme-title') }),
  screen: UserThemeScreen,
});
