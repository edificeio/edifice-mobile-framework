import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { IModalsNavigationParams, ModalsRouteNames } from '~/framework/navigation/modals';

import type { H5PHost, H5PSurface } from './util';

export interface H5PViewerNavParams {
  activityId: string;
  /** Resource that shows the activity (the wiki being read), for the rights and the pinned version */
  host?: H5PHost;
  /** Application that shows the activity, when it is not the host's own (a wiki page of a community course) */
  surface?: H5PSurface;
}

export interface H5PViewerScreenProps extends NativeStackScreenProps<IModalsNavigationParams, ModalsRouteNames.H5PViewer> {}
