/**
 * Formats of the API of « Actualités » (`/actualites/api/v1`). They don't leave `service/`: the service takes and gives types of the
 * model (see `adapter.ts`).
 */
export namespace API {
  export interface Owner {
    id: string;
    displayName: string;
    deleted: boolean;
  }

  /** A news of `GET /infos`. */
  export interface Info {
    id: number;
    threadId: number;
    content: string;
    status: string;
    owner: Owner;
    created: string;
    modified: string;
    publicationDate: string | null;
    expirationDate: string | null;
    numberOfComments: number;
    title: string;
    headline: boolean;
    sharedRights: string[];
    viewed: boolean;
  }

  /** Response of `GET /infos/:id`: the news, with its thread. */
  export interface InfoDetails extends Omit<Info, 'threadId'> {
    contentVersion: number;
    thread: {
      id: number;
      title: string;
      icon: string;
      owner: Owner;
      sharedRights: string[];
    };
  }

  /** A thread of `GET /threads`. */
  export interface Thread {
    title: string;
    id: number;
    icon: string | null;
    created: string;
    modified: string;
    owner: Owner;
    structureId: string;
    structure: { id: string; name: string };
    sharedRights: string[];
    visible: boolean;
  }

  /** A comment of `GET /infos/:id/comments`. */
  export interface Comment {
    _id: number;
    comment: string;
    owner: string;
    created: string;
    modified: string;
    username: string;
    deleted: boolean;
    info_id: number;
  }

  /** Body of `POST /infos/:id/comments` and `PUT /infos/:id/comments/:commentId`. */
  export interface CommentBody {
    comment: string;
    info_id: number;
  }
}
