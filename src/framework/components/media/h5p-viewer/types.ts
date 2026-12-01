import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { IModalsNavigationParams, ModalsRouteNames } from '~/framework/navigation/modals';

export interface H5PViewerNavParams {
  activityId: string;
}

export interface H5PViewerScreenProps extends NativeStackScreenProps<IModalsNavigationParams, ModalsRouteNames.H5PViewer> {}
