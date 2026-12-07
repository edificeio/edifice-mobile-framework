import type { IWorkspaceUploadParams } from '~/framework/modules/workspace/model';
import type { LocalFile } from '~/framework/util/fileHandler/models';
import type { FileSource } from '~/framework/util/fileHandler/types';

export enum UploadStatus {
  IDLE,
  OK,
  KO,
  PENDING,
}

/** A file given back by `media/file-import`, once the user validated the import. */
export interface UploadedFile {
  status: UploadStatus;
  /** Set when the file was sent to the workspace. */
  workspaceID?: string;
  /** Set when the file was sent by the `uploadFile` handler instead of the workspace. */
  fileUrl?: string;
}

export type MediaFileImportParams = {
  /** Where the files are picked: the user picks them as soon as the screen opens. */
  source: FileSource;
  /** Where the files go in the workspace (unless `uploadFile` is given). */
  uploadParams: IWorkspaceUploadParams;
};

export type MediaFileImportHandlers = {
  /** Sends a file somewhere else than in the workspace. Must resolve to the url of the file sent. */
  uploadFile?: (file: LocalFile) => Promise<string>;
};
