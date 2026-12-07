import { createAsyncActionCreators, createAsyncActionTypes } from '~/framework/util/redux/async';

// Prefix of the action types: the name of the module
const namespaceActionType = (type: string) => `WORKSPACE_${type}`;

export const actionTypes = {
  directories: createAsyncActionTypes(namespaceActionType('DIRECTORIES')),
  listFolders: createAsyncActionTypes(namespaceActionType('LIST_FOLDERS')),
};

export const workspaceDirectoriesActionsCreators = createAsyncActionCreators(actionTypes.directories);
export const workspaceListFoldersActionsCreators = createAsyncActionCreators(actionTypes.listFolders);
