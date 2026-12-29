import * as React from 'react';
import { TouchableOpacity, View } from 'react-native';

import { InvitationStatus } from '@edifice.io/community-client-rest-rn';
import { useSelector } from 'react-redux';

import theme from '~/app/theme';
import { SvgIconName } from '~/framework/components/picture';
import { BodyBoldText } from '~/framework/components/text';
import { COMMUNITY_DEFAULT_THUMBNAIL_IMAGE_SIZE } from '~/framework/modules/communities/adapter';
import CommunityInvitationBadge from '~/framework/modules/communities/components/community-invitation-badge';
import CommunityMembersPill from '~/framework/modules/communities/components/community-members-pill/';
import NewContentDot from '~/framework/modules/communities/components/new-content-dot';
import { injectImageSource } from '~/framework/modules/media';
import { Image } from '~/framework/modules/media/components/image';
import { selectAggregatedApps } from '~/framework/modules/myapps/reducer';
import type { AppsInfoAggregated } from '~/framework/modules/myapps/types';
import { sessionImageSource } from '~/framework/util/transport';

import { getCardStyle, styles } from './styles';
import { CommunityCardSmallProps } from './types';

// Same icon as the communities tab (module-config displayPictureFocus).
const FALLBACK_ICON: SvgIconName = 'communities-fill';
const JOINED_STATUSES = new Set<InvitationStatus>([InvitationStatus.ACCEPTED, InvitationStatus.REQUEST_ACCEPTED]);

const renderMembersPill = (membersCount?: number) => {
  if (!membersCount) return null;
  return <CommunityMembersPill membersCount={membersCount} />;
};

const renderStatusIndicator = (invitationStatus: InvitationStatus, hasNewContent?: boolean) => {
  if (invitationStatus === InvitationStatus.PENDING) return <CommunityInvitationBadge />;
  if (hasNewContent && JOINED_STATUSES.has(invitationStatus)) {
    return <NewContentDot testID="community-card-small-new-content" />;
  }
  return null;
};

export const CommunityCardSmall = ({
  hasNewContent,
  image,
  invitationStatus,
  itemSeparatorStyle,
  membersCount,
  onPress,
  title,
}: Readonly<CommunityCardSmallProps>) => {
  const aggregatedApps = useSelector(selectAggregatedApps);
  // Missing until the user's apps are loaded (aggregatedApps is empty when loading them fails at startup).
  const appTheme: AppsInfoAggregated | undefined = aggregatedApps.Communities;
  const imageSource = React.useMemo(
    () => (image ? sessionImageSource(injectImageSource(image, COMMUNITY_DEFAULT_THUMBNAIL_IMAGE_SIZE)) : undefined),
    [image],
  );

  const cardStyle = React.useMemo(
    () => [getCardStyle(invitationStatus), itemSeparatorStyle],
    [invitationStatus, itemSeparatorStyle],
  );

  return (
    <TouchableOpacity style={cardStyle} onPress={onPress} testID="community-card-small">
      <Image
        fallback={{
          accentColors:
            appTheme?.color && appTheme.color !== 'nabook-color' ? theme.palette.apps[appTheme.color] : theme.palette.primary,
          icon: { name: (appTheme?.icon ?? FALLBACK_ICON) as SvgIconName, type: 'Svg' },
        }}
        source={imageSource}
        style={styles.imgContainer}
      />
      {renderMembersPill(membersCount)}
      {renderStatusIndicator(invitationStatus, hasNewContent)}
      <View style={styles.titleContainer}>
        <BodyBoldText numberOfLines={1} ellipsizeMode="tail">
          {title}
        </BodyBoldText>
      </View>
    </TouchableOpacity>
  );
};
