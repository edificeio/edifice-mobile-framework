import * as React from 'react';
import { ColorValue, StyleProp, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';

import styles from './styles';

import theme from '~/app/theme';
import { genericHitSlop, UI_SIZES } from '~/framework/components/constants';
import { Svg } from '~/framework/components/picture';
import { SmallInverseText } from '~/framework/components/text';

// Icons already reported as clickable without name (dev warning shown once per icon).
const ICONS_WARNED_WITHOUT_NAME = new Set<string>();

export default function NavBarAction(
  props: Readonly<{
    /** Name read by screen readers, required when the action only shows an icon. */
    accessibilityLabel?: string;
    icon?: string;
    title?: string;
    titleStyle?: TextStyle;
    disabled?: boolean;
    color?: ColorValue;
    testID?: string;
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
  }>,
) {
  const opacityIconStyle = React.useMemo(() => (props.disabled ? styles.navBarActionDisabled : undefined), [props.disabled]);
  const opacityTextStyle = React.useMemo(
    () => (props.disabled ? [styles.navBarActionText, styles.navBarActionDisabled] : styles.navBarActionText),
    [props.disabled],
  );

  const Component = props.onPress ? TouchableOpacity : View;

  if (
    __DEV__ &&
    props.onPress &&
    props.icon &&
    !props.title &&
    !props.accessibilityLabel &&
    !ICONS_WARNED_WITHOUT_NAME.has(props.icon)
  ) {
    ICONS_WARNED_WITHOUT_NAME.add(props.icon);
    console.warn(`[NavBarAction] Clickable icon "${props.icon}" has no accessibilityLabel: screen readers cannot name it.`);
  }

  const buttonStyle = React.useMemo(
    () => [styles.navBarActionWrapper, { ...(props.icon ? styles.navBarActionWrapperIcon : {}) }, props.style],
    [props.icon, props.style],
  );

  return (
    <Component
      {...(props.onPress
        ? {
            accessibilityLabel: props.accessibilityLabel ?? props.title,
            accessibilityRole: 'button' as const,
            onPress: props.onPress,
          }
        : {})}
      hitSlop={genericHitSlop}
      disabled={props.disabled}
      style={buttonStyle}
      {...(props.testID ? { testID: props.testID } : {})}>
      {props.icon ? (
        <Svg
          name={props.icon}
          fill={props.color ?? theme.ui.text.inverse}
          width={UI_SIZES.elements.navbarIconSize}
          height={UI_SIZES.elements.navbarIconSize}
          style={[opacityIconStyle, styles.navBarActionIcon]}
        />
      ) : null}
      {props.title ? <SmallInverseText style={[props.titleStyle, opacityTextStyle]}>{props.title}</SmallInverseText> : null}
    </Component>
  );
}
