import { ImageURISource, ViewStyle } from 'react-native';

import { CommunityUnseenDto, DiscussionDto, DiscussionIcon } from '@edifice.io/community-client-rest-rn';

import theme, { IShades } from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { SvgIconName } from '~/framework/components/picture';
import { COMMUNITY_DEFAULT_THUMBNAIL_IMAGE_SIZE } from '~/framework/modules/communities/adapter';
import { DiscussionStatus } from '~/framework/modules/communities/model';
import { CommunityDetails } from '~/framework/modules/communities/store';
import { toURISource } from '~/framework/modules/media';

export const getCommunityBannerImage = (community?: Pick<CommunityDetails, 'image' | 'mobileThumbnails'>): ImageURISource[] => {
  if (community?.mobileThumbnails?.length)
    return community.mobileThumbnails.map(src => ({ ...src, ...COMMUNITY_DEFAULT_THUMBNAIL_IMAGE_SIZE }));
  return community?.image ? [toURISource(community.image)] : [];
};

export const getItemSeparatorStyle = (index: number, totalLength: number, separatorStyle: ViewStyle) => {
  const isLastItem = index === totalLength - 1;
  return isLastItem ? undefined : separatorStyle;
};

export const hasUnseenContent = (unseen?: CommunityUnseenDto): boolean => (unseen?.total ?? 0) > 0;

export const ESTIMATED_LIST_SIZE = {
  height: UI_SIZES.getViewHeight(),
  width: UI_SIZES.screen.width,
};

export type DiscussionTypeConfig = {
  color: IShades;
  icon: SvgIconName;
};

export const DISCUSSION_TYPE_CONFIG: Record<DiscussionIcon, DiscussionTypeConfig> = {
  [DiscussionIcon.DISCUSSION]: { color: theme.palette.complementary.blue, icon: 'ui-conversation' },
  [DiscussionIcon.EVENT]: { color: theme.palette.complementary.green, icon: 'ui-calendarLight' },
  [DiscussionIcon.IMPORTANT]: { color: theme.palette.complementary.orange, icon: 'ui-arrow-important' },
  [DiscussionIcon.OTHER]: { color: theme.palette.complementary.yellow, icon: 'ui-topic-other' },
  [DiscussionIcon.QUESTION]: { color: theme.palette.complementary.purple, icon: 'ui-question' },
};

export type DiscussionStatusConfig = {
  i18nKey: string;
  icon: SvgIconName;
};

export const DISCUSSION_STATUS_CONFIG: Record<DiscussionStatus, DiscussionStatusConfig> = {
  hidden: { i18nKey: 'communities-discussion-status-hidden', icon: 'ui-hide' },
  locked: { i18nKey: 'communities-discussion-status-locked', icon: 'ui-lock' },
};

export const getDiscussionStatus = (discussion: Pick<DiscussionDto, 'hiddenAt' | 'lockedAt'>): DiscussionStatus | undefined => {
  if (discussion.hiddenAt) return 'hidden';
  if (discussion.lockedAt) return 'locked';
  return undefined;
};

export const getDiscussionStatusIcon = (status?: DiscussionStatus): SvgIconName => {
  return status ? DISCUSSION_STATUS_CONFIG[status].icon : 'ui-messageInfo';
};
