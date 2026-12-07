import type { IDirectory, IFile, IFolder } from '~/framework/modules/workspace/model';
import type { AsyncState } from '~/framework/util/redux/async';

/** The data of the state of the workspace. */
export interface IWorkspaceStateData {
  /** The files of the folders loaded, by id of folder. */
  directories: IDirectory<IFile[]>;
  /** The tree of the folders of « My documents », under its root. */
  folderTree: IFolder[];
}

/** The state of the workspace: each data with its loading state. Emptied when the session ends. */
export interface IWorkspaceState {
  directories: AsyncState<IWorkspaceStateData['directories']>;
  folderTree: AsyncState<IWorkspaceStateData['folderTree']>;
}

export const initialState: IWorkspaceStateData = {
  directories: {},
  folderTree: [],
};
