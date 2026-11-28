import * as React from 'react';

import { useDispatch, useStore } from 'react-redux';

import { I18n } from '~/app/i18n';
import type { IGlobalState } from '~/app/store';
import toast from '~/framework/components/toast';
import { integratedClient } from '~/framework/modules/edificepronote/service/queries';
import type { IntegratedHomework, IntegratedHomeworkList, IntegratedQuery } from '~/framework/modules/edificepronote/service/types';
import { edificePronoteActions, selectQuery } from '~/framework/modules/edificepronote/store';
import { withHomeworkDone } from '~/framework/modules/edificepronote/utils/homework';

/**
 * Optimistic: the box ticks at once and comes back if PRONOTE refuses the change.
 * @param key store key of the homework list being shown
 */
export const useHomeworkDone = (key: string, { child, profile }: IntegratedQuery) => {
  const dispatch = useDispatch();
  const store = useStore<IGlobalState>();

  return React.useCallback(
    async (homework: Pick<IntegratedHomework, 'id' | 'ids'>, done: boolean) => {
      // Only this homework changes: other ticks may still be on their way.
      const setDone = (value: boolean) => {
        const list = selectQuery(key)(store.getState())?.data as IntegratedHomeworkList | undefined;
        if (list) dispatch(edificePronoteActions.queryLoaded(key, withHomeworkDone(list, homework.id, value)));
      };

      setDone(done);
      try {
        const client = integratedClient();
        // One copy after the other: PRONOTE throttles bursts of writes.
        for (const id of homework.ids) {
          await (done ? client.markHomeworkDone(id, { child, profile }) : client.markHomeworkToDo(id, { child, profile }));
        }
      } catch (error) {
        console.warn('[edificepronote] homework status not saved', error);
        setDone(!done);
        toast.showError(I18n.get('edificepronote-integrated-homework-status-error'));
      }
    },
    [child, dispatch, key, profile, store],
  );
};
