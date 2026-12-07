/**
 * Translation between the formats of the API (`API`, see `types.ts`) and the model of the workspace.
 */
import moment from 'moment';
import queryString from 'query-string';

import { Filter, type IFile, type IFolder, type IWorkspaceUploadParams } from '~/framework/modules/workspace/model';
import { compareFiles, isRootFolder } from '~/framework/modules/workspace/model/business';
import type { LocalFile } from '~/framework/util/fileHandler';

import type { API } from './types';

/** The date of `modified` (`YYYY-MM-DD HH:mm.ss.SSS`, local time), in milliseconds. */
const toDate = (modified: string) => moment(modified, 'YYYY-MM-DD HH:mm.ss.SSS').toDate().getTime();

/** A document or a folder of a list. */
export const toFile = (file: API.Document | API.Folder): IFile => {
  const ret =
    'metadata' in file && file.metadata
      ? {
          contentType: file.metadata['content-type'],
          date: toDate(file.modified),
          id: file._id,
          isFolder: false,
          key: file._id,
          name: file.name,
          owner: file.owner as Filter,
          ownerName: file.ownerName,
          size: file.metadata.size,
          url: `/workspace/document/${file._id}`,
        }
      : {
          date: toDate(file.modified),
          id: file._id,
          isFolder: true,
          key: file._id,
          name: file.name,
          owner: file.owner as Filter,
          ownerName: file.ownerName,
        };
  // `parentId` is not set for the files of a list (it was not before either)
  return ret as IFile;
};

/** The files of a list, folders first, then by name. */
export const toFiles = (files: API.FileList): IFile[] => files.map(toFile).sort(compareFiles);

// Folder tree

type FolderTreeResult = {
  treeItems: IFolder[];
  notFormated: API.Folder[];
};

const toFolder = (item: API.Folder): IFolder => ({
  children: [],
  id: item._id,
  name: item.name,
  parentId: item.eParent ? item.eParent : 'owner',
  sortNo: item.name,
});

const findParent = (treeItems: IFolder[], parentId: string): IFolder | null =>
  treeItems.reduce(
    (acc, item) => (acc ? acc : item.id === parentId ? item : item.children ? findParent(item.children, parentId) : acc),
    null as IFolder | null,
  );

const insertFolder = (result: FolderTreeResult, item: API.Folder): FolderTreeResult => {
  const { notFormated, treeItems } = result;

  if (!item.eParent) {
    treeItems.push(toFolder(item));
    return { notFormated, treeItems };
  }
  const parent = findParent(treeItems, item.eParent);

  if (parent) {
    if (!parent.children) parent.children = [];
    parent.children.push(toFolder(item));
    return { notFormated, treeItems };
  }
  return { notFormated: [...notFormated, item], treeItems };
};

/** The folders of the user (`GET /workspace/folders/list`, flat), as a tree. A folder whose parent is not in the list is left out. */
export const toFolderTree = (data: API.Folder[]): IFolder[] => {
  let result: FolderTreeResult = { notFormated: data, treeItems: [] };
  let notFormatedLength = 0;

  do {
    notFormatedLength = result.notFormated.length;
    result = result.notFormated.reduce((acc, item) => insertFolder(acc, item), {
      notFormated: [] as API.Folder[],
      treeItems: result.treeItems,
    });
  } while (result.notFormated.length !== notFormatedLength);
  return result.treeItems;
};

// Requests

/** The query of `GET /workspace/documents` for a folder. */
export const toFilesQuery = (filter: Filter, parentId: string) => {
  let params = `?filter=${filter}`;
  if (!isRootFolder(parentId)) {
    params += `&parentId=${parentId}`;
  }
  if (filter === Filter.SHARED && parentId === 'shared') {
    params += '&directShared=true';
  }
  params += '&includeall=true';
  return params;
};

/** The destination of a copy or a move: the root of « My documents » is `root` for the API. */
export const toDestinationId = (destinationId: string) => (destinationId === 'owner' ? 'root' : destinationId);

export const toDocumentsBody = (ids: string[], parentId?: string): API.DocumentsBody => ({ ids, parentId });

export const toRenameBody = (name: string): API.RenameBody => ({ name });

/** The body of `POST /workspace/folder` (form-urlencoded): a folder of the root of « My documents » has no parent. */
export const toCreateFolderBody = (name: string, parentId: string) =>
  queryString.stringify({
    externalId: '',
    name,
    ...(parentId !== 'owner' ? { parentFolderId: parentId } : {}),
  });

/** The query that the root folders imply for an upload. */
const implicitUploadQuery = {
  owner: {}, // Exists BackEnd side but not used yet!
  protected: { application: 'media-library', protected: 'true' },
  root: {}, // Exists BackEnd side but not used yet!
  shared: {}, // Exists BackEnd side but not used yet!
  trash: {}, // Exists BackEnd side but not used yet!
};

const getImplicitUploadQuery = (params: IWorkspaceUploadParams) =>
  !params?.parent ? {} : implicitUploadQuery[params.parent] || { parentId: params.parent };

/** The url of `POST /workspace/document`, with its query. */
export const toUploadUrl = (params: IWorkspaceUploadParams) => {
  const query: API.UploadQuery = params.public
    ? { application: 'media-library', public: true, quality: 1 }
    : { parent: params.parent, ...getImplicitUploadQuery(params) };
  return queryString.stringifyUrl({ query, url: '/workspace/document' });
};

/** The file uploaded, from the response of `POST /workspace/document` (a JSON string) and the file sent. */
export const toUploadedFile = (data: string, file: LocalFile) => {
  const document = JSON.parse(data) as API.Document;
  const id = document._id;
  return {
    ...file,
    filename: document.name || file.filename,
    filesize: document.metadata?.size,
    id,
    url: document.public ? `/workspace/pub/document/${id}` : `/workspace/document/${id}`,
  };
};
