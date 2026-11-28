import type { Dispatch } from 'redux';

import { edificePronoteActions } from '~/framework/modules/edificepronote/store';

import { toIntegratedError } from './error';

type Fetcher = () => Promise<unknown>;

// PRONOTE throttles bursts of requests: a rubric opened again within this delay reuses its data.
const FRESH_MS = 60_000;

const inFlight = new Map<string, Promise<void>>();
const fetchedAt = new Map<string, number>();
const mounted = new Map<string, { fetcher: Fetcher; count: number }>();

export const isFresh = (key: string, now = Date.now()) => {
  const time = fetchedAt.get(key);
  return time !== undefined && now - time < FRESH_MS;
};

// Never rejects: the failure lands in the store, next to the data it could not replace.
export const loadQuery = (dispatch: Dispatch, key: string, fetcher: Fetcher): Promise<void> => {
  const running = inFlight.get(key);
  if (running) return running;
  const request = fetcher()
    .then(data => {
      fetchedAt.set(key, Date.now());
      dispatch(edificePronoteActions.queryLoaded(key, data));
    })
    .catch(async (error: unknown) => {
      dispatch(edificePronoteActions.queryFailed(key, await toIntegratedError(error)));
    })
    .finally(() => inFlight.delete(key));
  inFlight.set(key, request);
  return request;
};

export const mountQuery = (key: string, fetcher: Fetcher) => {
  mounted.set(key, { count: (mounted.get(key)?.count ?? 0) + 1, fetcher });
  return () => {
    const entry = mounted.get(key);
    if (!entry) return;
    if (entry.count > 1) mounted.set(key, { ...entry, count: entry.count - 1 });
    else mounted.delete(key);
  };
};

export const refreshMountedQueries = async (dispatch: Dispatch) => {
  await Promise.all([...mounted].map(([key, { fetcher }]) => loadQuery(dispatch, key, fetcher)));
};

export const resetQueryCache = () => {
  inFlight.clear();
  fetchedAt.clear();
  mounted.clear();
};
