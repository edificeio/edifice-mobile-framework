import type { ImageSize } from '~/framework/components/inputs/rich-text/native-viewer/types';

export interface ImagePreviewProps {
  alt?: string;
  declaredSize?: ImageSize;
  onPress: (url: string) => void;
  src: string;
}
