import type { H5PHost, H5PSurface } from '~/framework/components/media/h5p-viewer/util';

export interface RichEditorViewerProps {
  /** Resource that shows the content (the wiki being read), host of its Exercices activities */
  activityHost?: H5PHost;
  /** Surface of the Exercices activities of the content, when it is not the host's own application */
  activitySurface?: H5PSurface;
  content: string;
  onLoad?: () => void;
}
