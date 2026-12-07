/**
 * API of the workspace. It takes and gives types of the model (see `adapter.ts`).
 * Every call is signed with the account given (`accountFetch`): the session of the caller.
 */
import type { Filter, IWorkspaceUploadParams } from '~/framework/modules/workspace/model';
import { LocalFile, SyncedFileWithId } from '~/framework/util/fileHandler';
import fileTransferService, { IUploadCallbaks } from '~/framework/util/fileHandler/service';
import { getModuleTransport } from '~/framework/util/transport';
import type { AuthActiveAccount } from '~/modules/auth/model';

import {
  toCreateFolderBody,
  toDestinationId,
  toDocumentsBody,
  toFile,
  toFiles,
  toFilesQuery,
  toFolderTree,
  toRenameBody,
  toUploadedFile,
  toUploadUrl,
} from './adapter';
import type { API } from './types';

// Typed with the scopes of the module (`getModuleTransport`): `/workspace/...`
const { accountFetch } = getModuleTransport('workspace');

const workspaceService = {
  file: {
    rename: async (session: AuthActiveAccount, id: string, name: string) =>
      accountFetch.json(session, `/workspace/rename/${id}`, { body: JSON.stringify(toRenameBody(name)), method: 'PUT' }),
    startUploadFile: (session: AuthActiveAccount, file: LocalFile, params: IWorkspaceUploadParams, callbacks?: IUploadCallbaks) =>
      fileTransferService.startUploadFile<SyncedFileWithId>(
        session,
        file,
        { ...params, url: toUploadUrl(params) },
        (data: string) => toUploadedFile(data, file),
        callbacks,
      ),
    uploadFile: (session: AuthActiveAccount, file: LocalFile, params: IWorkspaceUploadParams, callbacks?: IUploadCallbaks) =>
      workspaceService.file.startUploadFile(session, file, params, callbacks).promise,
  },
  files: {
    copy: async (session: AuthActiveAccount, parentId: string, ids: string[], destinationId: string) =>
      accountFetch.json(session, `/workspace/documents/copy/${toDestinationId(destinationId)}`, {
        body: JSON.stringify(toDocumentsBody(ids, parentId)),
        method: 'POST',
      }),
    delete: async (session: AuthActiveAccount, parentId: string, ids: string[]) =>
      accountFetch.json(session, '/workspace/documents', {
        body: JSON.stringify(toDocumentsBody(ids, parentId)),
        method: 'DELETE',
      }),
    get: async (session: AuthActiveAccount, filter: Filter, parentId: string) =>
      toFiles(await accountFetch.json<API.FileList>(session, `/workspace/documents${toFilesQuery(filter, parentId)}`)),
    move: async (session: AuthActiveAccount, parentId: string, ids: string[], destinationId: string) =>
      accountFetch.json(session, `/workspace/documents/move/${toDestinationId(destinationId)}`, {
        body: JSON.stringify(toDocumentsBody(ids, parentId)),
        method: 'PUT',
      }),
    restore: async (session: AuthActiveAccount, parentId: string, ids: string[]) =>
      accountFetch.json(session, '/workspace/documents/restore', {
        body: JSON.stringify(toDocumentsBody(ids, parentId)),
        method: 'PUT',
      }),
    startUploadFiles: (
      session: AuthActiveAccount,
      files: LocalFile[],
      params: IWorkspaceUploadParams,
      callbacks?: IUploadCallbaks,
    ) => files.map(f => workspaceService.file.startUploadFile(session, f, params, callbacks)),
    trash: async (session: AuthActiveAccount, ids: string[], parentId?: string) =>
      accountFetch.json(session, '/workspace/documents/trash', {
        body: JSON.stringify(toDocumentsBody(ids, parentId)),
        method: 'PUT',
      }),
    uploadFiles: (session: AuthActiveAccount, files: LocalFile[], params: IWorkspaceUploadParams, callbacks?: IUploadCallbaks) =>
      Promise.all(workspaceService.files.startUploadFiles(session, files, params, callbacks).map(j => j.promise)),
  },
  folder: {
    create: async (session: AuthActiveAccount, name: string, parentId: string) =>
      toFile(
        await accountFetch.json<API.Folder>(session, '/workspace/folder', {
          body: toCreateFolderBody(name, parentId),
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
          method: 'POST',
        }),
      ),
    rename: async (session: AuthActiveAccount, id: string, name: string) =>
      accountFetch.json(session, `/workspace/folder/rename/${id}`, { body: JSON.stringify(toRenameBody(name)), method: 'PUT' }),
  },
  folders: {
    list: async (session: AuthActiveAccount) =>
      toFolderTree(await accountFetch.json<API.Folder[]>(session, '/workspace/folders/list?filter=owner&hierarchical=true')),
  },
};

export default workspaceService;
