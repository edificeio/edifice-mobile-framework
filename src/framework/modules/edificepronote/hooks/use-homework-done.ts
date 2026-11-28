import * as React from 'react';

import { useDispatch, useStore } from 'react-redux';

import { I18n } from '~/app/i18n';
import type { IGlobalState } from '~/app/store';
import toast from '~/framework/components/toast';
import { fetchIntegrated, integratedClient } from '~/framework/modules/edificepronote/service/queries';
import { invalidateQuery, loadQuery } from '~/framework/modules/edificepronote/service/query-cache';
import type { IntegratedHomework, IntegratedHomeworkList, IntegratedQuery } from '~/framework/modules/edificepronote/service/types';
import { edificePronoteActions, selectQuery } from '~/framework/modules/edificepronote/store';
import { withHomeworkDone } from '~/framework/modules/edificepronote/utils/homework';

const pendingWrites = new Map<string, number>();

const countWrite = (key: string, change: 1 | -1) => {
  const count = (pendingWrites.get(key) ?? 0) + change;
  if (count > 0) pendingWrites.set(key, count);
  else pendingWrites.delete(key);
  return count;
};

/**
 * Optimistic: the box ticks at once and comes back if PRONOTE refuses the change.
 * @param key store key of the homework list being shown
 * @param query parameters that list was asked with
 */
export const useHomeworkDone = (key: string, query: IntegratedQuery) => {
  const dispatch = useDispatch();
  const store = useStore<IGlobalState>();

  return React.useCallback(
    async (homework: Pick<IntegratedHomework, 'id' | 'ids'>, done: boolean) => {
      // Only this homework changes: other ticks may still be on their way.
      const setDone = (value: boolean) => {
        const list = selectQuery(key)(store.getState())?.data as IntegratedHomeworkList | undefined;
        if (list) dispatch(edificePronoteActions.queryLoaded(key, withHomeworkDone(list, homework.id, value)));
      };
      const target = { child: query.child, profile: query.profile };

      invalidateQuery(key);
      countWrite(key, 1);
      setDone(done);
      try {
        const client = integratedClient();
        // One copy after the other: PRONOTE throttles bursts of writes.
        for (const id of homework.ids) {
          await (done ? client.markHomeworkDone(id, target) : client.markHomeworkToDo(id, target));
        }
      } catch (error) {
        console.warn('[edificepronote] homework status not saved', error);
        setDone(!done);
        toast.showError(I18n.get('edificepronote-integrated-homework-status-error'));
      } finally {
        // PRONOTE has the last word, once every tick has been sent.
        if (countWrite(key, -1) === 0) loadQuery(dispatch, key, () => fetchIntegrated('homework', query));
      }
    },
    [dispatch, key, query, store],
  );
};
