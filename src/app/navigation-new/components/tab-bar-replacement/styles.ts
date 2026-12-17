import { StyleSheet } from 'react-native';

import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  content: {
    flex: 1,
  },
  // The line of the theme is drawn over the top of the bar (`TabBarBackground`): the content starts below it, as the tabs do
  contentBelowLine: {
    paddingTop: UI_SIZES.border.small,
  },
});
