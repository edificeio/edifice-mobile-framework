import * as React from 'react';
import { Alert } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen } from '~/app/navigation-new';
import { PageView } from '~/framework/components/page';
import DropdownPicker from '~/framework/components/pickers/dropdown';
import { HeadingXSText, SmallText } from '~/framework/components/text';
import { OldStorageFunctions } from '~/framework/util/storage';
import { I18n } from '~/util/i18n';

import styles from './styles';

function UserLangScreen({}: StaticScreenProps<undefined>) {
  const [isDropdownOpen, setIsDropdownOpen] = React.useState<boolean>(false);
  const [selected, setSelected] = React.useState<string>('fr');

  const values: { label: string; value: string }[] = [
    { label: I18n.get('user-lang-dropdownvalue-auto'), value: 'auto' },
    ...Object.entries(I18n.supportedLanguagesDisplayNames)
      .map(([value, label]) => ({ label, value }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  ];

  const setInitialValue = async () => {
    const lang = await OldStorageFunctions.getItemJson(I18n.I18N_APP_LANG_KEY);
    const showI18nKeys = await OldStorageFunctions.getItemJson(I18n.I18N_SHOW_KEYS_KEY);

    const initialLang = showI18nKeys ? 'wordingKeys' : (lang ?? 'auto');
    setSelected(initialLang as string);
  };

  React.useEffect(() => {
    setInitialValue();
  }, []);

  const onChangeLang = lang => {
    if (lang.value === selected) return;
    Alert.alert(I18n.get('user-lang-alerttitle'), I18n.get('user-lang-alerttext'), [
      {
        text: I18n.get('common-cancel'),
      },
      {
        onPress: () => {
          if (lang.value === 'wordingKeys') return I18n.toggleShowKeys();
          return I18n.changeLanguage(lang.value);
        },
        style: 'default',
        text: I18n.get('common-ok'),
      },
    ]);
  };

  return (
    <PageView style={styles.page}>
      <HeadingXSText style={styles.title}>{I18n.get('user-lang-toptitle')}</HeadingXSText>
      <SmallText style={styles.text}>{I18n.get('user-lang-text')}</SmallText>
      <DropdownPicker
        open={isDropdownOpen}
        value={selected}
        items={I18n.canShowKeys ? [...values, { label: I18n.get('user-lang-dropdownvalue-keys'), value: 'wordingKeys' }] : values}
        setOpen={setIsDropdownOpen}
        setValue={() => {}}
        onSelectItem={onChangeLang}
      />
    </PageView>
  );
}

export default defineScreen({
  options: () => ({ title: I18n.get('user-lang-title') }),
  screen: UserLangScreen,
});
