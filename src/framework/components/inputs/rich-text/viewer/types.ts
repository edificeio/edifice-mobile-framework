import type { H5PSurface } from '~/framework/components/media/h5p-viewer/util';

export interface RichEditorViewerProps {
  /** Surface of the Exercices activities of the content, when it is not the host's own application */
  activitySurface?: H5PSurface;
  content: string;
  onLoad?: () => void;
}
