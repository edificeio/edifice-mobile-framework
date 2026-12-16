import * as React from 'react';

import { RichToolbarItem } from '~/framework/components/rich-text/editor/toolbar/item/component';

import { RichToolbarActionItemProps } from './types';

export const RichToolbarActionItem = (props: RichToolbarActionItemProps) => {
  const { action, editor } = props;

  const handleSelected = () => {
    editor?.showAndroidKeyboard();
    editor?.sendAction(action, 'result');
  };

  return <RichToolbarItem {...props} onSelected={handleSelected} />;
};
