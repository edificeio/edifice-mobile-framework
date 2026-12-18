import React from 'react';
import { View } from 'react-native';

import { StaticScreenProps } from '@react-navigation/native';

import { EntModule } from '~/app/module-toolkit';
import { HeadingSText } from '~/framework/components/text';

function EModuleHomeScreen({}: StaticScreenProps<undefined>) {
  return (
    <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <HeadingSText>Là c'est les applis</HeadingSText>
    </View>
  );
}

function EModuleDetailsScreen({}: StaticScreenProps<{
  eId: number;
}>) {
  return (
    <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <HeadingSText>Là c'est les applis</HeadingSText>
    </View>
  );
}

function EModuleModalScreen({}: StaticScreenProps<{
  evidiou: string;
}>) {
  return (
    <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <HeadingSText>Là c'est les applis</HeadingSText>
    </View>
  );
}

export default new EntModule({
  entries: {
    home: {
      route: 'emodule/home',
      tab: {
        iconActive: 'ui-applications-fill',
        iconInactive: 'ui-applications',
        testId: 'tabbar-myapps',
      },
    },
  },
  modals: {
    'emodule/modal': { screen: EModuleModalScreen },
  },
  name: 'emodule',
  screens: {
    'emodule/details': { screen: EModuleDetailsScreen },
    'emodule/home': { screen: EModuleHomeScreen },
  },
});
