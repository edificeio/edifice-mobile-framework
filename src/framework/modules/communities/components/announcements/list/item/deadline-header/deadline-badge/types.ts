import type { Temporal } from '@js-temporal/polyfill';

import type { CollectionStatusColors } from '~/framework/modules/communities/components/announcements/list/item/collection/status';

export interface DeadlineBadgeProps {
  colors: CollectionStatusColors;
  deadline: Temporal.Instant;
  isCompleted: boolean;
}
