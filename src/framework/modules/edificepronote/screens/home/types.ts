import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { EdificePronoteNavigationParams } from '~/framework/modules/edificepronote/navigation';

export namespace EdificePronoteHomeScreen {
  export interface NavParams {}
  export type NavigationProps = NativeStackScreenProps<EdificePronoteNavigationParams, 'home'>;
  export interface AllProps extends NavigationProps {}
}
