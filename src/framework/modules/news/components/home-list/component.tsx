import * as React from 'react';
import { RefreshControl } from 'react-native';

import { EmptyConnectionScreen } from '~/framework/components/empty-screens';
import FlatList from '~/framework/components/list/flat-list';
import ScrollView from '~/framework/components/scrollView';
import NoNewsScreen from '~/framework/modules/news/components/empty-screen';
import NewsCard from '~/framework/modules/news/components/news-card';
import NewsPlaceholderHome from '~/framework/modules/news/components/placeholder/home';
import ThreadsSelector from '~/framework/modules/news/components/threads-selector';
import { NewsItem, NewsThreadItemReduce } from '~/framework/modules/news/model';
import { isEmpty } from '~/framework/util/object';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';

import styles from './styles';
import { NewsHomeListProps } from './types';

/** The news of the home screen, with the thread selector, or the empty or error screen that replaces them. */
export default function NewsHomeList({
  canCreateNewsForOneThread,
  canCreateNewsForSelectedThread,
  canCreateThread,
  idThreadSelected,
  isFiltering,
  isRefreshing,
  loadingState,
  news,
  onEndReached,
  onFilter,
  onOpenNewsItem,
  onRefresh,
  onRetry,
  threads,
  threadsById,
}: NewsHomeListProps) {
  // A failed refresh, filter or next page keeps the list on screen
  if (loadingState === AsyncPagedLoadingState.INIT_FAILED)
    return (
      <ScrollView refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRetry} />}>
        <EmptyConnectionScreen />
      </ScrollView>
    );
  // empty screen with create threads button when no threads, news && can create threads
  if (isEmpty(threads) && isEmpty(news) && canCreateThread) return <NoNewsScreen createThreads />;
  // empty screen with create news button when only one thread && no news && can create news on this thread
  // (with one thread, `canCreateNewsForOneThread` is the right on that thread)
  if (threads.length === 1 && isEmpty(news) && canCreateNewsForOneThread) return <NoNewsScreen createNews />;
  // empty screen with no button when only one thread && no news or no threads && no news
  if ((threads.length === 1 && isEmpty(news)) || (isEmpty(threads) && isEmpty(news))) return <NoNewsScreen />;

  return (
    <FlatList
      style={[styles.flatlist, threads.length <= 1 ? styles.flatlistNoThreadSelector : null]}
      data={isFiltering ? [] : news}
      renderItem={({ item }: { item: NewsItem }) => {
        const newsThread: NewsThreadItemReduce = threadsById[item.threadId];
        return <NewsCard news={item} thread={newsThread} onPress={() => onOpenNewsItem(item, newsThread)} />;
      }}
      keyExtractor={item => item.id.toString()}
      ListHeaderComponent={threads.length > 1 ? <ThreadsSelector threads={threads} onSelect={onFilter} /> : undefined}
      ListEmptyComponent={
        isFiltering ? (
          <NewsPlaceholderHome withoutThreads />
        ) : (
          <NoNewsScreen createNews={idThreadSelected ? canCreateNewsForSelectedThread : canCreateNewsForOneThread} />
        )
      }
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
    />
  );
}
