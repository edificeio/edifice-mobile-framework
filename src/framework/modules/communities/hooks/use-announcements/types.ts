import type { MembershipRole } from '@edifice.io/community-client-rest-rn';

import type { PaginatedListItem } from '~/framework/components/list/paginated-list';
import type { AnnouncementDetails } from '~/framework/modules/communities/service/announcements';

export type AnnouncementsPage = PaginatedListItem<AnnouncementDetails<number>>[];

export interface UseAnnouncements {
  filteredAnnouncements: AnnouncementsPage;
  filterIndex: number;
  hasAnnouncements: boolean;
  isLoading: boolean;
  loadPage: (page: number, reloadAll?: boolean) => Promise<void>;
  onFilterChange: (index?: number) => void;
  openCollectsCount?: number;
}

export interface UseAnnouncementsParams {
  communityId: number;
  onRefresh: () => void;
  role?: MembershipRole;
}
