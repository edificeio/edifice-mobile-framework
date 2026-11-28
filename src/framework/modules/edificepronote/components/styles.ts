import { ColorValue, StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export type IntegratedTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export const TONE_COLORS: Record<IntegratedTone, { accent: ColorValue; background: ColorValue }> = {
  danger: { accent: theme.palette.status.failure.regular, background: theme.palette.status.failure.pale },
  info: { accent: theme.palette.status.info.regular, background: theme.palette.status.info.pale },
  neutral: { accent: theme.palette.grey.graphite, background: theme.palette.grey.pearl },
  success: { accent: theme.palette.status.success.regular, background: theme.palette.status.success.pale },
  warning: { accent: theme.palette.status.warning.regular, background: theme.palette.status.warning.pale },
};

export const sharedStyles = StyleSheet.create({
  card: {
    backgroundColor: theme.ui.background.card,
    borderColor: theme.palette.grey.cloudy,
    borderRadius: UI_SIZES.radius.newCard,
    borderWidth: UI_SIZES.border.thin,
    overflow: 'hidden',
  },
  cardPadded: {
    gap: UI_SIZES.spacing.small,
    padding: UI_SIZES.spacing.medium,
  },
  fill: {
    flex: 1,
  },
  muted: {
    color: theme.ui.text.light,
  },
  overline: {
    color: theme.ui.text.light,
    textTransform: 'uppercase',
  },
  row: {
    alignItems: 'center',
    borderTopColor: theme.palette.grey.pearl,
    borderTopWidth: UI_SIZES.border.thin,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
    paddingHorizontal: UI_SIZES.spacing.medium,
    paddingVertical: UI_SIZES.spacing.small,
  },
  stack: {
    gap: UI_SIZES.spacing.medium,
  },
  textColumn: {
    flex: 1,
    gap: UI_SIZES.spacing.tinyExtra,
  },
  wrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: UI_SIZES.spacing.minor,
  },
});
