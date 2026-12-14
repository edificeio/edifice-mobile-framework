/**
 * What the user does in « Actualités »: read the threads, the news and their comments, comment, delete.
 */
import { newsService } from '~/framework/modules/news/service';
import { markViewAudience } from '~/modules/audience/actions';
import type { AuthActiveAccount } from '~/modules/auth/model';

export const getNewsThreads = (session: AuthActiveAccount) => newsService.threads.get(session);

/** A page of news (`isRefresh`: the pages from 0 to `page`, in one request). */
export const getNewsItems = (session: AuthActiveAccount, page: number, threadId?: number, isRefresh?: boolean) =>
  newsService.infos.get(session, page, threadId, isRefresh);

export const getNewsItem = (session: AuthActiveAccount, infoId: number) => newsService.info.get(session, infoId);

export const deleteNewsItem = (session: AuthActiveAccount, infoId: number) => newsService.info.delete(session, infoId);

export const getNewsComments = (session: AuthActiveAccount, infoId: number) => newsService.comments.get(session, infoId);

export const publishNewsComment = (session: AuthActiveAccount, infoId: number, comment: string) =>
  newsService.comments.post(session, infoId, comment);

export const editNewsComment = (session: AuthActiveAccount, infoId: number, comment: string, commentId: number) =>
  newsService.comments.update(session, infoId, comment, commentId);

export const deleteNewsComment = (session: AuthActiveAccount, infoId: number, commentId: number) =>
  newsService.comments.delete(session, infoId, commentId);

/** Counts a view of the news. A failure is only logged (`audience`). */
export const markNewsViewed = (infoId: number) =>
  markViewAudience({ module: 'actualites', resourceId: String(infoId), resourceType: 'info' });
