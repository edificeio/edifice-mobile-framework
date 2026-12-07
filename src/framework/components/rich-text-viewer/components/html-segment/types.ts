import type { TextStyle } from 'react-native';

export interface HtmlSegmentProps {
  html: string;
  onOpenLink: (url: string) => void;
  platformUrl?: string;
  textStyle: TextStyle;
}
