import * as React from 'react';
import { Pressable, View } from 'react-native';

import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import theme from '~/app/theme';

import { styles, THUMB_SIZE_OFF, THUMB_SIZE_ON, THUMB_X } from './styles';
import { ToggleProps } from './types';

const TRANSITION_DURATION = 150;

const colors = theme.ui.toggle;

// themes without pressedOffContent keep the off content, instead of a transparent thumb
const offContent = (disabled?: boolean, isPressed?: boolean) => {
  if (disabled) return colors.disabledOffContent;
  if (isPressed) return colors.pressedOffContent ?? colors.offContent;
  return colors.offContent;
};

const trackColors = (checked: boolean, disabled?: boolean, isPressed?: boolean) => {
  if (checked)
    return {
      background: disabled ? colors.disabledBackground : colors.background,
      border: disabled ? colors.disabledBackground : colors.border,
      content: disabled ? colors.disabledContent : colors.content,
    };
  return {
    background: colors.offBackground,
    border: disabled ? colors.disabledOffBorder : isPressed ? colors.pressedOffBorder : colors.offBorder,
    content: offContent(disabled, isPressed),
  };
};

export const Toggle: React.FC<ToggleProps> = ({ checked, disabled = false, onChange, side = 'left', testID }) => {
  const progress = useSharedValue(checked ? 1 : 0);

  React.useEffect(() => {
    progress.value = withTiming(checked ? 1 : 0, { duration: TRANSITION_DURATION });
  }, [checked, progress]);

  const thumbAnimatedStyle = useAnimatedStyle(() => {
    const size = interpolate(progress.value, [0, 1], [THUMB_SIZE_OFF, THUMB_SIZE_ON]);
    const translateX = interpolate(progress.value, [0, 1], THUMB_X[side]);
    return { borderRadius: size / 2, height: size, transform: [{ translateX }], width: size };
  });

  const onPress = () => onChange(!checked);

  const renderToggle = ({ pressed }: Readonly<{ pressed: boolean }>) => {
    const track = trackColors(checked, disabled, pressed);

    return (
      <View style={[styles.halo, pressed && !disabled && { backgroundColor: colors.highlight }]}>
        <View style={[styles.track, { backgroundColor: track.background, borderColor: track.border }]}>
          <Animated.View style={[{ backgroundColor: track.content }, thumbAnimatedStyle]} />
        </View>
      </View>
    );
  };

  return (
    <Pressable disabled={disabled} onPress={onPress} style={styles.pressable} testID={testID}>
      {renderToggle}
    </Pressable>
  );
};

export default Toggle;
