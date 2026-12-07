import type { Filter } from '~/framework/modules/workspace/model';

/** No params: the root of the workspace (`WORKSPACE_ROOT_PARAMS`, opened from « My apps »). */
export type IWorkspaceFileListScreenNavigationParams = {
  filter: Filter;
  parentId: string;
  title?: string;
};
