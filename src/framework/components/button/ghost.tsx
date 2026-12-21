import React from 'react';

import { BaseButtonProps } from 'react-native-gesture-handler';

import theme from '~/app/theme';
import { SmallBoldText } from '~/framework/components/text';

import { BaseRectButton } from './base';
import styles from './styles';
import { GhostButtonProps } from './types';

const CONTENT_COLOR = theme.ui.button.ghostContent ?? theme.palette.grey.black;
const CONTENT_COLOR_ACTIVE = theme.ui.button.ghostContent ?? theme.palette.grey.darkness;

export const GhostButton = React.memo(function GhostButton({
  disabled,
  outline = false,
  style: _style,
  ...props
}: GhostButtonProps) {
  const contentColor = disabled ? theme.palette.grey.stone : CONTENT_COLOR;
  const style = React.useMemo(() => {
    const ret: BaseButtonProps['style'] = [styles.ghost];
    if (props.icon) ret.push(styles.ghostIcon);
    if (outline) ret.push(styles.ghostOutline);
    if (disabled) ret.push(styles.ghostDisabled);
    if (_style) ret.push(_style);
    return ret;
  }, [_style, disabled, outline, props.icon]);
  return (
    <BaseRectButton
      disabled={disabled}
      style={style}
      activeStyle={styles.ghostActive}
      contentColor={contentColor}
      contentColorActive={CONTENT_COLOR_ACTIVE}
      TextComponent={SmallBoldText}
      {...props}
    />
  );
});
