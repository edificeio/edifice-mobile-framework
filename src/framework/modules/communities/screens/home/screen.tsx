import * as React from 'react';
import { View } from 'react-native';

import {
  AnnouncementSearchType,
  AnnouncementType,
  CommunityClient,
  CommunitySection,
  InvitationResponseDto,
  MembershipClient,
} from '@edifice.io/community-client-rest-rn';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationOptions, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Fade, Placeholder, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import { EmptyContent } from '~/framework/components/empty-screens/base/component';
import { LOADING_ITEM_DATA, PaginatedFlatListProps, staleOrSplice } from '~/framework/components/list/paginated-list';
import { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import { sessionScreen } from '~/framework/components/screen';
import ScrollView from '~/framework/components/scrollView';
import SegmentedControl, { SegmentedControlLoader } from '~/framework/components/segmented-control';
import { HeadingXSText } from '~/framework/components/text';
import { ContentLoader, ContentLoaderProps } from '~/framework/hooks/loader';
import AnnouncementListItem from '~/framework/modules/communities/components/announcements/list/item/';
import { getCollectionStatus } from '~/framework/modules/communities/components/announcements/list/item/collection';
import PostDetailsLoader from '~/framework/modules/communities/components/announcements/post/details/loader';
import CommunityInfoBottomSheet from '~/framework/modules/communities/components/community-info-bottom-sheet';
import CommunityWelcomeBottomSheetModal from '~/framework/modules/communities/components/community-welcome-bottomsheet';
import CoursesTile, { CoursesTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/courses';
import DiscussionsTile, { DiscussionsTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/discussions';
import DocumentsTile, { DocumentsTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/documents';
import MembersTile, { MembersTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/members';
import DecoratedPaginatedFlatList from '~/framework/modules/communities/components/list/decorated-paginated-list';
import {
  communityNavBar,
  default as useCommunityScrollableThumbnail,
} from '~/framework/modules/communities/hooks/use-community-navbar';
import { BANNER_BASE_HEIGHT } from '~/framework/modules/communities/hooks/use-community-navbar/community-navbar/styles';
import moduleConfig from '~/framework/modules/communities/module-config';
import { CommunitiesNavigationParams, communitiesRouteNames } from '~/framework/modules/communities/navigation';
import {
  AnnouncementDetails,
  getAnnouncementsDetails,
  getCommunityOpenCollectsCount,
} from '~/framework/modules/communities/service/announcements';
import { DiscussionsSummary, getDiscussionsSummary } from '~/framework/modules/communities/service/discussions';
import { getUserInvitationForCommunity, INVITATION_FIELDS_WITH_UNSEEN } from '~/framework/modules/communities/service/invitations';
import { markSectionAsVisited } from '~/framework/modules/communities/service/memberships';
import { communitiesActions, communitiesSelectors } from '~/framework/modules/communities/store';
import { getCommunityBannerImage, getItemSeparatorStyle } from '~/framework/modules/communities/utils';
import { accountApi } from '~/framework/util/transport';

import styles from './styles';
import type { CommunitiesHomeScreen } from './types';

const ANNOUNCEMENTS_PAGE_SIZE = 20;
const EMPTY_DISCUSSIONS_SUMMARY: DiscussionsSummary = { hasUnreadMessages: false, totalDiscussions: 0 };

const ANNOUNCEMENT_FILTERS = [
  { i18n: 'communities-announcements-filter-all', id: 'all', searchType: AnnouncementSearchType.ALL, type: undefined },
  {
    i18n: 'communities-announcements-filter-information',
    id: 'information',
    searchType: AnnouncementSearchType.INFORMATION,
    type: AnnouncementType.INFORMATION,
  },
  {
    i18n: 'communities-announcements-filter-collect',
    id: 'collect',
    searchType: AnnouncementSearchType.COLLECT,
    type: AnnouncementType.COLLECT,
  },
] as const;

const ALL_FILTER_INDEX = ANNOUNCEMENT_FILTERS.findIndex(filter => filter.type === undefined);
const COLLECT_FILTER_INDEX = ANNOUNCEMENT_FILTERS.findIndex(filter => filter.type === AnnouncementType.COLLECT);

type AnnouncementsPage = (AnnouncementDetails<number> | typeof LOADING_ITEM_DATA)[];

// Stable identity, so a filter without a list of its own doesn't hand a brand new array to the list on every render.
const NO_ANNOUNCEMENTS: AnnouncementsPage = [];

const BannerLoader = () => {
  const { top: statusBarHeight } = useSafeAreaInsets();
  const bannerStyle = React.useMemo(
    () => [styles.loaderBanner, { height: BANNER_BASE_HEIGHT + statusBarHeight }],
    [statusBarHeight],
  );

  return <PlaceholderMedia style={bannerStyle} />;
};

const TitleLoader = ({ isShort }: { isShort?: boolean }) => {
  return <PlaceholderLine noMargin style={[styles.loaderSectionTitle, isShort && styles.loaderSectionTitleShort]} />;
};

export const computeNavBar = (
  props: NativeStackScreenProps<CommunitiesNavigationParams, typeof communitiesRouteNames.home>,
): NativeStackNavigationOptions => communityNavBar(props, () => {});

export const CommunitiesHomeScreenLoaded = function ({
  discussionsSummary,
  image,
  membersId,
  navigation,
  refreshDiscussionsSummary,
  refreshUserInvitation,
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
  React.useEffect(() => {
    (showWelcome && invitationId !== undefined ? welcomeModalRef.current?.present : welcomeModalRef.current?.dismiss)?.();
  }, [showWelcome, invitationId]);

  const { role, sentBy, unseen } = invitation || {};
  const hasNewDocuments = !!unseen?.resources;
  const hasNewCourseContent = !!unseen?.wiki;
  const { displayName: senderName, entId: senderId } = sentBy || {};
  const canShowInfoModal = role && senderId && senderName;
  const platformUrl = session.platform.url;

  const infoModalRef = React.useRef<BottomSheetModalMethods>(null);

  const openInfoModal = React.useCallback(() => {
    infoModalRef.current?.present();
  }, []);

  React.useEffect(() => {
    navigation.setOptions(communityNavBar({ navigation, route }, openInfoModal));
  }, [navigation, openInfoModal, route]);

  const keyExtractor = React.useCallback<NonNullable<PaginatedFlatListProps<AnnouncementDetails<number>>['keyExtractor']>>(
    item => item.resourceId.toString(),
    [],
  );

  const [announcementsByFilter, setAnnouncementsByFilter] = React.useState<Record<number, AnnouncementsPage>>({});
  const [isLoadingAnnouncements, setIsLoadingAnnouncements] = React.useState(true);
  const [filterIndex, setFilterIndex] = React.useState(ALL_FILTER_INDEX);
  const [openCollectsCount, setOpenCollectsCount] = React.useState<number | undefined>(undefined);

  const announcements = announcementsByFilter[ALL_FILTER_INDEX] ?? NO_ANNOUNCEMENTS;

  const recycled = React.useMemo(() => {
    const { type } = ANNOUNCEMENT_FILTERS[filterIndex];
    if (!type) return NO_ANNOUNCEMENTS;

    const firstHole = announcements.indexOf(LOADING_ITEM_DATA);
    const loadedHead = firstHole < 0 ? announcements : announcements.slice(0, firstHole);

    return loadedHead.filter(item => item !== LOADING_ITEM_DATA && item.type === type);
  }, [announcements, filterIndex]);

  const data = React.useMemo<AnnouncementsPage>(() => {
    const own = announcementsByFilter[filterIndex];
    if (own) return own;
    if (filterIndex === ALL_FILTER_INDEX) return NO_ANNOUNCEMENTS;

    const isAllComplete = announcements.length > 0 && !announcements.includes(LOADING_ITEM_DATA);
    return isAllComplete ? recycled : [...recycled, LOADING_ITEM_DATA];
  }, [announcementsByFilter, filterIndex, announcements, recycled]);

  const renderItem = React.useCallback(
    ({ index, item }: { index: number; item: AnnouncementDetails<number> }) => {
      const itemSeparator = getItemSeparatorStyle(index, data.length, styles.itemSeparator);
      const separatorColor =
        itemSeparator && item.type === AnnouncementType.COLLECT
          ? { borderBottomColor: getCollectionStatus(item, role).colors.light }
          : undefined;
      const itemStyle = [styles.itemContainer, itemSeparator, separatorColor];

      return <AnnouncementListItem announcement={item} session={session} style={itemStyle} userRole={role} />;
    },
    [data.length, role, session],
  );

  const [scrollElements, scrollViewProps] = useCommunityScrollableThumbnail({
    image,
    navigation,
    title,
  });

  const segments = React.useMemo(
    () =>
      ANNOUNCEMENT_FILTERS.map((filter, index) => ({
        badgeColor: theme.palette.status.failure.regular,
        count: index === COLLECT_FILTER_INDEX ? openCollectsCount || undefined : undefined,
        id: filter.id,
        text: I18n.get(filter.i18n),
      })),
    [openCollectsCount],
  );

  const onFilterChange = React.useCallback((index?: number) => setFilterIndex(index ?? 0), []);

  // Sync the SegmentedControl + loader with the announcements list + loader
  const filters = React.useMemo(() => {
    if (isLoadingAnnouncements) return <SegmentedControlLoader isFullWidth />;

    return announcements.length ? (
      <SegmentedControl initialSelectedIndex={filterIndex} segments={segments} onChange={onFilterChange} />
    ) : null;
  }, [isLoadingAnnouncements, announcements.length, filterIndex, segments, onFilterChange]);

  const markWikiAsVisited = React.useCallback(() => {
    markSectionAsVisited(session, communityId, CommunitySection.WIKI);
  }, [communityId, session]);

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

  const refreshOpenCollectsCount = React.useCallback(() => {
    getCommunityOpenCollectsCount(communityId, role)
      .then(setOpenCollectsCount)
      .catch(e => console.error('Error while loading community open collects count', e));
  }, [communityId, role]);

  const loadingPagesRef = React.useRef<Set<string>>(new Set());
  const hasLoadedOnceRef = React.useRef(false);
  const recycledRef = React.useRef(recycled);
  recycledRef.current = recycled;

  const loadPage = React.useCallback(
    async (page: number, reloadAll?: boolean) => {
      // A refresh always reloads the 'all' list, which every other list derives from
      const targetFilterIndex = reloadAll ? ALL_FILTER_INDEX : filterIndex;
      const loadingPageKey = `${targetFilterIndex}-${page}`;
      if (loadingPagesRef.current.has(loadingPageKey)) return;
      loadingPagesRef.current.add(loadingPageKey);

      // Pull to refresh: skip the first `reloadAll` at mount
      if (reloadAll && hasLoadedOnceRef.current) {
        refreshDiscussionsSummary();
        refreshUserInvitation();
        refreshOpenCollectsCount();
      }
      hasLoadedOnceRef.current = true;

      try {
        const { announcements: newAnnouncements, total } = await getAnnouncementsDetails(
          communityId,
          page,
          ANNOUNCEMENTS_PAGE_SIZE,
          ANNOUNCEMENT_FILTERS[targetFilterIndex].searchType,
          role,
        );

        setAnnouncementsByFilter(prevData => {
          const merged = staleOrSplice({
            newData: newAnnouncements,
            previousData: prevData[targetFilterIndex] ?? NO_ANNOUNCEMENTS,
            reloadAll,
            start: page * ANNOUNCEMENTS_PAGE_SIZE,
            total,
          });

          // Put the prefix back because `staleOrSplice` can start over from an empty array
          const prefix = targetFilterIndex === ALL_FILTER_INDEX ? NO_ANNOUNCEMENTS : recycledRef.current;
          if (prefix.length) merged.splice(0, prefix.length, ...prefix);

          // On a refresh, drop the derived lists
          return reloadAll ? { [ALL_FILTER_INDEX]: merged } : { ...prevData, [targetFilterIndex]: merged };
        });
      } catch (e) {
        console.error('Error while loading community announcements list', e);
      } finally {
        setIsLoadingAnnouncements(false);
        loadingPagesRef.current.delete(loadingPageKey);
      }
    },
    [communityId, filterIndex, refreshDiscussionsSummary, refreshOpenCollectsCount, refreshUserInvitation, role],
  );

  // Skip the first focus: the parent has just fetched the summary and the invitation
  const isFirstFocusRef = React.useRef(true);
  useFocusEffect(
    React.useCallback(() => {
      if (isFirstFocusRef.current) {
        isFirstFocusRef.current = false;
        return;
      }
      refreshDiscussionsSummary();
      refreshUserInvitation();
    }, [refreshDiscussionsSummary, refreshUserInvitation]),
  );

  useFocusEffect(
    React.useCallback(() => {
      markSectionAsVisited(session, communityId, CommunitySection.ANNOUNCEMENTS);
    }, [communityId, session]),
  );

  useFocusEffect(refreshOpenCollectsCount);

  return (
    <>
      <DecoratedPaginatedFlatList
        alwaysBounceVertical={false}
        data={data}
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
      {invitation?.role && <CommunityWelcomeBottomSheetModal role={invitation?.role} title={title} ref={welcomeModalRef} />}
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

export const CommunitiesHomeScreenPlaceholder = () => (
  <ScrollView scrollEnabled={false}>
    <Placeholder Animation={Fade}>
      <BannerLoader />
      <View style={styles.loaderPage}>
        <TitleLoader />
        <View style={styles.tilesCol}>
          <MembersTileLoader />
          <View style={styles.tilesRow}>
            <View style={styles.tilesCol}>
              <DocumentsTileLoader />
            </View>
            <View style={styles.tilesCol}>
              <CoursesTileLoader />
              <DiscussionsTileLoader />
            </View>
          </View>
        </View>
        <View style={styles.announcementHeader}>
          <TitleLoader isShort={true} />
          <SegmentedControlLoader isFullWidth />
        </View>
      </View>
      <PostDetailsLoader />
    </Placeholder>
  </ScrollView>
);

export default sessionScreen<CommunitiesHomeScreen.AllProps>(function CommunitiesHomeScreen({
  navigation,
  route,
  route: {
    params: { communityId },
  },
  session,
}) {
  const data = useSelector(communitiesSelectors.getCommunityDetails(communityId));
  const dispatch = useDispatch();
  const setData = React.useCallback(
    (newData: Parameters<typeof communitiesActions.loadCommunityDetails>[1]) =>
      dispatch(communitiesActions.loadCommunityDetails(communityId, newData)),
    [dispatch, communityId],
  );
  const [userInvitation, setUserInvitation] = React.useState<InvitationResponseDto | undefined>(undefined);
  const [discussionsSummary, setDiscussionsSummary] = React.useState<DiscussionsSummary>(EMPTY_DISCUSSIONS_SUMMARY);

  const loadContent = React.useCallback(async () => {
    const [community, invitations, fetchedUserInvitation, fetchedDiscussionsSummary] = await Promise.all([
      accountApi(session, moduleConfig, CommunityClient).getCommunity(communityId),
      accountApi(session, moduleConfig, MembershipClient).getMembers(communityId, { includePending: true, page: 1, size: 20 }),
      getUserInvitationForCommunity(session, communityId, INVITATION_FIELDS_WITH_UNSEEN),
      getDiscussionsSummary(session, communityId).catch(e => {
        console.error('Error while loading community discussions summary', e);
        return EMPTY_DISCUSSIONS_SUMMARY;
      }),
    ]);

    setData({
      ...community,
      membersId: invitations.items.map(item => item.user.entId),
      totalMembers: invitations.meta.totalItems,
    });
    setUserInvitation(fetchedUserInvitation);
    setDiscussionsSummary(fetchedDiscussionsSummary);
  }, [communityId, session, setData]);

  const refreshDiscussionsSummary = React.useCallback(() => {
    getDiscussionsSummary(session, communityId)
      .then(setDiscussionsSummary)
      .catch(e => console.error('Error while refreshing community discussions summary', e));
  }, [communityId, session]);

  const refreshUserInvitation = React.useCallback(() => {
    getUserInvitationForCommunity(session, communityId, INVITATION_FIELDS_WITH_UNSEEN)
      .then(setUserInvitation)
      .catch(e => console.error('Error while refreshing community user invitation', e));
  }, [communityId, session]);

  const image = React.useMemo(() => (data ? getCommunityBannerImage(data) : undefined), [data]);

  const spotlightedCourseId = React.useMemo(() => (data ? data.courseEntId : undefined), [data]);

  const invitationId = userInvitation?.id;
  const realRoute = React.useMemo(() => ({ ...route, params: { ...route.params, invitationId } }), [invitationId, route]);

  const renderContent: NonNullable<ContentLoaderProps['renderContent']> = React.useCallback(
    refreshControl =>
      data ? (
        <CommunitiesHomeScreenLoaded
          navigation={navigation}
          route={realRoute}
          refreshControl={refreshControl}
          {...data}
          discussionsSummary={discussionsSummary}
          refreshDiscussionsSummary={refreshDiscussionsSummary}
          refreshUserInvitation={refreshUserInvitation}
          image={image!}
          membersId={data.membersId ?? []}
          session={session}
          spotlightedCourseId={spotlightedCourseId}
          totalMembers={data.totalMembers ?? 0}
          userInvitation={userInvitation}
        />
      ) : (
        <EmptyContentScreen />
      ),
    [
      data,
      navigation,
      realRoute,
      discussionsSummary,
      refreshDiscussionsSummary,
      refreshUserInvitation,
      image,
      session,
      spotlightedCourseId,
      userInvitation,
    ],
  );

  return <ContentLoader loadContent={loadContent} renderLoading={CommunitiesHomeScreenPlaceholder} renderContent={renderContent} />;
});
