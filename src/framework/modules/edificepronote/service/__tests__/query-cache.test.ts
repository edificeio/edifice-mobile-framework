import { getSession } from '~/framework/modules/auth/redux/reducer';
import {
  invalidateQuery,
  isFresh,
  loadQuery,
  mountQuery,
  refreshMountedQueries,
  resetQueryCache,
} from '~/framework/modules/edificepronote/service/query-cache';
import { edificePronoteActions, reducer } from '~/framework/modules/edificepronote/store';

// The real modules pull the whole app in (theme, navigation, native modules).
jest.mock('~/framework/modules/edificepronote/module-config', () => ({
  __esModule: true,
  default: { namespaceActionType: (type: string) => `EDIFICEPRONOTE_${type}` },
}));
jest.mock('~/framework/modules/auth/redux/reducer', () => ({ getSession: jest.fn() }));

const KEY = 'timetable||0||';
const LOADING = edificePronoteActions.queryLoading(KEY);

const logIn = (id: string) => jest.mocked(getSession).mockReturnValue({ user: { id } } as ReturnType<typeof getSession>);

const deferred = <T>() => {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>(done => {
    resolve = done;
  });
  return { promise, resolve };
};

beforeEach(() => {
  resetQueryCache();
  logIn('user-a');
});

describe('loadQuery', () => {
  it('shares one request between the callers of a same key', async () => {
    const dispatch = jest.fn();
    const fetcher = jest.fn().mockResolvedValue({ lessons: [] });

    await Promise.all([loadQuery(dispatch, KEY, fetcher), loadQuery(dispatch, KEY, fetcher)]);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(dispatch.mock.calls).toEqual([[LOADING], [edificePronoteActions.queryLoaded(KEY, { lessons: [] })]]);
  });

  it('marks loaded data as fresh for a minute', async () => {
    await loadQuery(jest.fn(), KEY, async () => ({}));

    expect(isFresh(KEY)).toBe(true);
    expect(isFresh(KEY, Date.now() + 61_000)).toBe(false);
    expect(isFresh('homework||0||')).toBe(false);
  });

  it('stores a failure instead of rejecting', async () => {
    const dispatch = jest.fn();

    await loadQuery(dispatch, KEY, async () => {
      throw new Error('Network request failed');
    });

    expect(dispatch).toHaveBeenLastCalledWith(edificePronoteActions.queryFailed(KEY, { key: null, status: null }));
    expect(isFresh(KEY)).toBe(false);
  });

  it('stores a failure when the request cannot even be built', async () => {
    const dispatch = jest.fn();

    await loadQuery(dispatch, KEY, () => {
      throw new Error('No session provided');
    });

    expect(dispatch).toHaveBeenLastCalledWith(edificePronoteActions.queryFailed(KEY, { key: null, status: null }));
  });

  it('drops an answer that arrives after a write', async () => {
    const dispatch = jest.fn();
    const beforeWrite = deferred<unknown>();
    const request = loadQuery(dispatch, KEY, () => beforeWrite.promise);

    invalidateQuery(KEY);
    beforeWrite.resolve({ items: ['not ticked yet'] });
    await request;

    expect(dispatch.mock.calls).toEqual([[LOADING]]);
    expect(isFresh(KEY)).toBe(false);
  });

  it('asks again after a write instead of joining the request it made obsolete', async () => {
    const beforeWrite = jest.fn(() => deferred<unknown>().promise);
    const afterWrite = jest.fn().mockResolvedValue({});
    loadQuery(jest.fn(), KEY, beforeWrite);

    invalidateQuery(KEY);
    await loadQuery(jest.fn(), KEY, afterWrite);

    expect(afterWrite).toHaveBeenCalledTimes(1);
    expect(isFresh(KEY)).toBe(true);
  });

  it('keeps the answer of an account away from the next one', async () => {
    const dispatch = jest.fn();
    const pending = deferred<unknown>();
    const firstAccount = loadQuery(dispatch, KEY, () => pending.promise);

    logIn('user-b');
    const ownFetcher = jest.fn().mockResolvedValue({ owner: 'b' });
    await loadQuery(dispatch, KEY, ownFetcher);
    pending.resolve({ owner: 'a' });
    await firstAccount;

    expect(ownFetcher).toHaveBeenCalledTimes(1);
    expect(dispatch).not.toHaveBeenCalledWith(edificePronoteActions.queryLoaded(KEY, { owner: 'a' }));
    expect(dispatch).toHaveBeenCalledWith(edificePronoteActions.queryLoaded(KEY, { owner: 'b' }));
  });
});

describe('refreshMountedQueries', () => {
  it('loads again the queries still on screen', async () => {
    const shown = jest.fn().mockResolvedValue({});
    const left = jest.fn().mockResolvedValue({});
    mountQuery(KEY, shown);
    mountQuery('news||0||', left)();

    await refreshMountedQueries(jest.fn());

    expect(shown).toHaveBeenCalledTimes(1);
    expect(left).not.toHaveBeenCalled();
  });

  it('keeps a query mounted until its last user leaves', async () => {
    const fetcher = jest.fn().mockResolvedValue({});
    const unmountFirst = mountQuery(KEY, fetcher);
    mountQuery(KEY, fetcher);
    unmountFirst();

    await refreshMountedQueries(jest.fn());

    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe('reducer', () => {
  const failure = { key: null, status: 503 };
  const loaded = reducer({ queries: {} }, edificePronoteActions.queryLoaded(KEY, { weekNumber: 12 }));
  const failed = reducer(loaded, edificePronoteActions.queryFailed(KEY, failure));

  it('stores the data of a query under its key', () => {
    expect(loaded.queries[KEY]).toEqual({ data: { weekNumber: 12 } });
  });

  it('keeps the data shown when a refresh fails', () => {
    expect(failed.queries[KEY]).toEqual({ data: { weekNumber: 12 }, error: failure });
  });

  it('clears the error once the query loads again', () => {
    const reloaded = reducer(failed, edificePronoteActions.queryLoaded(KEY, { weekNumber: 13 }));

    expect(reloaded.queries[KEY]).toEqual({ data: { weekNumber: 13 } });
  });

  it('hides the previous failure while a new attempt runs', () => {
    expect(reducer(failed, LOADING).queries[KEY]).toEqual({ data: { weekNumber: 12 } });
    expect(reducer(loaded, LOADING)).toBe(loaded);
  });
});
