import * as React from 'react';
import { View } from 'react-native';

import { AnnouncementSearchType, AnnouncementType, CommunitySection, MembershipRole } from '@edifice.io/community-client-rest-rn';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationOptions, NativeStackScreenProps } from '@react-navigation/native-stack';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import { EmptyContent } from '~/framework/components/empty-screens/base/component';
import { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import SegmentedControl, { SegmentedControlLoader } from '~/framework/components/segmented-control';
import { HeadingXSText } from '~/framework/components/text';
import { ContentLoader, ContentLoaderProps } from '~/framework/hooks/loader';
import { withSession } from '~/framework/modules/auth/util';
import AnnouncementListItem from '~/framework/modules/communities/components/announcements/list/item/';
import { getCollectionStatus, STATUS_COLORS } from '~/framework/modules/communities/components/announcements/list/item/collection';
import PostDetailsLoader from '~/framework/modules/communities/components/announcements/post/details/loader';
import { CommunityInfoBottomSheet, CommunityWelcomeBottomSheet } from '~/framework/modules/communities/components/bottom-sheets';
import CoursesTile from '~/framework/modules/communities/components/home-screen-tiles/courses';
import DiscussionsTile from '~/framework/modules/communities/components/home-screen-tiles/discussions';
import DocumentsTile from '~/framework/modules/communities/components/home-screen-tiles/documents';
import MembersTile from '~/framework/modules/communities/components/home-screen-tiles/members';
import DecoratedPaginatedFlatList from '~/framework/modules/communities/components/list/decorated-paginated-list';
import HomeScreenLoader from '~/framework/modules/communities/components/loader/home-screen';
import {
  ANNOUNCEMENT_FILTERS,
  ANNOUNCEMENTS_PAGE_SIZE,
  useAnnouncements,
} from '~/framework/modules/communities/hooks/use-announcements';
import { useCommunityHome } from '~/framework/modules/communities/hooks/use-community-home';
import {
  communityNavBar,
  default as useCommunityScrollableThumbnail,
} from '~/framework/modules/communities/hooks/use-community-navbar';
import { CommunitiesNavigationParams, communitiesRouteNames } from '~/framework/modules/communities/navigation';
import { AnnouncementDetails } from '~/framework/modules/communities/service/announcements';
import { markSectionAsVisited } from '~/framework/modules/communities/service/memberships';
import { getCommunityBannerImage, getItemSeparatorStyle } from '~/framework/modules/communities/utils';

import styles from './styles';
import type { CommunitiesHomeScreen } from './types';

const keyExtractor = (item: AnnouncementDetails<number>) => item.resourceId.toString();

const getSeparatorColor = (announcement: AnnouncementDetails<number>, role?: MembershipRole) => {
  if ('collectId' in announcement) return { borderBottomColor: getCollectionStatus(announcement, role).colors.light };
  if (announcement.type === AnnouncementType.HOMEWORK) return { borderBottomColor: STATUS_COLORS.pending.light };
  return undefined;
};

export const computeNavBar = (
  props: NativeStackScreenProps<CommunitiesNavigationParams, typeof communitiesRouteNames.home>,
): NativeStackNavigationOptions => communityNavBar(props, () => {});

export const CommunitiesHomeScreenLoaded = function ({
  discussionsSummary,
  image,
  membersId,
  navigation,
  refreshHomeData,
  route,
  route: {
    params: { communityId, hasJoinedWithCode = false, invitationId, showWelcome = false },
  },
  session,
  spotlightedCourseId,
  title,
  totalMembers,
  userInvitation: invitation,
  welcomeNote,
}: Readonly<CommunitiesHomeScreen.AllPropsLoaded>) {
  const welcomeModalRef = React.useRef<BottomSheetModalMethods>(null);
  const infoModalRef = React.useRef<BottomSheetModalMethods>(null);
  // Skip the first focus: the parent has just fetched the summary and the invitation
  const isFirstFocusRef = React.useRef(true);

  const { role, sentBy, unseen } = invitation || {};
  const { displayName: senderName, entId: senderId } = sentBy || {};
  const hasNewDocuments = !!unseen?.resources;
  const hasNewCourseContent = !!unseen?.wiki;
  const canShowInfoModal = role && senderId && senderName;
  const platformUrl = session.platform.url;

  const { filteredAnnouncements, filterIndex, hasAnnouncements, isLoading, loadPage, onFilterChange, toDoCount } = useAnnouncements(
    {
      communityId,
      onRefresh: refreshHomeData,
      role,
    },
  );

  const [scrollElements, scrollViewProps] = useCommunityScrollableThumbnail({
    image,
    navigation,
    title,
  });

  const openInfoModal = React.useCallback(() => {
    infoModalRef.current?.present();
  }, []);

  const markWikiAsVisited = React.useCallback(() => {
    markSectionAsVisited(session, communityId, CommunitySection.WIKI);
  }, [communityId, session]);

  const renderItem = React.useCallback(
    ({ index, item }: { index: number; item: AnnouncementDetails<number> }) => {
      const itemSeparator = getItemSeparatorStyle(index, filteredAnnouncements.length, styles.itemSeparator);
      const separatorColor = itemSeparator ? getSeparatorColor(item, role) : undefined;
      const itemStyle = [styles.itemContainer, itemSeparator, separatorColor];

      return <AnnouncementListItem announcement={item} session={session} style={itemStyle} userRole={role} />;
    },
    [filteredAnnouncements.length, role, session],
  );

  const segments = React.useMemo(
    () =>
      ANNOUNCEMENT_FILTERS.map(filter => ({
        badgeColor: theme.palette.status.failure.regular,
        count: filter.searchType === AnnouncementSearchType.TO_DO ? toDoCount || undefined : undefined,
        id: filter.id,
        text: I18n.get(filter.i18n),
      })),
    [toDoCount],
  );

  // Sync the SegmentedControl + loader with the announcements list + loader
  const filters = React.useMemo(() => {
    if (isLoading) return <SegmentedControlLoader isFullWidth />;

    return hasAnnouncements ? (
      <SegmentedControl initialSelectedIndex={filterIndex} segments={segments} onChange={onFilterChange} />
    ) : null;
  }, [isLoading, hasAnnouncements, filterIndex, segments, onFilterChange]);

  const stickyElements = React.useMemo(
    () => [
      ...scrollElements,
      <View style={styles.tiles}>
        <HeadingXSText>{title}</HeadingXSText>
        <View style={styles.tilesCol}>
          <MembersTile communityId={communityId} navigation={navigation} membersId={membersId} totalMembers={totalMembers} />
          <View style={styles.tilesRow}>
            <View style={styles.tilesCol}>
              <DocumentsTile communityId={communityId} hasNewContent={hasNewDocuments} navigation={navigation} />
            </View>
            <View style={styles.tilesCol}>
              <CoursesTile
                communityId={communityId}
                hasNewContent={hasNewCourseContent}
                navigation={navigation}
                onOpenCourse={markWikiAsVisited}
                platformUrl={platformUrl}
                spotlightedCourseId={spotlightedCourseId}
                userRole={role}
              />
              <DiscussionsTile
                communityId={communityId}
                navigation={navigation}
                hasUnreadMessages={discussionsSummary.hasUnreadMessages}
                totalDiscussions={discussionsSummary.totalDiscussions}
                userRole={role}
              />
            </View>
          </View>
        </View>
        <View style={styles.announcementHeader}>
          <HeadingXSText>{I18n.get('communities-announcements-title')}</HeadingXSText>
          {filters}
        </View>
      </View>,
    ],
    [
      scrollElements,
      title,
      communityId,
      navigation,
      membersId,
      totalMembers,
      hasNewDocuments,
      hasNewCourseContent,
      markWikiAsVisited,
      platformUrl,
      spotlightedCourseId,
      role,
      discussionsSummary.hasUnreadMessages,
      discussionsSummary.totalDiscussions,
      filters,
    ],
  );

  React.useEffect(() => {
    (showWelcome && invitationId !== undefined ? welcomeModalRef.current?.present : welcomeModalRef.current?.dismiss)?.();
  }, [showWelcome, invitationId]);

  React.useEffect(() => {
    navigation.setOptions(communityNavBar({ navigation, route }, openInfoModal));
  }, [navigation, openInfoModal, route]);

  useFocusEffect(
    React.useCallback(() => {
      if (isFirstFocusRef.current) {
        isFirstFocusRef.current = false;
        return;
      }
      refreshHomeData();
    }, [refreshHomeData]),
  );

  useFocusEffect(
    React.useCallback(() => {
      markSectionAsVisited(session, communityId, CommunitySection.ANNOUNCEMENTS);
    }, [communityId, session]),
  );

  return (
    <>
      <DecoratedPaginatedFlatList
        alwaysBounceVertical={false}
        data={filteredAnnouncements}
        onPageReached={loadPage}
        keyExtractor={keyExtractor}
        ListEmptyComponent={
          <EmptyContent
            extraStyle={styles.emptyContent}
            svg="empty-communities-announcements"
            text={I18n.get('communities-announcements-empty-text')}
            title={I18n.get('communities-announcements-empty-title')}
          />
        }
        pageSize={ANNOUNCEMENTS_PAGE_SIZE}
        renderItem={renderItem}
        renderPlaceholderItem={PostDetailsLoader}
        decorations={stickyElements}
        {...scrollViewProps}
      />
      {invitation?.role ? <CommunityWelcomeBottomSheet role={invitation.role} title={title} ref={welcomeModalRef} /> : null}
      {canShowInfoModal ? (
        <CommunityInfoBottomSheet
          ref={infoModalRef}
          data={{ hasJoinedWithCode, image, role, senderId, senderName, title, totalMembers, welcomeNote }}
        />
      ) : (
        <EmptyContentScreen />
      )}
    </>
  );
};

export default withSession<CommunitiesHomeScreen.AllProps>(function CommunitiesHomeScreen({
  navigation,
  route,
  route: {
    params: { communityId },
  },
  session,
}) {
  const { community, discussionsSummary, loadContent, refreshHomeData, userInvitation } = useCommunityHome({
    communityId,
    session,
  });

  const image = React.useMemo(() => (community ? getCommunityBannerImage(community) : undefined), [community]);

  const invitationId = userInvitation?.id;
  const realRoute = React.useMemo(() => ({ ...route, params: { ...route.params, invitationId } }), [invitationId, route]);

  const renderContent: NonNullable<ContentLoaderProps['renderContent']> = React.useCallback(
    refreshControl =>
      community ? (
        <CommunitiesHomeScreenLoaded
          navigation={navigation}
          route={realRoute}
          refreshControl={refreshControl}
          {...community}
          discussionsSummary={discussionsSummary}
          refreshHomeData={refreshHomeData}
          image={image!}
          membersId={community.membersId ?? []}
          session={session}
          spotlightedCourseId={community.courseEntId}
          totalMembers={community.totalMembers ?? 0}
          userInvitation={userInvitation}
        />
      ) : (
        <EmptyContentScreen />
      ),
    [community, navigation, realRoute, discussionsSummary, refreshHomeData, image, session, userInvitation],
  );

  return <ContentLoader loadContent={loadContent} renderLoading={HomeScreenLoader} renderContent={renderContent} />;
});
