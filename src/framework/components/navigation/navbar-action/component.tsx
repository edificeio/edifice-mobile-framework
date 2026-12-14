import * as React from 'react';
import { ColorValue, StyleProp, TextStyle, View, ViewStyle } from 'react-native';

import { Pressable, PressableStateCallbackType } from 'react-native-gesture-handler';

import { navBarActionColor } from '~/app/theme';
import { genericHitSlop, UI_SIZES } from '~/framework/components/constants';
import { Svg } from '~/framework/components/picture';
import { SmallText } from '~/framework/components/text';

import styles from './styles';

export default function NavBarAction(
  props: Readonly<{
    icon?: string;
    title?: string;
    titleStyle?: TextStyle;
    disabled?: boolean;
    color?: ColorValue;
    highlighted?: boolean;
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
  const Component = props.onPress ? Pressable : View;

  const buttonStyle = React.useMemo(
    () => [
      styles.navBarActionWrapper,
      { ...(props.icon ? styles.navBarActionWrapperIcon : {}) },
      props.highlighted ? styles.navBarActionHighlighted : undefined,
      props.style,
    ],
    [props.highlighted, props.icon, props.style],
  );

  const pressableStyle = React.useCallback(
    ({ pressed }: PressableStateCallbackType) => [buttonStyle, pressed ? styles.navBarActionPressed : undefined],
    [buttonStyle],
  );

  return (
    <Component
      {...(props.onPress ? { onPress: props.onPress } : {})}
      hitSlop={genericHitSlop}
      disabled={props.disabled}
      style={props.onPress ? pressableStyle : buttonStyle}
      {...(props.testID ? { testID: props.testID } : {})}>
      {props.icon ? (
        <Svg
          name={props.icon}
          fill={props.color ?? navBarActionColor}
          width={UI_SIZES.elements.navbarIconSize}
          height={UI_SIZES.elements.navbarIconSize}
          style={[opacityIconStyle, styles.navBarActionIcon]}
        />
      ) : null}
      {props.title ? (
        <SmallText style={[styles.navBarActionTitle, props.titleStyle, opacityTextStyle]}>{props.title}</SmallText>
      ) : null}
    </Component>
  );
}
