/**
 * Rules of « Actualités »: what the user can do with the threads and the news, given their shared rights and their owners.
 */
import { isEmpty } from '~/framework/util/object';

import { NewsItem, NewsItemRights, NewsThreadItem, NewsThreadItemReduce, NewsThreadItemRights } from '.';

/** Workflow right that creates a thread. */
export const CREATE_THREAD_RIGHT = 'net.atos.entng.actualites.controllers.ThreadController|createThread';

/** Whether the user can create a thread: he has its workflow right (`authorizedActions` of the session). */
export const canCreateThreads = (authorizedActions: readonly { name: string }[]): boolean =>
  authorizedActions.some(action => action.name === CREATE_THREAD_RIGHT);

/** Whether the user can publish news in the thread: a right on it is shared with him, or it is his. */
export const canPublishInThread = (thread: Pick<NewsThreadItemReduce, 'ownerId' | 'sharedRights'>, userId: string): boolean =>
  !isEmpty(thread.sharedRights) || thread.ownerId === userId;

/** The threads by id, with what the cards and the details of a news show of their thread. */
export const getThreadsById = (threads: NewsThreadItem[]): Record<number, NewsThreadItemReduce> =>
  Object.fromEntries(
    threads.map(thread => [
      thread.id,
      { icon: thread.icon, ownerId: thread.owner.id, sharedRights: thread.sharedRights, title: thread.title },
    ]),
  );

/** Whether the user manages the thread: the manager right is shared with him, or it is his. */
export const isThreadManager = (thread: NewsThreadItemReduce | undefined, userId: string): boolean =>
  !!thread && (thread.sharedRights.includes(NewsThreadItemRights.MANAGER) || thread.ownerId === userId);

/** Whether the user can delete the news: it is his, or he manages its thread. */
export const canDeleteNews = (news: NewsItem | undefined, thread: NewsThreadItemReduce | undefined, userId: string): boolean =>
  news?.owner.id === userId || isThreadManager(thread, userId);

/** Whether the user can comment the news: the comment right is shared with him, or it is his. */
export const canCommentNews = (news: NewsItem | undefined, userId: string): boolean =>
  !!news && (news.sharedRights.includes(NewsItemRights.COMMENT) || news.owner.id === userId);
