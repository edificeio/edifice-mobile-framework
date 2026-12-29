import type { InvitationResponseDto } from '@edifice.io/community-client-rest-rn';

import type { AuthActiveAccount } from '~/framework/modules/auth/model';
import type { DiscussionsSummary } from '~/framework/modules/communities/service/discussions';
import type { CommunityDetails } from '~/framework/modules/communities/store';

export interface UseCommunityHome {
  community?: CommunityDetails;
  discussionsSummary: DiscussionsSummary;
  loadContent: () => Promise<void>;
  refreshHomeData: () => void;
  userInvitation?: InvitationResponseDto;
}

export interface UseCommunityHomeParams {
  communityId: number;
  session: AuthActiveAccount;
}
