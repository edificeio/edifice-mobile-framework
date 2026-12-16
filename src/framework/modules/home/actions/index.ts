/**
 * Timeline v2 actions
 */
import { ThunkDispatch } from 'redux-thunk';

import type { AppDispatch } from '~/app/store';
import moduleConfig from '~/framework/modules/home/module-config';
import { TimelineState } from '~/framework/modules/home/reducer';
import { actions as flashMessagesActions } from '~/framework/modules/home/reducer/flash-messages';
import * as notifDefinitionsStateHandler from '~/framework/modules/home/reducer/notif-definitions';
import * as notifSettingsStateHandler from '~/framework/modules/home/reducer/notif-settings';
import { actions as notificationsActions } from '~/framework/modules/home/reducer/notifications';
import { flashMessagesService, notificationsService } from '~/framework/modules/home/service';

import { loadNotificationsDefinitionsAction } from './notif-definitions';
import { loadNotificationFiltersSettingsAction } from './notif-settings';

const $prepareNotificationsAction = () => async (dispatch: ThunkDispatch<any, any, any>, getState: () => any) => {
  let state = moduleConfig.getState(getState()) as TimelineState;
  // 1 - Load notification definitions if necessary
  if (!notifDefinitionsStateHandler.getAreNotificationDefinitionsLoaded(state.notifDefinitions)) {
    await dispatch(loadNotificationsDefinitionsAction());
    state = moduleConfig.getState(getState());
  }

  // 2 - Load notification settings if necessary
  if (!notifSettingsStateHandler.getAreNotificationFilterSettingsLoaded(state.notifSettings)) {
    await dispatch(loadNotificationFiltersSettingsAction());
    state = moduleConfig.getState(getState());
  }
  return state;
};

/**
 * Clear the timeline and fetch the first page. If the fetch fails, data is not cleared.
 * @param receivedOnly leaves out the user's own notifications. Without it, the choice the list was loaded with is kept.
 */
export const startLoadNotificationsAction =
  (receivedOnly?: boolean) => async (dispatch: ThunkDispatch<any, any, any>, _getState: () => any) => {
    try {
      const state = (await dispatch($prepareNotificationsAction())) as unknown as TimelineState; // TS BUG: await is needed here
      if (state.notifications.isFetching) return;
      // Load notifications page 0 & flash messages (after reset)
      dispatch(notificationsActions.request());
      dispatch(flashMessagesActions.request());
      const page = 0;
      const filters = Object.keys(state.notifSettings.notifFilterSettings.data)
        .filter(filter => state.notifSettings.notifFilterSettings.data[filter])
        .filter(filter => state.notifDefinitions.notifFilters.data.find(nf => nf.type === filter)); // whitelist only authorized filters after settings application
      const notifications = await notificationsService.page(
        page,
        filters,
        receivedOnly ?? state.notificationsReceivedOnly ?? false,
      );
      const flashMessages = await flashMessagesService.list();
      dispatch(notificationsActions.clear());
      dispatch(flashMessagesActions.clear());
      if (receivedOnly !== undefined) dispatch(notificationsActions.setReceivedOnly(receivedOnly));
      dispatch(notificationsActions.receipt(notifications, page));
      dispatch(flashMessagesActions.receipt(flashMessages));
    } catch {
      // ToDo: Error handling
    }
  };

/**
 * Fetch a specific page of notifications and add it to the notifications data.
 * Use this to load automatically the next page by call the action without provideing the `page` parameter.
 * @param page page number to load. Data of this page will be replaced by the new one. If no page specified, load the next page automatically.
 * @returns true if there is more pages to load, false if data end is reached.
 */
export const loadNotificationsPageAction =
  (page?: number) => async (dispatch: ThunkDispatch<any, any, any>, getState: () => any) => {
    try {
      let state = (await dispatch($prepareNotificationsAction())) as unknown as TimelineState; // TS BUG: await is needed here
      page = page || state.notifications.nextPage;
      if (state.notifications.isFetching) return;

      // Load notifications at the specified page, no reset
      dispatch(notificationsActions.request());
      const filters = Object.keys(state.notifSettings.notifFilterSettings.data).filter(
        filter => state.notifSettings.notifFilterSettings.data[filter],
      );
      const notifications = await notificationsService.page(page, filters, state.notificationsReceivedOnly ?? false);
      dispatch(notificationsActions.receipt(notifications, page));
      // Returns true if there is more pages to load
      state = moduleConfig.getState(getState());
      return !state.notifications.endReached;
    } catch (e) {
      // ToDo: Error handling
      dispatch(notificationsActions.error(e as Error));
    }
  };

/**
 * Every notification type the user is allowed to see, loaded first if needed.
 */
export const loadAuthorizedNotificationTypesAction =
  () =>
  async (dispatch: AppDispatch): Promise<string[]> => {
    const state = await dispatch($prepareNotificationsAction());
    return state.notifDefinitions.notifFilters.data.map(filter => filter.type);
  };

/**
 * Load the flash messages alone, for a screen that shows them without the notifications.
 */
export const loadFlashMessagesAction = () => async (dispatch: ThunkDispatch<any, any, any>) => {
  try {
    dispatch(flashMessagesActions.request());
    dispatch(flashMessagesActions.receipt(await flashMessagesService.list()));
  } catch (e) {
    dispatch(flashMessagesActions.error(e as Error));
  }
};

/**
 * Delete a notification for the reader only. It leaves the list at once and comes back if the
 * server refuses.
 */
export const deleteNotificationAction = (notificationId: string) => async (dispatch: ThunkDispatch<any, any, any>) => {
  try {
    dispatch(notificationsActions.deleteRequest(notificationId));
    await notificationsService.deleteForSelf(notificationId);
    dispatch(notificationsActions.deleteReceipt(notificationId));
  } catch (e) {
    dispatch(notificationsActions.deleteError(notificationId));
    throw e;
  }
};

/**
 * Dismiss a given flash message by marking it as read.
 */
export const dismissFlashMessageAction =
  (flashMessageId: number) => async (dispatch: ThunkDispatch<any, any, any>, _getState: () => any) => {
    try {
      // Dismiss flash message
      dispatch(flashMessagesActions.dismissRequest(flashMessageId));
      await flashMessagesService.dismiss(flashMessageId);
      dispatch(flashMessagesActions.dismissReceipt(flashMessageId));
    } catch (e) {
      // ToDo: Error handling (notifier: "votre action n'a pas été correctement exécutée (problème de connexion)")
      dispatch(flashMessagesActions.dismissError(flashMessageId));
      throw e;
    }
  };
