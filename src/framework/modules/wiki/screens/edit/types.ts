import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Wiki, WikiPageMetaData } from '~/framework/modules/wiki/model';
import type { WikiNavigationParams } from '~/framework/modules/wiki/navigation';

export namespace WikiEditScreen {
  export interface NavParams {
    pageId: WikiPageMetaData['id'];
    resourceId: Wiki['assetId'];
  }
  export type NavigationProps = NativeStackScreenProps<WikiNavigationParams, 'edit'>;
  export type AllProps = WikiEditScreen.NavigationProps;
}
