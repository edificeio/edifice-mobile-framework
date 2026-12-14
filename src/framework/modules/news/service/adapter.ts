/**
 * Conversions between the API of « Actualités » (`types.ts`) and the model.
 */
import moment from 'moment';

import {
  NewsCommentItem,
  NewsItem,
  NewsItemDetails,
  NewsItemRights,
  NewsItemStatus,
  NewsOwner,
  NewsThreadItem,
  NewsThreadItemRights,
} from '~/framework/modules/news/model';

import type { API } from './types';

/** Number of news of a page. */
export const NEWS_PAGE_SIZE = 20;

const toNewsOwner = (owner: API.Owner): NewsOwner => ({
  deleted: owner.deleted,
  displayName: owner.displayName,
  id: owner.id,
});

const toCommonNewsItem = (n: API.Info | API.InfoDetails) => ({
  content: n.content,
  created: moment(n.created),
  expirationDate: n.expirationDate ? moment(n.expirationDate) : null,
  headline: n.headline,
  id: n.id,
  modified: moment(n.modified),
  numberOfComments: n.numberOfComments,
  owner: toNewsOwner(n.owner),
  publicationDate: n.publicationDate ? moment(n.publicationDate) : null,
  sharedRights: n.sharedRights as NewsItemRights[],
  status: n.status as NewsItemStatus,
  title: n.title,
});

export const toNewsItem = (n: API.Info): NewsItem => ({
  ...toCommonNewsItem(n),
  threadId: n.threadId,
});

export const toNewsItemDetails = (n: API.InfoDetails): NewsItemDetails => ({
  news: {
    ...toCommonNewsItem(n),
    threadId: n.thread.id,
  },
  thread: {
    // ToDo(news-migration): kept as it always was, a raw URI where an image source is expected (`toNewsThreadItem` gives
    // `{ uri }`): the icon of the thread is likely not shown in a news opened from a notification (fiche §5)
    icon: n.thread.icon as unknown as NewsItemDetails['thread']['icon'],
    ownerId: n.thread.owner.id,
    sharedRights: n.thread.sharedRights as NewsThreadItemRights[],
    title: n.thread.title,
  },
});

export const toNewsThreadItem = (n: API.Thread): NewsThreadItem => ({
  created: moment(n.created),
  icon: n.icon ? { uri: n.icon } : null,
  id: n.id,
  // ToDo(news-migration): `created`, not `modified`, as it always was; nothing reads it (fiche §5)
  modified: moment(n.created),
  owner: toNewsOwner(n.owner),
  sharedRights: n.sharedRights as NewsThreadItemRights[],
  title: n.title,
});

export const toNewsCommentItem = (n: API.Comment): NewsCommentItem => ({
  comment: n.comment,
  created: moment(n.created),
  id: n._id,
  infoId: n.info_id,
  modified: moment(n.modified),
  owner: n.owner,
  username: n.username,
});

/** Query of `GET /infos`: a page, or with `isRefresh` the pages from 0 to `page` in one request. */
export const toInfosQuery = (page: number, threadId?: number, isRefresh?: boolean) =>
  isRefresh
    ? `page=0&pageSize=${(page + 1) * NEWS_PAGE_SIZE}${threadId ? '&threadIds=' + threadId : ''}`
    : `page=${page}&pageSize=${NEWS_PAGE_SIZE}${threadId ? '&threadIds=' + threadId : ''}`;

export const toCommentBody = (infoId: number, comment: string): API.CommentBody => ({ comment, info_id: infoId });
