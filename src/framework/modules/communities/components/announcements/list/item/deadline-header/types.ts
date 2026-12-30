import type { DeadlineBadgeProps } from '~/framework/modules/communities/components/announcements/list/item/deadline-header/deadline-badge';

export interface DeadlineHeaderProps extends DeadlineBadgeProps {
  dateText: string;
  title: string;
  titleTestID?: string;
}
