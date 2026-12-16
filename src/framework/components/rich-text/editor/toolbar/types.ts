import { Animated } from 'react-native';

import type RichEditor from '~/framework/components/rich-text/editor/editor/RichEditor';

export interface RichToolbarProps {
  editor?: RichEditor;
  showBottomSheet: Function | undefined;
}

export interface RichToolbarState {
  selectedItems: string[];
  animatedValueEnter: Animated.Value;
  animatedValueExit: Animated.Value;
  animatedValueOpacityExit: Animated.Value;
  animatedValueOpacityEnter: Animated.Value;
}
