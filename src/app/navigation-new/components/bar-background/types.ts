import type { ColorValue } from 'react-native';

import type { SvgIconName } from '~/framework/components/picture';

export interface BarBackgroundProps {
  backgroundColor: ColorValue;
  // The line is drawn at the bottom of the navBar, at the top of the tabBar
  barType: 'navBar' | 'tabBar';
  // The decoration of the theme (`ui-navigation-line`, overridden by the brand), stretched to the width of the bar
  lineImage?: SvgIconName;
}
