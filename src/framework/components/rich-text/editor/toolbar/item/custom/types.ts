import { RichToolbarItemProps } from '~/framework/components/rich-text/editor/toolbar/item/types';

export interface RichToolbarCustomItemProps extends RichToolbarItemProps {
  action: () => void;
  testId?: string;
}
