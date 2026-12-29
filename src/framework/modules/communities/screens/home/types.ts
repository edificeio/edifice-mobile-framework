import { ImageURISource, ScrollViewProps } from 'react-native';

import { CommunityResponseDto, InvitationResponseDto } from '@edifice.io/community-client-rest-rn';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthActiveAccount } from '~/framework/modules/auth/model';
import type { CommunitiesNavigationParams } from '~/framework/modules/communities/navigation';
import type { DiscussionsSummary } from '~/framework/modules/communities/service/discussions';

export namespace CommunitiesHomeScreen {
  export interface NavParams {
    communityId: number;
    hasJoinedWithCode?: boolean;
    invitationId?: number;
    showWelcome?: boolean;
  }
  export type NavigationProps = NativeStackScreenProps<CommunitiesNavigationParams, 'home'>;
  export type AllProps = CommunitiesHomeScreen.NavigationProps;
  export type RequiredData = Pick<CommunityResponseDto, 'title' | 'welcomeNote'> & {
    discussionsSummary: DiscussionsSummary;
    refreshDiscussionsSummary: () => void;
    refreshUserInvitation: () => void;
    totalMembers: number;
    membersId: string[];
    session: AuthActiveAccount;
    image: ImageURISource[];
    spotlightedCourseId?: string;
    userInvitation?: InvitationResponseDto;
  };
  export type AllPropsLoaded = CommunitiesHomeScreen.AllProps & RequiredData & Pick<ScrollViewProps, 'refreshControl'>;
}
