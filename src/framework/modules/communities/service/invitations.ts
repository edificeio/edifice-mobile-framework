import {
  CommunityClient,
  CommunityType,
  InvitationClient,
  InvitationFields,
  InvitationStatus,
  InvitationTargetType,
  SortDirection,
  UserInvitationSortField,
} from '@edifice.io/community-client-rest-rn';
import { InvitationResponseDtoWithThumbnails } from '@edifice.io/community-client-rest-rn/utils';

import { AuthActiveAccount } from '~/framework/modules/auth/model';
import { JoinCodeResult } from '~/framework/modules/communities/model';
import moduleConfig from '~/framework/modules/communities/module-config';
import { accountApi } from '~/framework/util/transport';
import { HTTPError } from '~/framework/util/transport/error';

const INVITATION_FIELDS: InvitationFields[] = ['stats', 'community'];
export const INVITATION_FIELDS_WITH_UNSEEN: InvitationFields[] = [...INVITATION_FIELDS, 'unseen'];

export const getInvitations = async (
  session: AuthActiveAccount,
  page: number,
  size: number,
  { communityType, status }: { communityType?: CommunityType; status?: InvitationStatus } = {},
): Promise<{ items: InvitationResponseDtoWithThumbnails[]; total: number }> => {
  const { items, meta } = await accountApi(session, moduleConfig, InvitationClient).getUserInvitations({
    communityType,
    fields: status === InvitationStatus.PENDING ? INVITATION_FIELDS : INVITATION_FIELDS_WITH_UNSEEN,
    page: page + 1,
    size,
    sortBy: UserInvitationSortField.COMMUNITY_TITLE,
    sortDirection: SortDirection.ASC,
    status,
    targetType: InvitationTargetType.ALL,
  });

  return { items, total: meta.totalItems };
};

export const getInvitationWithCommunity = async (
  session: AuthActiveAccount,
  invitationId: number,
  communityId: number,
): Promise<InvitationResponseDtoWithThumbnails> => {
  const { items } = await accountApi(session, moduleConfig, InvitationClient).getUserInvitations({
    communityId,
    fields: INVITATION_FIELDS,
    targetType: InvitationTargetType.ALL,
  });
  const invitation = items.find(item => item.id === invitationId);
  if (!invitation) throw new Error(`Invitation ${invitationId} not found in community ${communityId}`);

  return invitation;
};

export const getUserInvitationForCommunity = async (
  session: AuthActiveAccount,
  communityId: number,
  fields: InvitationFields[] = INVITATION_FIELDS,
): Promise<InvitationResponseDtoWithThumbnails | undefined> => {
  const { items } = await accountApi(session, moduleConfig, InvitationClient).getUserInvitations({
    communityId,
    fields,
    targetType: InvitationTargetType.ALL,
  });

  return items.at(0);
};

export const getPendingInvitationsCount = async (session: AuthActiveAccount): Promise<number> => {
  const { meta } = await accountApi(session, moduleConfig, InvitationClient).getUserInvitations({
    size: 1,
    status: InvitationStatus.PENDING,
    targetType: InvitationTargetType.ALL,
  });

  return meta.totalItems;
};

const INVALID_JOIN_CODE_STATUSES = new Set([400, 404]);
const ALREADY_REQUESTED_ERROR_MESSAGE = 'invitation.already_exists';

const isAlreadyRequestedError = async (e: unknown) => {
  if (!(e instanceof HTTPError) || e.status !== 400) return false;
  try {
    const { message } = await e.json();
    return message === ALREADY_REQUESTED_ERROR_MESSAGE;
  } catch {
    return false;
  }
};

export const joinCommunityWithCode = async (session: AuthActiveAccount, joinCode: string): Promise<JoinCodeResult> => {
  try {
    const { isMember } = await accountApi(session, moduleConfig, CommunityClient).getCommunityByJoinCode(joinCode);
    if (isMember) return JoinCodeResult.ALREADY_MEMBER;
  } catch (e) {
    if (e instanceof HTTPError && INVALID_JOIN_CODE_STATUSES.has(e.status)) return JoinCodeResult.INVALID;
    throw e;
  }
  try {
    await accountApi(session, moduleConfig, InvitationClient).joinCommunity({ joinCode });
  } catch (e) {
    if (await isAlreadyRequestedError(e)) return JoinCodeResult.ALREADY_REQUESTED;
    throw e;
  }
  return JoinCodeResult.JOINED;
};
