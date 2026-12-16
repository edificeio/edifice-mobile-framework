import theme from '~/app/theme';
import type { IEntcoreFlashMessage } from '~/framework/modules/home/reducer/flash-messages';

import type { FlashMessageTint } from './types';

/**
 * levels of message, named by intent. Each one carries the background of the card, and the accent
 * shared by its border and the circle of its icon.
 */
export const TINTS = {
  alert: {
    accent: theme.palette.status.failure.regular,
    arc: theme.palette.status.failure.light,
    background: theme.palette.status.failure.pale,
    icon: 'ui-alert-triangle',
  },
  info: {
    accent: theme.palette.status.info.regular,
    arc: theme.palette.status.info.light,
    background: theme.palette.status.info.pale,
    icon: 'ui-infoCircle',
  },
  neutral: {
    accent: theme.palette.grey.grey,
    arc: theme.palette.grey.cloudy,
    background: theme.palette.grey.pearl,
    icon: 'ui-infoCircle',
  },
  success: {
    accent: theme.palette.status.success.regular,
    arc: theme.palette.status.success.light,
    background: theme.palette.status.success.pale,
    icon: 'ui-infoCircle',
  },
  warning: {
    accent: theme.palette.status.warning.regular,
    arc: theme.palette.status.warning.light,
    background: theme.palette.status.warning.pale,
    icon: 'ui-infoCircle',
  },
} satisfies Record<string, FlashMessageTint>;

export const MESSAGE_TINTS: Record<NonNullable<IEntcoreFlashMessage['color']>, FlashMessageTint> = {
  'blue': TINTS.info,
  'green': TINTS.success,
  'grey-dark': TINTS.neutral,
  'orange': TINTS.warning,
  'red': TINTS.alert,
};
