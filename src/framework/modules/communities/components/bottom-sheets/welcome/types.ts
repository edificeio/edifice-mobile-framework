import { CommunityResponseDto, MembershipRole } from '@edifice.io/community-client-rest-rn';

export interface CommunityWelcomeBottomSheetProps {
  title: CommunityResponseDto['title'];
  role: MembershipRole;
}
