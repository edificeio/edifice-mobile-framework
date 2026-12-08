import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES, UI_VALUES } from '~/framework/components/constants';

export default StyleSheet.create({
  backdrop: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    backgroundColor: theme.ui.background.card,
    borderRadius: UI_SIZES.radius.extraLarge,
    flexShrink: 1,
    marginBottom: UI_SIZES.screen.bottomInset + UI_SIZES.elements.tabbarHeight,
    marginHorizontal: UI_SIZES.spacing.medium,
    marginTop: UI_SIZES.elements.navbarHeight + UI_SIZES.screen.topInset,
    padding: UI_SIZES.spacing.big,
  },
  closeButton: {
    position: 'absolute',
    right: UI_SIZES.spacing.medium,
    top: UI_SIZES.spacing.medium,
  },
  container: {
    backgroundColor: `rgba(0, 0, 0, ${UI_VALUES.opacity.modal})`,
    flex: 1,
    justifyContent: 'center',
  },
});
