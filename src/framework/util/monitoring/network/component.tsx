import * as React from 'react';
import { ActivityIndicator, ColorValue, View } from 'react-native';

import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { UI_ANIMATIONS } from '~/framework/components/constants';
import { Icon } from '~/framework/components/picture';
import { SmallInverseText } from '~/framework/components/text';

import { useNetworkStatus } from './provider';
import { styles, TrackingContainer } from './styles';
import { NetworkMonitorBarProps } from './types';

// Bar height when fully shown.
const BAR_HEIGHT = 40;

export const NetworkMonitorBar = ({ style }: NetworkMonitorBarProps) => {
  const { check, connected, loading, visible } = useNetworkStatus();

  // Reanimated instead of Animated: on Fabric, JS-driven Animated calls setNativeProps on every frame, which races
  // with native commits from react-native-screens and crashes on iOS (RawPropsParser). 0 = hidden, 1 = shown.
  const progress = useSharedValue(0);
  const previousVisibleRef = React.useRef<boolean>(connected === true); // start showing at startup only if no connection.

  // Animate on visibility change
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      if (visible && !previousVisibleRef.current) {
        previousVisibleRef.current = true;
        progress.value = withTiming(1, { duration: UI_ANIMATIONS.translate.duration });
      }
      if (!visible && previousVisibleRef.current && connected) {
        previousVisibleRef.current = false;
        progress.value = withTiming(0, { duration: UI_ANIMATIONS.translate.duration });
      }
    }, 200);
    return () => clearTimeout(timeout);
  }, [visible, connected, progress]);

  const animatedStyle = useAnimatedStyle(() => ({ height: progress.value * BAR_HEIGHT, opacity: progress.value }));

  const iconName = React.useMemo<string>(() => {
    if (loading) return 'loading';
    if (connected) return 'checked';
    return 'retry';
  }, [loading, connected]);

  const i18n = React.useMemo<string>(() => {
    if (loading) return 'connectiontrackingbar-connecting';
    if (connected) return 'connectiontrackingbar-connected';
    return 'connectiontrackingbar-disconnected';
  }, [loading, connected]);

  const barColor = React.useMemo<ColorValue>(() => {
    if (loading) return theme.palette.status.warning.regular;
    if (connected) return theme.palette.status.success.regular;
    return theme.palette.status.failure.regular;
  }, [loading, connected]);

  return (
    <Animated.View style={[styles.container, style, animatedStyle]}>
      <TrackingContainer style={{ backgroundColor: barColor }} onPress={check}>
        <View style={styles.innerRow}>
          <SmallInverseText style={styles.text}>{I18n.get(i18n)}</SmallInverseText>
          {loading ? (
            <ActivityIndicator size="small" color={theme.ui.text.inverse} style={styles.activityIndicator} />
          ) : (
            <Icon name={iconName} size={18} style={styles.icon} color={theme.ui.text.inverse} />
          )}
        </View>
      </TrackingContainer>
    </Animated.View>
  );
};

export default NetworkMonitorBar;
