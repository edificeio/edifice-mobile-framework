/**
 * Scrapbook service
 */
import { sessionFetch } from '~/framework/util/transport';

export const getResourceUri = (id: string) => `/scrapbook/get/${id}`;

/**
 * The web page of a scrapbook, shown by `scrapbook/details`: built from its id, and the id read back from it (notifications give it).
 */
export const scrapbookUriParser = {
  parse: (uri?: string) => uri?.match(/\/scrapbook#\/view-scrapbook\/([^/?#]+)/)?.[1],
  stringify: (id: string) => `/scrapbook#/view-scrapbook/${id}`,
};

export const scrapbookService = {
  get: async (id: string) => {
    const api = getResourceUri(id);
    const entcoreScrapbook = await sessionFetch.json<any>(api);

    return entcoreScrapbook;
  },
};
