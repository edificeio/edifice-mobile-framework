import { NewsItem, NewsThreadItem, NewsThreadItemReduce } from '~/framework/modules/news/model';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';

export interface NewsHomeListProps {
  threads: NewsThreadItem[];
  threadsById: Record<number, NewsThreadItemReduce>;
  news: NewsItem[];
  idThreadSelected: number | undefined;
  isFiltering: boolean;
  /** Pulled to refresh (the list or the error screen), until the reload ends. */
  isRefreshing: boolean;
  loadingState: AsyncPagedLoadingState;
  canCreateThread: boolean;
  canCreateNewsForOneThread: boolean;
  canCreateNewsForSelectedThread: boolean;
  onOpenNewsItem: (item: NewsItem, thread: NewsThreadItemReduce) => void;
  onFilter: (idThread: number | undefined) => void;
  /** Pull to refresh on the list: the first page again. */
  onRefresh: () => void;
  /** Pull to refresh on the error screen: the pages already seen again. */
  onRetry: () => void;
  onEndReached: () => void;
}
