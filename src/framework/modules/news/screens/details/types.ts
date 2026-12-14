import { NewsItem, NewsThreadItemReduce } from '~/framework/modules/news/model';

export type NewsDetailsScreenNavParams = {
  news?: NewsItem;
  thread?: NewsThreadItemReduce;
  // Opened from a notification: the news is loaded by its id
  infoId?: number;
};

export interface NewsDetailsHeaderProps {
  news: NewsItem;
  thread: NewsThreadItemReduce;
  commentsCount: number;
}
