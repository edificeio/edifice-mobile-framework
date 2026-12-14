import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { type StaticScreenProps, useIsFocused } from '@react-navigation/native';

import { defineScreen, useNavigation } from '~/app/navigation-new';
import { getNewsItems, getNewsThreads } from '~/framework/modules/news/actions';
import NewsHomeList from '~/framework/modules/news/components/home-list';
import NewsPlaceholderHome from '~/framework/modules/news/components/placeholder/home';
import { NewsItem, NewsThreadItem, NewsThreadItemReduce } from '~/framework/modules/news/model';
import { canCreateThreads, canPublishInThread, getThreadsById } from '~/framework/modules/news/model/business';
import { isEmpty } from '~/framework/util/object';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

const NewsHomeScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation();

  const [threads, setThreads] = useState<NewsThreadItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [idThreadSelected, setIdThreadSelected] = useState<number | undefined>(undefined);
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);
  const [loadingState, setLoadingState] = useState<AsyncPagedLoadingState>(AsyncPagedLoadingState.PRISTINE);
  const [page, setPage] = useState<number>(0);
  const [isFiltering, setIsFiltering] = useState<boolean>(false);
  // Pulled to refresh: shows the indicator until the reload ends (whether its response is used or not)
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const threadsById = useMemo(() => getThreadsById(threads), [threads]);
  const canCreateThread = useMemo(() => canCreateThreads(session.rights.authorizedActions), [session]);
  const canCreateNewsForSelectedThread: boolean = React.useMemo(
    () => (idThreadSelected ? canPublishInThread(threadsById[idThreadSelected], session.user.id) : false),
    [idThreadSelected, threadsById, session],
  );
  const canCreateNewsForOneThread: boolean = React.useMemo(
    () => threads.some(thread => canPublishInThread(threadsById[thread.id], session.user.id)),
    [threads, threadsById, session],
  );

  const isFocused = useIsFocused();

  const onOpenNewsItem = useCallback(
    (item: NewsItem, thread: NewsThreadItemReduce) => {
      navigation.navigate('news/details', {
        news: item,
        thread,
      });
    },
    [navigation],
  );

  // Each load of the list (focus, refresh, thread picked) replaces the previous ones: a response that arrives after a newer load
  // started is ignored, so a slow one can't show the news of another thread
  const listRequestRef = useRef(0);

  const onFilter = useCallback(
    async (idThread: number | undefined) => {
      const request = ++listRequestRef.current;
      setIsFiltering(true);
      setPage(0);
      setIdThreadSelected(idThread);
      try {
        const data = await getNewsItems(session, 0, idThread);
        if (request === listRequestRef.current) setNews(data);
      } catch {
        if (request === listRequestRef.current) setLoadingState(AsyncPagedLoadingState.REFRESH_FAILED);
      } finally {
        if (request === listRequestRef.current) setIsFiltering(false);
      }
    },
    [session],
  );

  /** Loads the threads and the news: the pages from 0 to `lastPage` (the pages already seen), in one request. */
  const init = useCallback(
    async (lastPage: number) => {
      const request = ++listRequestRef.current;
      try {
        const [newThreads, newNews] = await Promise.all([
          getNewsThreads(session),
          lastPage ? getNewsItems(session, lastPage, idThreadSelected, true) : getNewsItems(session, 0, idThreadSelected),
        ]);
        setThreads(newThreads);
        // A thread picked meanwhile loads its own news
        if (request !== listRequestRef.current) return;
        setNews(newNews);
        setIsFiltering(false);
        setShowPlaceholder(false);
        setLoadingState(AsyncPagedLoadingState.DONE);
      } catch {
        if (request !== listRequestRef.current) return;
        setIsFiltering(false);
        setShowPlaceholder(false);
        setLoadingState(AsyncPagedLoadingState.INIT_FAILED);
      }
    },
    [idThreadSelected, session],
  );

  // Reloaded each time the screen is focused (back from a news: the pages already seen), and only then: not when a thread is picked
  // (`onFilter` loads it) or when the session object changes (refreshed tokens)
  const loadOnFocus = React.useEffectEvent(() => init(page));
  useEffect(() => {
    if (isFocused) loadOnFocus();
  }, [isFocused]);

  const refresh = useCallback(
    async (lastPage: number) => {
      setIsRefreshing(true);
      try {
        await init(lastPage);
      } finally {
        setIsRefreshing(false);
      }
    },
    [init],
  );
  const onRetry = useCallback(() => refresh(page), [page, refresh]);
  const onRefresh = useCallback(() => {
    setPage(0);
    refresh(0);
  }, [refresh]);

  // `onEndReached` can fire again before the next page answers: it would be loaded, and appended, twice
  const isLoadingNextPageRef = useRef(false);
  const fetchNextPage = useCallback(
    async (threadIdSelected: number | undefined) => {
      // While a thread is picked, the list is empty and `page` is being reset: its first page comes from `onFilter`
      if (isLoadingNextPageRef.current || isFiltering) return;
      isLoadingNextPageRef.current = true;
      const request = listRequestRef.current;
      try {
        const data = await getNewsItems(session, page + 1, threadIdSelected);
        // The list was reloaded meanwhile (another thread, refresh): this page belongs to the previous one
        if (request !== listRequestRef.current) return;
        if (!isEmpty(data)) setPage(page + 1);
        setNews(previous => previous.concat(data));
      } catch {
        if (request === listRequestRef.current) setLoadingState(AsyncPagedLoadingState.REFRESH_FAILED);
      } finally {
        isLoadingNextPageRef.current = false;
      }
    },
    [isFiltering, page, session],
  );

  const onEndReached = useCallback(() => fetchNextPage(idThreadSelected), [fetchNextPage, idThreadSelected]);

  return showPlaceholder ? (
    <NewsPlaceholderHome />
  ) : (
    <NewsHomeList
      canCreateNewsForOneThread={canCreateNewsForOneThread}
      canCreateNewsForSelectedThread={canCreateNewsForSelectedThread}
      canCreateThread={canCreateThread}
      idThreadSelected={idThreadSelected}
      isFiltering={isFiltering}
      isRefreshing={isRefreshing}
      loadingState={loadingState}
      news={news}
      onEndReached={onEndReached}
      onFilter={onFilter}
      onOpenNewsItem={onOpenNewsItem}
      onRefresh={onRefresh}
      onRetry={onRetry}
      threads={threads}
      threadsById={threadsById}
    />
  );
});
NewsHomeScreen.displayName = 'NewsHomeScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('news-home-appname') }),
  screen: NewsHomeScreen,
});
