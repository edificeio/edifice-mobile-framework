import type { Dispatch } from 'redux';

import { getSession } from '~/framework/modules/auth/redux/reducer';
import { edificePronoteActions } from '~/framework/modules/edificepronote/store';

import { toIntegratedError } from './error';

type Fetcher = () => Promise<unknown>;

// PRONOTE throttles bursts of requests: a rubric opened again within this delay reuses its data.
const FRESH_MS = 60_000;

const inFlight = new Map<string, Promise<void>>();
const fetchedAt = new Map<string, number>();
const versions = new Map<string, number>();
const mounted = new Map<string, { fetcher: Fetcher; count: number }>();

const sessionId = () => getSession()?.user.id;

// The store is emptied when the session ends, these maps are not: their keys carry the account.
const scoped = (key: string) => `${sessionId()}|${key}`;

const versionOf = (scopedKey: string) => versions.get(scopedKey) ?? 0;

export const isFresh = (key: string, now = Date.now()) => {
  const time = fetchedAt.get(scoped(key));
  return time !== undefined && now - time < FRESH_MS;
};

// After a write, the answers still on their way describe the past: they are dropped.
export const invalidateQuery = (key: string) => {
  const scopedKey = scoped(key);
  versions.set(scopedKey, versionOf(scopedKey) + 1);
  inFlight.delete(scopedKey);
  fetchedAt.delete(scopedKey);
};

// Never rejects: the failure lands in the store, next to the data it could not replace.
export const loadQuery = (dispatch: Dispatch, key: string, fetcher: Fetcher): Promise<void> => {
  const owner = sessionId();
  const scopedKey = scoped(key);
  const running = inFlight.get(scopedKey);
  if (running) return running;

  const version = versionOf(scopedKey);
  const isObsolete = () => sessionId() !== owner || versionOf(scopedKey) !== version;
  dispatch(edificePronoteActions.queryLoading(key));
  // Started in a then: building the request may throw, when the session is gone for instance.
  const request = Promise.resolve()
    .then(fetcher)
    .then(data => {
      if (isObsolete()) return;
      fetchedAt.set(scopedKey, Date.now());
      dispatch(edificePronoteActions.queryLoaded(key, data));
    })
    .catch(async (error: unknown) => {
      const requestError = await toIntegratedError(error);
      if (!isObsolete()) dispatch(edificePronoteActions.queryFailed(key, requestError));
    })
    .finally(() => {
      if (inFlight.get(scopedKey) === request) inFlight.delete(scopedKey);
    });
  inFlight.set(scopedKey, request);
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
  versions.clear();
  mounted.clear();
};
