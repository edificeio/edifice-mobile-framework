import type { NativeStackNavigationOptions, NativeStackScreenProps } from '@react-navigation/native-stack';

import type { H5PSurface } from '~/framework/components/media/h5p-viewer';
import { Resource } from '~/framework/modules/explorer/model/types';
import type { WikiNavigationParams } from '~/framework/modules/wiki/navigation';

export namespace WikiSummaryScreen {
  export interface NavParams {
    /** Surface of the Exercices activities of the pages, set by a module that shows the wiki (a community course) */
    activitySurface?: H5PSurface;
    resourceId: Resource['id'];
  }

  export type NavigationProps = NativeStackScreenProps<WikiNavigationParams, 'summary'>;

  export type NavBarConfig = ({ navigation, route }: NavigationProps) => NativeStackNavigationOptions;

  export interface AllProps extends NavigationProps {}
}
