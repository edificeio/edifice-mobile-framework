import { ColorValue } from 'react-native';

import type RichEditor from '~/framework/components/rich-text/editor/editor/RichEditor';
import type RichToolbar from '~/framework/components/rich-text/editor/toolbar/component';

export interface RichToolbarItemProps {
  disabled?: boolean;
  editor?: RichEditor;
  icon: string;
  toolbar?: RichToolbar;
  selected?: boolean;
  fill?: ColorValue;
  onSelected?: () => void;
  testId?: string;
}
