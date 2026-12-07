/**
 * Model of the workspace: its files and folders, the folders of its root, what an upload needs. Its rules are in `business.ts`.
 */
import type { IUploadCommonParams } from '~/framework/util/fileHandler/service';

/** The folders of the root of the workspace. Their id is their filter, and the filter of the folders they hold. */
export enum Filter {
  OWNER = 'owner',
  PROTECTED = 'protected',
  ROOT = 'root',
  SHARED = 'shared',
  TRASH = 'trash',
}

/** Values by id (of a folder). */
export type IDirectory<T> = {
  [key: string]: T;
};

/** A document or a folder. */
export type IFile = {
  id: string;
  date: number;
  isFolder: boolean;
  name: string;
  owner: string;
  ownerName: string;
  parentId: string;
  contentType?: string;
  size?: number;
  url?: string;
  key: string;
};

/** A folder of « My documents », in the tree of the folders (copy and move destinations). */
export type IFolder = {
  id: string;
  name: string;
  parentId: string;
  sortNo: string;
  children: IFolder[];
};

/** Where an upload puts the file: a folder of the root, or the id of a folder. */
export type WorkspaceParentItem = 'owner' | 'protected' | 'root' | 'shared' | 'trash' | string;

/** What an upload to the workspace needs. */
export interface IWorkspaceUploadParams extends IUploadCommonParams {
  parent?: WorkspaceParentItem;
  /** The file is public: in the media library, readable without a session. */
  public?: boolean;
}
