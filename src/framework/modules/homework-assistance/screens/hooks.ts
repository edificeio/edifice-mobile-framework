import * as React from 'react';

import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';

/**
 * Loading of a screen of the module: once, when the screen shows, unless its data are already in the store; again by `reload`
 * (pull-to-refresh of the error screen).
 * @param isLoaded whether the store already has the data of the screen (read once, at the first render).
 * @param load loads the data; it throws if they can't be loaded.
 */
export const useHomeworkAssistanceLoading = (isLoaded: boolean, load: () => Promise<unknown>) => {
  const [loadingState, setLoadingState] = React.useState(isLoaded ? AsyncPagedLoadingState.DONE : AsyncPagedLoadingState.PRISTINE);

  const run = React.useCallback(
    async (state: AsyncPagedLoadingState.INIT | AsyncPagedLoadingState.RETRY) => {
      setLoadingState(state);
      try {
        await load();
        setLoadingState(AsyncPagedLoadingState.DONE);
      } catch (e) {
        console.error('[HomeworkAssistance] Failed to load', e);
        setLoadingState(AsyncPagedLoadingState.INIT_FAILED);
      }
    },
    [load],
  );

  React.useEffect(() => {
    if (loadingState === AsyncPagedLoadingState.PRISTINE) run(AsyncPagedLoadingState.INIT);
  }, [loadingState, run]);

  const reload = React.useCallback(() => run(AsyncPagedLoadingState.RETRY), [run]);

  return { loadingState, reload };
};
