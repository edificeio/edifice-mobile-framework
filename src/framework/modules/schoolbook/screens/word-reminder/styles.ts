import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  buttons: { alignItems: 'center', flexDirection: 'row', justifyContent: 'flex-end', marginTop: UI_SIZES.spacing.large },
  cancel: { color: theme.palette.grey.graphite, marginRight: UI_SIZES.spacing.big },
  text: { marginTop: UI_SIZES.spacing.small },
});
