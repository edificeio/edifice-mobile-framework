import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  container: { flexShrink: 1 },
  listContentContainer: { flexGrow: 1 },
  text: { color: theme.palette.grey.graphite, marginBottom: UI_SIZES.spacing.medium },
  title: { marginBottom: UI_SIZES.spacing.tiny },
});
