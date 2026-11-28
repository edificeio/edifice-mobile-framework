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
  QUERY_LOADING: moduleConfig.namespaceActionType('QUERY_LOADING'),
};

type QueryLoadedAction = { type: string; payload: { key: string; data: unknown } };
type QueryFailedAction = { type: string; payload: { key: string; error: IntegratedRequestError } };
type QueryLoadingAction = { type: string; payload: { key: string } };
type EdificePronoteAction = QueryLoadedAction | QueryFailedAction | QueryLoadingAction;

export const edificePronoteActions = {
  queryFailed: (key: string, error: IntegratedRequestError): QueryFailedAction => ({
    payload: { error, key },
    type: edificePronoteActionTypes.QUERY_FAILED,
  }),
  queryLoaded: (key: string, data: unknown): QueryLoadedAction => ({
    payload: { data, key },
    type: edificePronoteActionTypes.QUERY_LOADED,
  }),
  queryLoading: (key: string): QueryLoadingAction => ({
    payload: { key },
    type: edificePronoteActionTypes.QUERY_LOADING,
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
    // A new attempt hides the previous failure: the loader shows again until the answer comes.
    [edificePronoteActionTypes.QUERY_LOADING]: (state, action) => {
      const { key } = (action as QueryLoadingAction).payload;
      const entry = state.queries[key];
      if (!entry?.error) return state;
      return { ...state, queries: { ...state.queries, [key]: { data: entry.data } } };
    },
  },
);

export const selectQuery = (key: string) => (state: IGlobalState) => moduleConfig.getState(state).queries[key];
