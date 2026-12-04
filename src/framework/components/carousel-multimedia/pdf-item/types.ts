import { FileMedia } from '~/framework/modules/media';

export interface PdfItemProps {
  hideNavBar: () => void;
  isNavBarVisible: boolean;
  isShown: boolean;
  media: FileMedia;
  setIsCarouselSwipeEnabled: (isEnabled: boolean) => void;
  setIsPdfError: (isError: boolean) => void;
  source: { uri?: string };
  toggleNavBar: () => void;
}
