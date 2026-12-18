/**
 * Data model for the module communities
 */

import { MembershipRole } from '@edifice.io/community-client-rest-rn';

export type DiscussionStatus = 'hidden' | 'locked';

export const rolesI18n: Record<MembershipRole, string> = {
  [MembershipRole.ADMIN]: 'communities-role-admin',
  [MembershipRole.MEMBER]: 'communities-role-member',
};

export enum JoinCodeResult {
  ALREADY_MEMBER = 'ALREADY_MEMBER',
  ALREADY_REQUESTED = 'ALREADY_REQUESTED',
  INVALID = 'INVALID',
  JOINED = 'JOINED',
}
