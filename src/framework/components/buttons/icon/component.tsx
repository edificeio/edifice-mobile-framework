import * as React from 'react';
import { Insets, TouchableOpacity, View } from 'react-native';

import styles from './styles';
import { IconButtonProps } from './types';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { Svg } from '~/framework/components/picture';

// Icons already reported as clickable without accessibilityLabel (dev warning shown once per icon).
const ICONS_WARNED_WITHOUT_LABEL = new Set<string>();

// Extends the touch area to the minimum target around the icon, without changing the layout.
const getDefaultHitSlop = (size: number): Insets | undefined => {
  const inset = Math.ceil((UI_SIZES.elements.minTouchTarget - size) / 2);
  return inset > 0 ? { bottom: inset, left: inset, right: inset, top: inset } : undefined;
};

const IconButton = (props: IconButtonProps) => {
  const size = props.size ?? UI_SIZES.elements.icon.small;
  const icon = <Svg name={props.icon} fill={props.color ?? theme.palette.grey.graphite} width={size} height={size} />;

  if (props.action) {
    if (__DEV__ && !props.accessibilityLabel && !ICONS_WARNED_WITHOUT_LABEL.has(props.icon)) {
      ICONS_WARNED_WITHOUT_LABEL.add(props.icon);
      console.warn(`[IconButton] Clickable icon "${props.icon}" has no accessibilityLabel: screen readers cannot name it.`);
    }
    return (
      <TouchableOpacity
        accessibilityRole="button"
        hitSlop={getDefaultHitSlop(size)}
        {...props}
        onPress={props.action}
        style={[styles.iconButton, props.style]}>
        {icon}
      </TouchableOpacity>
    );
  }

  // Not clickable: a labelled icon is an informative image (status pictogram), otherwise decorative.
  return (
    <View
      accessible={!!props.accessibilityLabel}
      accessibilityRole={props.accessibilityLabel ? 'image' : undefined}
      {...props}
      style={[styles.iconButton, props.style]}>
      {icon}
    </View>
  );
};

export default IconButton;
