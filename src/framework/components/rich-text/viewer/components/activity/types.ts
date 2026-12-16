import type { H5PHost, H5PSurface } from '~/framework/components/media/h5p-viewer/util';

export interface Activity {
  mainLibrary?: string;
  title?: string;
}

export interface ActivityPreviewProps {
  activityId: string;
  host?: H5PHost;
  surface?: H5PSurface;
}
