import type { IGlobalState } from '~/app/store';
import { createSessionReducer } from '~/framework/util/redux/reducerFactory';

import moduleConfig from './module-config';
import type { IntegratedRequestError } from './service/error';

export type QueryEntry = {
  data?: unknown;
  error?: IntegratedRequestError;
};

export interface EdificePronoteStore {
  queries: Record<string, QueryEntry>;
}

export const edificePronoteActionTypes = {
  QUERY_FAILED: moduleConfig.namespaceActionType('QUERY_FAILED'),
  QUERY_LOADED: moduleConfig.namespaceActionType('QUERY_LOADED'),
};

type QueryLoadedAction = { type: string; payload: { key: string; data: unknown } };
type QueryFailedAction = { type: string; payload: { key: string; error: IntegratedRequestError } };
type EdificePronoteAction = QueryLoadedAction | QueryFailedAction;

export const edificePronoteActions = {
  queryFailed: (key: string, error: IntegratedRequestError): QueryFailedAction => ({
    payload: { error, key },
    type: edificePronoteActionTypes.QUERY_FAILED,
  }),
  queryLoaded: (key: string, data: unknown): QueryLoadedAction => ({
    payload: { data, key },
    type: edificePronoteActionTypes.QUERY_LOADED,
  }),
};

export const reducer = createSessionReducer<EdificePronoteStore, EdificePronoteAction>(
  { queries: {} },
  {
    // A failed refresh keeps the data already shown.
    [edificePronoteActionTypes.QUERY_FAILED]: (state, action) => {
      const { error, key } = (action as QueryFailedAction).payload;
      return { ...state, queries: { ...state.queries, [key]: { ...state.queries[key], error } } };
    },
    [edificePronoteActionTypes.QUERY_LOADED]: (state, action) => {
      const { data, key } = (action as QueryLoadedAction).payload;
      return { ...state, queries: { ...state.queries, [key]: { data } } };
    },
  },
);

export const selectQuery = (key: string) => (state: IGlobalState) => moduleConfig.getState(state).queries[key];
