import * as React from 'react';
import { View } from 'react-native';

import { Svg } from '~/framework/components/picture';

import styles from './styles';
import type { BarBackgroundProps } from './types';

/**
 * Background of a navBar or of a tabBar, with the line of the theme, given to `headerBackground` or `tabBarBackground`. It paints the
 * background itself: react-navigation makes the bar transparent as soon as one of these options is given.
 */
export const BarBackground = React.memo(function ({ backgroundColor, barType, lineImage }: Readonly<BarBackgroundProps>) {
  const backgroundStyle = React.useMemo(() => [styles.background, { backgroundColor }], [backgroundColor]);
  const lineStyle = React.useMemo(() => [styles.line, barType === 'tabBar' ? styles.lineTabBar : styles.lineNavBar], [barType]);

  return (
    <View style={backgroundStyle}>
      {lineImage ? (
        <View style={lineStyle}>
          <Svg name={lineImage} width="100%" height="100%" preserveAspectRatio="none" />
        </View>
      ) : null}
    </View>
  );
});
BarBackground.displayName = 'BarBackground';
