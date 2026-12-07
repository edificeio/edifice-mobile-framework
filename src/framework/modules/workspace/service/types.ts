/**
 * Formats of the API of the workspace. They don't leave `service/`: the service takes and gives types of the model (see `adapter.ts`).
 */
export namespace API {
  /** A document (a file), as `GET /workspace/documents` and `POST /workspace/document` give it. */
  export type Document = {
    _id: string;
    name: string;
    metadata: {
      'name': 'file';
      'filename': string;
      'content-type': string;
      'content-transfer-encoding': string;
      'charset': 'UTF-8';
      'size': number;
    };
    deleted: boolean;
    eParent: string | null;
    eType: 'file';
    file: string;
    shared: [];
    inheritedShares: [];
    created: string;
    /** `YYYY-MM-DD HH:mm.ss.SSS`, local time. */
    modified: string;
    owner: string;
    ownerName: string;
    thumbnails: { [id: string]: string };
    public?: boolean;
  };

  /** A folder, as `GET /workspace/documents`, `GET /workspace/folders/list` and `POST /workspace/folder` give it. */
  export type Folder = {
    _id: string;
    created: string;
    /** `YYYY-MM-DD HH:mm.ss.SSS`, local time. */
    modified: string;
    owner: string;
    ownerName: string;
    name: string;
    application: string;
    shared: [];
    ancestors: [];
    deleted: boolean;
    eParent: string | null;
    eType: string;
    externalId: string;
    inheritedShares: [];
    parents: [];
  };

  /** Response of `GET /workspace/documents`. */
  export type FileList = (Document | Folder)[];

  /** Body of `POST /workspace/documents/copy/:destination`, `PUT …/move/:destination`, `PUT …/trash`, `PUT …/restore` and `DELETE /workspace/documents`. */
  export interface DocumentsBody {
    ids: string[];
    parentId?: string;
  }

  /** Body of `PUT /workspace/rename/:id` and `PUT /workspace/folder/rename/:id`. */
  export interface RenameBody {
    name: string;
  }

  /** Query of `POST /workspace/document`. */
  export type UploadQuery =
    | { application: 'media-library'; public: true; quality: 1 }
    | { parent?: string; application?: string; protected?: string; parentId?: string };
}
