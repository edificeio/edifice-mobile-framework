import * as React from 'react';

import { AnnouncementSearchType, AnnouncementType, TO_DO_ANNOUNCEMENT_TYPES } from '@edifice.io/community-client-rest-rn';
import { useFocusEffect } from '@react-navigation/native';

import { LOADING_ITEM_DATA, staleOrSplice } from '~/framework/components/list/paginated-list';
import { getAnnouncementsDetails, getCommunityToDoCount } from '~/framework/modules/communities/service/announcements';

import type { AnnouncementFilter, AnnouncementsPage, UseAnnouncements, UseAnnouncementsParams } from './types';

export const ANNOUNCEMENTS_PAGE_SIZE = 20;

export const ANNOUNCEMENT_FILTERS: readonly AnnouncementFilter[] = [
  { i18n: 'communities-announcements-filter-all', id: 'all', searchType: AnnouncementSearchType.ALL },
  {
    i18n: 'communities-announcements-filter-information',
    id: 'information',
    searchType: AnnouncementSearchType.INFORMATION,
    types: [AnnouncementType.INFORMATION],
  },
  {
    i18n: 'communities-announcements-filter-todo',
    id: 'todo',
    searchType: AnnouncementSearchType.TO_DO,
    types: TO_DO_ANNOUNCEMENT_TYPES,
  },
];

const ALL_FILTER_INDEX = ANNOUNCEMENT_FILTERS.findIndex(filter => filter.types === undefined);

// Stable identity, so a filter without a list of its own doesn't hand a brand new array to the list on every render.
const NO_ANNOUNCEMENTS: AnnouncementsPage = [];

/**
 * Paginated and filterable announcements of a community.
 * The announcements already loaded without filter are reused at the top of the filtered lists, while their own pages load.
 */
export function useAnnouncements({ communityId, onRefresh, role }: UseAnnouncementsParams): UseAnnouncements {
  const [announcementsByFilter, setAnnouncementsByFilter] = React.useState<Record<number, AnnouncementsPage>>({});
  const [isLoading, setIsLoading] = React.useState(true);
  const [filterIndex, setFilterIndex] = React.useState(ALL_FILTER_INDEX);
  const [toDoCount, setToDoCount] = React.useState<number | undefined>(undefined);

  const announcements = announcementsByFilter[ALL_FILTER_INDEX] ?? NO_ANNOUNCEMENTS;

  const recycled = React.useMemo(() => {
    const { types } = ANNOUNCEMENT_FILTERS[filterIndex];
    if (!types) return NO_ANNOUNCEMENTS;

    const firstHole = announcements.indexOf(LOADING_ITEM_DATA);
    const loadedHead = firstHole < 0 ? announcements : announcements.slice(0, firstHole);

    return loadedHead.filter(item => item !== LOADING_ITEM_DATA && types.includes(item.type));
  }, [announcements, filterIndex]);

  const filteredAnnouncements = React.useMemo<AnnouncementsPage>(() => {
    const own = announcementsByFilter[filterIndex];
    if (own) return own;
    if (filterIndex === ALL_FILTER_INDEX) return NO_ANNOUNCEMENTS;

    const isAllComplete = announcements.length > 0 && !announcements.includes(LOADING_ITEM_DATA);
    return isAllComplete ? recycled : [...recycled, LOADING_ITEM_DATA];
  }, [announcementsByFilter, filterIndex, announcements, recycled]);

  const onFilterChange = React.useCallback((index?: number) => setFilterIndex(index ?? 0), []);

  const refreshToDoCount = React.useCallback(() => {
    getCommunityToDoCount(communityId, role)
      .then(setToDoCount)
      .catch(e => console.error('Error while loading community to do count', e));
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
        onRefresh();
        refreshToDoCount();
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
        setIsLoading(false);
        loadingPagesRef.current.delete(loadingPageKey);
      }
    },
    [communityId, filterIndex, onRefresh, refreshToDoCount, role],
  );

  useFocusEffect(refreshToDoCount);

  return {
    filteredAnnouncements,
    filterIndex,
    hasAnnouncements: announcements.length > 0,
    isLoading,
    loadPage,
    onFilterChange,
    toDoCount,
  };
}
