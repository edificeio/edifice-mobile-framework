import type { H5PHost, H5PSurface } from '~/framework/components/media/h5p-viewer/util';

export interface ActivityPreviewProps {
  /** Checked UUID of the activity (`isH5PActivityId`) */
  activityId: string;
  /** Resource that shows the content (the wiki being read), given to the player */
  host?: H5PHost;
  /** Surface given to the player, when the module showing the content is not the host's own application */
  surface?: H5PSurface;
}
