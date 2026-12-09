import type { ImageSize } from '~/framework/components/rich-text-viewer/types';

export interface ImagePreviewProps {
  declaredSize?: ImageSize;
  onPress: (url: string) => void;
  src: string;
}
