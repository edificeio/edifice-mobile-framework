import * as React from 'react';

import { CommunityClient, InvitationResponseDto, MembershipClient } from '@edifice.io/community-client-rest-rn';
import { useDispatch, useSelector } from 'react-redux';

import moduleConfig from '~/framework/modules/communities/module-config';
import { DiscussionsSummary, getDiscussionsSummary } from '~/framework/modules/communities/service/discussions';
import { getUserInvitationForCommunity, INVITATION_FIELDS_WITH_UNSEEN } from '~/framework/modules/communities/service/invitations';
import { communitiesActions, communitiesSelectors } from '~/framework/modules/communities/store';
import { accountApi } from '~/framework/util/transport';

import { UseCommunityHome, UseCommunityHomeParams } from './types';

const EMPTY_DISCUSSIONS_SUMMARY: DiscussionsSummary = { hasUnreadMessages: false, totalDiscussions: 0 };

/** Data of the community home screen, except the announcements */
export function useCommunityHome({ communityId, session }: UseCommunityHomeParams): UseCommunityHome {
  const dispatch = useDispatch();
  const community = useSelector(communitiesSelectors.getCommunityDetails(communityId));
  const [userInvitation, setUserInvitation] = React.useState<InvitationResponseDto | undefined>(undefined);
  const [discussionsSummary, setDiscussionsSummary] = React.useState<DiscussionsSummary>(EMPTY_DISCUSSIONS_SUMMARY);

  const loadContent = React.useCallback(async () => {
    const [fetchedCommunity, invitations, fetchedUserInvitation, fetchedDiscussionsSummary] = await Promise.all([
      accountApi(session, moduleConfig, CommunityClient).getCommunity(communityId),
      accountApi(session, moduleConfig, MembershipClient).getMembers(communityId, { includePending: true, page: 1, size: 20 }),
      getUserInvitationForCommunity(session, communityId, INVITATION_FIELDS_WITH_UNSEEN),
      getDiscussionsSummary(session, communityId).catch(e => {
        console.error('Error while loading community discussions summary', e);
        return EMPTY_DISCUSSIONS_SUMMARY;
      }),
    ]);

    dispatch(
      communitiesActions.loadCommunityDetails(communityId, {
        ...fetchedCommunity,
        membersId: invitations.items.map(item => item.user.entId),
        totalMembers: invitations.meta.totalItems,
      }),
    );
    setUserInvitation(fetchedUserInvitation);
    setDiscussionsSummary(fetchedDiscussionsSummary);
  }, [communityId, dispatch, session]);

  // Each request handles its own error, so that a failing one doesn't prevent the other from being refreshed
  const refreshHomeData = React.useCallback(() => {
    getDiscussionsSummary(session, communityId)
      .then(setDiscussionsSummary)
      .catch(e => console.error('Error while refreshing community discussions summary', e));
    getUserInvitationForCommunity(session, communityId, INVITATION_FIELDS_WITH_UNSEEN)
      .then(setUserInvitation)
      .catch(e => console.error('Error while refreshing community user invitation', e));
  }, [communityId, session]);

  return { community, discussionsSummary, loadContent, refreshHomeData, userInvitation };
}
