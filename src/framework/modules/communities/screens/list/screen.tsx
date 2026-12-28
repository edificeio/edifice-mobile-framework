import * as React from 'react';
import { View, ViewStyle } from 'react-native';

import { CommunityType, InvitationStatus } from '@edifice.io/community-client-rest-rn';
import { InvitationResponseDtoWithThumbnails } from '@edifice.io/community-client-rest-rn/utils';
import type { NativeStackHeaderItemProps } from '@react-navigation/native-stack';
import type { FlashListRef } from '@shopify/flash-list';
import { useSelector } from 'react-redux';

import { I18n } from '~/app/i18n';
import { headerAction, screenOptions } from '~/app/navigation/util';
import { EmptyScreen } from '~/framework/components/empty-screens';
import { LOADING_ITEM_DATA, PaginatedFlashList, PaginatedFlashListProps } from '~/framework/components/list/paginated-list';
import { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import { sessionScreen } from '~/framework/components/screen';
import { SegmentedControlLoader } from '~/framework/components/segmented-control';
import toast from '~/framework/components/toast';
import CommunityCardSmall from '~/framework/modules/communities/components/community-card-small';
import CommunityCardSmallLoader from '~/framework/modules/communities/components/community-card-small/community-card-small-loader';
import CommunityListFilters, { styles as filtersStyles } from '~/framework/modules/communities/components/community-list-filters';
import { CommunityListFilterButtonLoader } from '~/framework/modules/communities/components/community-list-filters/community-list-filter-button';
import ListFiltersBottomSheet from '~/framework/modules/communities/components/community-list-filters/list-filters-bottom-sheet';
import JoinCodeBottomSheetModal from '~/framework/modules/communities/components/join-code-bottomsheet';
import useCommunitiesList from '~/framework/modules/communities/hooks/use-communities-list';
import { JoinCodeResult } from '~/framework/modules/communities/model';
import { communitiesRouteNames } from '~/framework/modules/communities/navigation';
import { joinCommunityWithCode } from '~/framework/modules/communities/service/invitations';
import { isFirstCommunityVisit } from '~/framework/modules/communities/service/memberships';
import { communitiesSelectors } from '~/framework/modules/communities/store';
import { getItemSeparatorStyle, hasUnseenContent } from '~/framework/modules/communities/utils';
import { toURISource } from '~/framework/modules/media';

import styles from './styles';
import type { CommunitiesListScreen } from './types';

export const AVAILABLE_FILTERS = [CommunityType.CLASS, CommunityType.FREE];
const PAGE_SIZE = 48;
const DISPLAYED_STATUSES = new Set<InvitationStatus>([
  InvitationStatus.PENDING,
  InvitationStatus.ACCEPTED,
  InvitationStatus.REQUEST_ACCEPTED,
]);

export const CommunitiesListScreenOptions = screenOptions(() => ({
  title: I18n.get('communities-list-title'),
}));

const emptyData = [];

const CommunityListItem = React.memo(function CommunityListItemComponent({
  item,
  itemSeparatorStyle,
  onOpen,
}: Readonly<{
  item: InvitationResponseDtoWithThumbnails;
  itemSeparatorStyle?: ViewStyle;
  onOpen: (item: InvitationResponseDtoWithThumbnails) => void;
}>) {
  const { community } = item;
  const image = React.useMemo(() => {
    if (!community) return undefined;
    return community.mobileThumbnails?.length ? community.mobileThumbnails : toURISource(community.image!);
  }, [community]);
  const onPress = React.useCallback(() => onOpen(item), [item, onOpen]);

  if (!community) return null;
  return (
    <CommunityCardSmall
      title={community.title}
      hasNewContent={hasUnseenContent(item.unseen)}
      image={image}
      invitationStatus={item.status}
      itemSeparatorStyle={itemSeparatorStyle}
      membersCount={item.communityStats?.totalMembers}
      onPress={onPress}
    />
  );
});

export default sessionScreen<Readonly<CommunitiesListScreen.AllProps>>(function CommunitiesListScreen({
  navigation,
  route: {
    params: { filters = emptyData, pending = false },
  },
  session,
}) {
  const allCommunities = useSelector(communitiesSelectors.getAllCommunities);
  const pendingCommunities = useSelector(communitiesSelectors.getPendingCommunities);
  const { isLoading, loadData, totalPendingInvitations } = useCommunitiesList({ filters, pageSize: PAGE_SIZE, session });
  const paginatedListRef = React.useRef<FlashListRef<InvitationResponseDtoWithThumbnails | typeof LOADING_ITEM_DATA>>(null);
  const filtersListBottomSheetRef = React.useRef<BottomSheetModalMethods>(null);
  const joinCodeBottomSheetRef = React.useRef<BottomSheetModalMethods>(null);
  const isNavigatingRef = React.useRef(false);

  const activeFiltersCount = filters.length;

  // Undesired statuses (REQUEST, REJECTED…) are filtered at display time only.
  // Loading placeholders (unloaded pages) must be kept: the list relies on them to fetch the next pages.
  const displayedCommunities = React.useMemo(
    () =>
      pending
        ? pendingCommunities
        : allCommunities.filter(item => item === LOADING_ITEM_DATA || DISPLAYED_STATUSES.has(item.status)),
    [allCommunities, pending, pendingCommunities],
  );

  const applyFilters = React.useCallback(
    (newFilters: typeof filters) => {
      navigation.setParams({ filters: newFilters });
    },
    [navigation],
  );

  const togglePendingList = React.useCallback(
    (index: number | undefined) => {
      navigation.setParams({ pending: index === 0 });
    },
    [navigation],
  );

  const openFiltersBottomSheet = React.useCallback(() => {
    filtersListBottomSheetRef.current?.present();
  }, []);

  const openJoinCodeBottomSheet = React.useCallback(() => {
    joinCodeBottomSheetRef.current?.present();
  }, []);

  const onSubmitJoinCode = React.useCallback(
    async (code: string) => {
      try {
        const result = await joinCommunityWithCode(session, code);
        if (result === JoinCodeResult.JOINED) {
          joinCodeBottomSheetRef.current?.dismiss();
          toast.showSuccess(I18n.get('communities-joincode-success'));
        }
        return result;
      } catch (e) {
        console.error('Error while joining community with code', e);
        toast.showError();
        throw e;
      }
    },
    [session],
  );

  React.useEffect(() => {
    const joinCodeItem = (props: NativeStackHeaderItemProps) =>
      headerAction({ icon: 'join', onPress: openJoinCodeBottomSheet, testID: 'communities-list-join-code' }, props);
    navigation.setOptions({
      headerRight: props => joinCodeItem(props).element,
      unstable_headerRightItems: props => [joinCodeItem(props)],
    });
  }, [navigation, openJoinCodeBottomSheet]);

  const keyExtractor = React.useCallback<NonNullable<PaginatedFlashListProps<InvitationResponseDtoWithThumbnails>['keyExtractor']>>(
    item => item.id.toString(),
    [],
  );

  const openCommunity = React.useCallback(
    async (item: InvitationResponseDtoWithThumbnails) => {
      // Ensures the async call fires only once
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;
      try {
        const hasJoinedWithCode = item.status === InvitationStatus.REQUEST_ACCEPTED;
        const showJoinConfirm = hasJoinedWithCode
          ? await isFirstCommunityVisit(session, item.communityId).catch(e => {
              console.error('Error while checking community first visit', e);
              toast.showError();

              return false;
            })
          : item.status !== InvitationStatus.ACCEPTED;

        if (showJoinConfirm) {
          navigation.navigate(communitiesRouteNames.joinConfirm, { communityId: item.communityId, invitationId: item.id });
        } else {
          navigation.navigate(communitiesRouteNames.home, {
            communityId: item.communityId,
            hasJoinedWithCode: hasJoinedWithCode,
            invitationId: item.id,
          });
        }
      } catch (e) {
        console.error('Error while opening community', e);
        toast.showError();
      } finally {
        isNavigatingRef.current = false;
      }
    },
    [navigation, session],
  );

  const renderItem = React.useCallback(
    ({ index, item }: { item: InvitationResponseDtoWithThumbnails; index: number }) => (
      <CommunityListItem
        key={item.id}
        item={item}
        itemSeparatorStyle={getItemSeparatorStyle(index, displayedCommunities.length, styles.itemSeparator)}
        onOpen={openCommunity}
      />
    ),
    [displayedCommunities.length, openCommunity],
  );

  const renderPlaceholderItem = React.useCallback(
    ({ index }: { index: number }) => {
      const itemSeparator = getItemSeparatorStyle(index, displayedCommunities.length, styles.itemSeparator);

      return <CommunityCardSmallLoader itemSeparatorStyle={itemSeparator} />;
    },
    [displayedCommunities.length],
  );

  // Scroll back to top on filters change (loadData changes with filters)
  React.useEffect(() => {
    if (paginatedListRef.current) {
      paginatedListRef.current.scrollToOffset({ animated: false, offset: 0 });
    }
  }, [loadData]);

  return (
    <>
      {isLoading ? (
        <View style={filtersStyles.filterBar}>
          <SegmentedControlLoader />
          <CommunityListFilterButtonLoader />
        </View>
      ) : (
        <CommunityListFilters
          activeFiltersCount={activeFiltersCount}
          isShowingPending={pending}
          onFiltersButtonPress={openFiltersBottomSheet}
          onPendingPress={togglePendingList}
          pendingInvitationsCount={totalPendingInvitations}
        />
      )}
      <PaginatedFlashList
        ref={paginatedListRef}
        contentContainerStyle={styles.listPadding}
        data={displayedCommunities}
        keyExtractor={keyExtractor}
        ListEmptyComponent={
          <EmptyScreen
            svgImage="empty-communities-list"
            title={I18n.get(pending ? 'communities-list-empty-title-pending' : 'communities-list-empty-title')}
            text={I18n.get(pending ? 'communities-list-empty-text-pending' : 'communities-list-empty-text')}
            customStyle={styles.emptyScreen}
          />
        }
        onPageReached={loadData}
        pageSize={PAGE_SIZE}
        renderItem={renderItem}
        renderPlaceholderItem={renderPlaceholderItem}
        scrollsToTop
      />
      <ListFiltersBottomSheet onValidate={applyFilters} ref={filtersListBottomSheetRef} selectedFilters={filters} />
      <JoinCodeBottomSheetModal onSubmit={onSubmitJoinCode} ref={joinCodeBottomSheetRef} />
    </>
  );
});
