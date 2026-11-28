import * as React from 'react';

import { useDispatch, useSelector, useStore } from 'react-redux';

import type { IGlobalState } from '~/app/store';
import { fetchIntegrated, IntegratedData, IntegratedResource, queryKey } from '~/framework/modules/edificepronote/service/queries';
import { isFresh, loadQuery, mountQuery } from '~/framework/modules/edificepronote/service/query-cache';
import type { IntegratedQuery } from '~/framework/modules/edificepronote/service/types';
import { selectQuery } from '~/framework/modules/edificepronote/store';

import { useIntegratedProfile } from './use-integrated-profile';

/**
 * Data of one integrated view resource, shared through the module store by every component that asks for it.
 * `latestData` keeps the previous answer while other parameters load (the period list comes with the data).
 */
export const useIntegratedQuery = <R extends IntegratedResource>(resource: R, params: IntegratedQuery = {}, enabled = true) => {
  const profile = useIntegratedProfile();
  const dispatch = useDispatch();
  const store = useStore<IGlobalState>();
  const { child, period, week } = params;
  const query = React.useMemo(() => ({ child, period, profile, week }), [child, period, profile, week]);
  const key = queryKey(resource, query);
  const entry = useSelector(selectQuery(key));

  const refetch = React.useCallback(
    () => loadQuery(dispatch, key, () => fetchIntegrated(resource, query)),
    [dispatch, key, query, resource],
  );

  React.useEffect(() => {
    if (!enabled) return;
    const unmount = mountQuery(key, () => fetchIntegrated(resource, query));
    const hasData = selectQuery(key)(store.getState())?.data !== undefined;
    if (!hasData || !isFresh(key)) refetch();
    return unmount;
  }, [enabled, key, query, refetch, resource, store]);

  // The store holds every resource as unknown: the key, built from the resource, tells the type.
  const data = entry?.data as IntegratedData[R] | undefined;
  const [latestData, setLatestData] = React.useState(data);
  if (data !== undefined && data !== latestData) setLatestData(data);

  return {
    data,
    error: entry?.error,
    isPending: enabled && data === undefined && !entry?.error,
    latestData: data ?? latestData,
    query,
    queryKey: key,
    refetch,
  };
};
