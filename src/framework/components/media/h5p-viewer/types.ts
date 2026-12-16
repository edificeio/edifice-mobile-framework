import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { IModalsNavigationParams, ModalsRouteNames } from '~/framework/navigation/modals';

import type { H5PHost, H5PSurface } from './util';

export interface H5PViewerNavParams {
  activityId: string;
  host?: H5PHost;
  surface?: H5PSurface;
}

export interface H5PViewerScreenProps extends NativeStackScreenProps<IModalsNavigationParams, ModalsRouteNames.H5PViewer> {}
