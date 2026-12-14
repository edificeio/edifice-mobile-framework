/**
 * What the user does in « Aide aux devoirs »: load what the service shows, send a request. The loads put their result in the store
 * (`store/`, shared by the home and the request screens). They receive the session: the screen has it (`withSession`).
 */
import type { AnyAction } from 'redux';
import type { ThunkAction, ThunkDispatch } from 'redux-thunk';

import type { RequestDraft } from '~/framework/modules/homework-assistance/model';
import { type ChildChoice, getRequestIdentity } from '~/framework/modules/homework-assistance/model/business';
import { homeworkAssistanceService } from '~/framework/modules/homework-assistance/service';
import { homeworkAssistanceActions, HomeworkAssistanceRootState } from '~/framework/modules/homework-assistance/store';
import type { AsyncActionCreators } from '~/framework/util/redux/async';
import type { AuthActiveAccount } from '~/modules/auth/model';

type HomeworkAssistanceThunk<Result> = ThunkAction<Promise<Result>, HomeworkAssistanceRootState, unknown, AnyAction>;

export type HomeworkAssistanceDispatch = ThunkDispatch<HomeworkAssistanceRootState, unknown, AnyAction>;

/** Loads a part of the store: `request`, then `receipt` or `error`. Throws what the service throws. */
const load =
  <Data>(actions: AsyncActionCreators<Data>, get: () => Promise<Data>): HomeworkAssistanceThunk<Data> =>
  async dispatch => {
    try {
      dispatch(actions.request());
      const data = await get();
      dispatch(actions.receipt(data));
      return data;
    } catch (e) {
      dispatch(actions.error(e as Error));
      throw e;
    }
  };

/** Loads the parameters of the service: its messages, its opening days and hours. */
export const fetchHomeworkAssistanceParameters = (session: AuthActiveAccount) =>
  load(homeworkAssistanceActions.parameters, () => homeworkAssistanceService.parameters.get(session));

/** Loads the resources advised on the home. */
export const fetchHomeworkAssistanceResources = (session: AuthActiveAccount) =>
  load(homeworkAssistanceActions.resources, () => homeworkAssistanceService.resources.get(session));

/** Loads the subjects a request can be about. */
export const fetchHomeworkAssistanceServices = (session: AuthActiveAccount) =>
  load(homeworkAssistanceActions.services, () => homeworkAssistanceService.services.get(session));

/**
 * Sends the request of a callback, for the child chosen by a parent, or for the user.
 * Throws if it can't be sent, or if the server doesn't accept it.
 */
export const sendHomeworkAssistanceRequest = async (session: AuthActiveAccount, draft: RequestDraft, child?: ChildChoice) => {
  const accepted = await homeworkAssistanceService.request.post(session, { ...draft, ...getRequestIdentity(session.user, child) });
  if (!accepted) throw new Error('Homework assistance request not accepted');
};
