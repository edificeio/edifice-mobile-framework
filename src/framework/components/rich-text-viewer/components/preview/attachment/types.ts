import type { RichContentAttachment } from '~/framework/components/rich-text-viewer/types';

export interface AttachmentPreviewProps {
  attachment: RichContentAttachment;
  onPress: (url: string) => void;
}
