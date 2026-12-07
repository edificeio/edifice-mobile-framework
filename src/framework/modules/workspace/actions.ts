/**
 * What the user does in the workspace: load a folder, upload, copy, move, delete, rename, download. They receive the session: the
 * screen has it (`withSession`). Only what fills the store (the files of a folder, the tree of the folders) is a thunk; the others
 * call the service, then tell the user (toast). They throw if the service fails, except the upload (see `uploadToFolder`).
 *
 * The other modules send their files with the functions of « Public API », at the end: they tell nothing to the user.
 */
import type { AnyAction } from 'redux';
import type { ThunkAction } from 'redux-thunk';

import type { IGlobalState } from '~/app/store';
import Toast from '~/framework/components/toast';
import { toURISource } from '~/framework/modules/media';
import { Filter, type IFile, type IFolder, type IWorkspaceUploadParams } from '~/framework/modules/workspace/model';
import { getRootFolders } from '~/framework/modules/workspace/model/business';
import workspaceService from '~/framework/modules/workspace/service';
import {
  getState,
  workspaceDirectoriesActionsCreators,
  workspaceListFoldersActionsCreators,
} from '~/framework/modules/workspace/store';
import type { IDistantFile, LocalFile } from '~/framework/util/fileHandler';
import fileTransferService, { type IUploadCallbaks } from '~/framework/util/fileHandler/service';
import { sessionURISource } from '~/framework/util/transport';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

type WorkspaceThunk<Result> = ThunkAction<Promise<Result>, IGlobalState, unknown, AnyAction>;

// Store

/** Loads the files of a folder (the folders of the root are not asked to the server) and puts them in the store. */
export const fetchWorkspaceFilesAction =
  (session: AuthActiveAccount, filter: Filter, parentId: string): WorkspaceThunk<IFile[]> =>
  async (dispatch, getGlobalState) => {
    try {
      dispatch(workspaceDirectoriesActionsCreators.request());
      const files = filter === Filter.ROOT ? getRootFolders(I18n.get) : await workspaceService.files.get(session, filter, parentId);
      // The folders are read once the files are there: another folder loaded meanwhile stays
      dispatch(workspaceDirectoriesActionsCreators.receipt({ ...getState(getGlobalState()).directories.data, [parentId]: files }));
      return files;
    } catch (e) {
      dispatch(workspaceDirectoriesActionsCreators.error(e as Error));
      throw e;
    }
  };

/** Loads the tree of the folders of « My documents », under its root, and puts it in the store. */
export const listWorkspaceFoldersAction =
  (session: AuthActiveAccount): WorkspaceThunk<IFolder[]> =>
  async dispatch => {
    try {
      dispatch(workspaceListFoldersActionsCreators.request());
      const folders: IFolder[] = [
        {
          children: await workspaceService.folders.list(session),
          id: 'owner',
          name: I18n.get('workspace-filelist-owner'),
          parentId: '0',
          sortNo: 'owner',
        },
      ];
      dispatch(workspaceListFoldersActionsCreators.receipt(folders));
      return folders;
    } catch (e) {
      dispatch(workspaceListFoldersActionsCreators.error(e as Error));
      throw e;
    }
  };

// Files

/**
 * Sends files of the device to a folder, one after the other: each one sent shows a toast. Doesn't throw: once all are tried, one
 * toast tells the failures (the full storage has its own).
 */
export const uploadToFolder = async (session: AuthActiveAccount, parentId: string, files: LocalFile[]) => {
  let failure: 'fullStorage' | 'other' | undefined;
  for (const file of files) {
    try {
      await workspaceService.file.uploadFile(session, file, { parent: parentId as IWorkspaceUploadParams['parent'] });
      Toast.showSuccess(I18n.get('workspace-filelist-filetransfer-file-added'));
    } catch (e: any) {
      // Full storage management
      // statusCode = 400 on iOS and code = 'ENOENT' on Android
      if (e?.response?.statusCode === 400 || e?.code === 'ENOENT') {
        failure = 'fullStorage';
      } else {
        console.error('[Workspace] Upload failed', e);
        failure = failure ?? 'other';
      }
    }
  }
  if (failure === 'fullStorage') Toast.showError(I18n.get('workspace-filetransfer-fullstorage'));
  else if (failure === 'other') Toast.showError();
};

/** Copies files to a folder. */
export const copyWorkspaceFiles = async (session: AuthActiveAccount, parentId: string, ids: string[], destinationId: string) => {
  await workspaceService.files.copy(session, parentId, ids, destinationId);
  Toast.showSuccess(I18n.get('workspace-filelist-filetransfer-successfully-copied'));
};

/** Moves files to a folder. */
export const moveWorkspaceFiles = async (session: AuthActiveAccount, parentId: string, ids: string[], destinationId: string) => {
  await workspaceService.files.move(session, parentId, ids, destinationId);
  Toast.showSuccess(I18n.get('workspace-filelist-filetransfer-successfully-moved'));
};

/** Restores files of the trash. */
export const restoreWorkspaceFiles = async (session: AuthActiveAccount, parentId: string, ids: string[]) => {
  await workspaceService.files.restore(session, parentId, ids);
  Toast.showSuccess(I18n.get('workspace-filelist-filetransfer-successfully-restored'));
};

/** Puts files in the trash. */
export const trashWorkspaceFiles = async (session: AuthActiveAccount, parentId: string, ids: string[]) => {
  await workspaceService.files.trash(session, ids, parentId);
  Toast.showSuccess(I18n.get('workspace-filelist-filetransfer-successfully-deleted'));
};

/** Deletes files of the trash for good. */
export const deleteWorkspaceFiles = async (session: AuthActiveAccount, parentId: string, ids: string[]) => {
  await workspaceService.files.delete(session, parentId, ids);
  Toast.showSuccess(I18n.get('workspace-filelist-filetransfer-successfully-deleted'));
};

/** Renames a document or a folder. */
export const renameWorkspaceFile = async (session: AuthActiveAccount, file: IFile, name: string) => {
  if (file.isFolder) {
    await workspaceService.folder.rename(session, file.id, name);
  } else {
    await workspaceService.file.rename(session, file.id, name);
  }
  Toast.showSuccess(I18n.get('workspace-filelist-filetransfer-successfully-edited'));
};

/** Creates a folder. */
export const createWorkspaceFolder = async (session: AuthActiveAccount, name: string, parentId: string) => {
  const folder = await workspaceService.folder.create(session, name, parentId);
  Toast.showSuccess(I18n.get('workspace-filelist-folder-foldercreated'));
  return folder;
};

/** The file to download: its url signed with the session. */
const toDistantFile = (file: IFile) =>
  ({
    filename: file.name,
    filesize: file.size,
    filetype: file.contentType,
    url: file.url ? sessionURISource(toURISource(file.url)).uri : undefined,
  }) as IDistantFile;

/** Downloads files to the downloads folder of the device. */
export const downloadWorkspaceFiles = async (session: AuthActiveAccount, files: IFile[]) => {
  for (const file of files) {
    const syncedFile = await fileTransferService.downloadFile(session, toDistantFile(file), {});
    await syncedFile.moveToDownloadFolder();
  }
  Toast.showSuccess(
    files.length > 1
      ? I18n.get('workspace-filetransfer-downloadsuccess-all')
      : I18n.get('workspace-filetransfer-downloadsuccess-name', { name: files[0].name }),
  );
};

// Public API

/**
 * Sends a file of the device to the workspace (the folder or the kind of upload of `params`).
 * @returns the file uploaded, with its id and its url. Throws if it fails.
 */
export const uploadWorkspaceFile = (
  session: AuthActiveAccount,
  file: LocalFile,
  params: IWorkspaceUploadParams,
  callbacks?: IUploadCallbaks,
) => workspaceService.file.uploadFile(session, file, params, callbacks);

/**
 * Sends files of the device to the workspace, all at once.
 * @returns the files uploaded, in the same order. Throws if one fails.
 */
export const uploadWorkspaceFiles = (
  session: AuthActiveAccount,
  files: LocalFile[],
  params: IWorkspaceUploadParams,
  callbacks?: IUploadCallbaks,
) => workspaceService.files.uploadFiles(session, files, params, callbacks);

/** Puts in the trash files that were just uploaded and that the user gave up (no toast). Throws if it fails. */
export const discardUploadedFiles = (session: AuthActiveAccount, ids: string[]) => workspaceService.files.trash(session, ids);
