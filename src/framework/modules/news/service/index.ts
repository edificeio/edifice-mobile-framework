/**
 * API of « Actualités ». It takes and gives types of the model (see `adapter.ts`).
 * Every call is signed with the account given (`accountFetch`): the session of the screen.
 */
import { getModuleTransport } from '~/framework/util/transport';
import type { AuthActiveAccount } from '~/modules/auth/model';

import { toCommentBody, toInfosQuery, toNewsCommentItem, toNewsItem, toNewsItemDetails, toNewsThreadItem } from './adapter';
import type { API } from './types';

// Typed with the scopes of the module (`getModuleTransport`): `/actualites/...`
const { accountFetch } = getModuleTransport('news');

export const newsService = {
  comments: {
    delete: async (session: AuthActiveAccount, infoId: number, commentId: number) => {
      await accountFetch(session, `/actualites/api/v1/infos/${infoId}/comments/${commentId}`, { method: 'DELETE' });
    },
    get: async (session: AuthActiveAccount, infoId: number) => {
      const comments = await accountFetch.json<API.Comment[]>(session, `/actualites/api/v1/infos/${infoId}/comments`);
      return comments.map(toNewsCommentItem);
    },
    post: async (session: AuthActiveAccount, infoId: number, comment: string) => {
      await accountFetch.json(session, `/actualites/api/v1/infos/${infoId}/comments`, {
        body: JSON.stringify(toCommentBody(infoId, comment)),
        method: 'POST',
      });
    },
    update: async (session: AuthActiveAccount, infoId: number, comment: string, commentId: number) => {
      await accountFetch.json(session, `/actualites/api/v1/infos/${infoId}/comments/${commentId}`, {
        body: JSON.stringify(toCommentBody(infoId, comment)),
        method: 'PUT',
      });
    },
  },
  info: {
    delete: async (session: AuthActiveAccount, infoId: number) => {
      await accountFetch(session, `/actualites/api/v1/infos/${infoId}`, { method: 'DELETE' });
    },
    get: async (session: AuthActiveAccount, infoId: number) => {
      const info = await accountFetch.json<API.InfoDetails>(session, `/actualites/api/v1/infos/${infoId}`);
      return toNewsItemDetails(info);
    },
  },
  infos: {
    get: async (session: AuthActiveAccount, page: number, threadId?: number, isRefresh?: boolean) => {
      const infos = await accountFetch.json<API.Info[]>(
        session,
        `/actualites/api/v1/infos?${toInfosQuery(page, threadId, isRefresh)}`,
      );
      return infos.map(toNewsItem);
    },
  },
  threads: {
    get: async (session: AuthActiveAccount) => {
      const threads = await accountFetch.json<API.Thread[]>(session, '/actualites/api/v1/threads');
      return threads.map(toNewsThreadItem);
    },
  },
};

/** Id of the news in the URI of a resource (`/actualites…/info/<id>`), or `undefined`. */
export const newsUriCaptureFunction = (url: string) => {
  const newsInfoRegex = /^\/actualites.+\/info\/(\d+)/;
  return url.match(newsInfoRegex)?.[1];
};
