import React from 'react';
import { View } from 'react-native';

import { StaticScreenProps } from '@react-navigation/native';

import { EntModule } from '~/app/module-toolkit';
import { HeadingSText } from '~/framework/components/text';
import { AccountsButton } from '~/modules/auth/components';

function BModuleHomeScreen({}: StaticScreenProps<undefined>) {
  return (
    <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <HeadingSText>Là c'est les mails</HeadingSText>
      <AccountsButton testID="b-accounts" />
    </View>
  );
}

function BModuleDetailsScreen({}: StaticScreenProps<{
  bId: number;
}>) {
  return (
    <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <HeadingSText>Là c'est les mails</HeadingSText>
    </View>
  );
}

function BModuleModalScreen({}: StaticScreenProps<{
  bididou: string;
}>) {
  return (
    <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <HeadingSText>Là c'est les mails</HeadingSText>
    </View>
  );
}

export default new EntModule({
  entries: {
    home: { route: 'bmodule/home', tab: { iconActive: 'ui-mails-fill', iconInactive: 'ui-mails', testId: 'tabbar-mails' } },
  },
  modals: {
    'bmodule/modal': { screen: BModuleModalScreen },
  },
  name: 'bmodule',
  screens: {
    'bmodule/details': { screen: BModuleDetailsScreen },
    'bmodule/home': { screen: BModuleHomeScreen },
  },
});
