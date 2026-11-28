import {
  isFresh,
  loadQuery,
  mountQuery,
  refreshMountedQueries,
  resetQueryCache,
} from '~/framework/modules/edificepronote/service/query-cache';
import { edificePronoteActions, reducer } from '~/framework/modules/edificepronote/store';

// The real module config pulls the whole app in (theme, navigation, native modules).
jest.mock('~/framework/modules/edificepronote/module-config', () => ({
  __esModule: true,
  default: { namespaceActionType: (type: string) => `EDIFICEPRONOTE_${type}` },
}));

const KEY = 'timetable||0||';

beforeEach(() => {
  resetQueryCache();
});

describe('loadQuery', () => {
  it('shares one request between the callers of a same key', async () => {
    const dispatch = jest.fn();
    const fetcher = jest.fn().mockResolvedValue({ lessons: [] });

    await Promise.all([loadQuery(dispatch, KEY, fetcher), loadQuery(dispatch, KEY, fetcher)]);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith(edificePronoteActions.queryLoaded(KEY, { lessons: [] }));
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

    expect(dispatch).toHaveBeenCalledWith(edificePronoteActions.queryFailed(KEY, { key: null, status: null }));
    expect(isFresh(KEY)).toBe(false);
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
  const loaded = reducer({ queries: {} }, edificePronoteActions.queryLoaded(KEY, { weekNumber: 12 }));

  it('stores the data of a query under its key', () => {
    expect(loaded.queries[KEY]).toEqual({ data: { weekNumber: 12 } });
  });

  it('keeps the data shown when a refresh fails', () => {
    const failed = reducer(loaded, edificePronoteActions.queryFailed(KEY, { key: null, status: 503 }));

    expect(failed.queries[KEY]).toEqual({ data: { weekNumber: 12 }, error: { key: null, status: 503 } });
  });

  it('clears the error once the query loads again', () => {
    const failed = reducer(loaded, edificePronoteActions.queryFailed(KEY, { key: null, status: 503 }));
    const reloaded = reducer(failed, edificePronoteActions.queryLoaded(KEY, { weekNumber: 13 }));

    expect(reloaded.queries[KEY]).toEqual({ data: { weekNumber: 13 } });
  });
});
