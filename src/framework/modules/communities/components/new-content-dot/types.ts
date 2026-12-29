import type { StyleProp, ViewStyle } from 'react-native';

export interface NewContentDotProps {
  accessibilityLabel?: string;
  size?: 'medium' | 'small';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
