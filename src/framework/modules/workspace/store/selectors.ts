import type { IGlobalState } from '~/app/store';

/** The state of the workspace (its key in the global state is the name of the module). */
export const getState = (state: IGlobalState) => state.workspace;
