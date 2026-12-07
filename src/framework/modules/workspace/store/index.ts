/**
 * Redux store of the workspace (see `IWorkspaceState`). Emptied when the session ends.
 */
import { combineReducers } from 'redux';

import { createSessionAsyncReducer } from '~/framework/util/redux/async';

import { actionTypes } from './action-creators';
import { initialState } from './state';

const reducer = combineReducers({
  directories: createSessionAsyncReducer(initialState.directories, actionTypes.directories),
  folderTree: createSessionAsyncReducer(initialState.folderTree, actionTypes.listFolders),
});
export default reducer;

export * from './action-creators';
export * from './selectors';
export * from './state';
