/**
 * Navigations waiting for the user to confirm that they leave a screen (`useConfirmRemove`): run in order when they do, dropped when
 * they stay. One queue for the app, outside React: a redirection can start without a screen (opening of a push notification, from
 * `sessionEffect`), and a screen confirms it.
 * The contract between the confirmation and what navigates: a screen that asks queues the action it prevented, then what navigates
 * queues its next step after it (`continueAfterConfirmation`), run only if the user leaves.
 */
import type { NavigationAction } from '@react-navigation/native';
import { create } from 'zustand';

/** A navigation waiting for the user to confirm: an action to dispatch, or a function to call (the next step of a redirection). */
type PendingNavigationAction = NavigationAction | (() => void);

type PendingNavigationState = {
  /** The navigations waiting, in the order they are to run. */
  pendingNavigationActions: PendingNavigationAction[];
};

type PendingNavigationStoreActions = {
  /** Queues a navigation, after the ones already waiting (the action that a screen prevented, see `useConfirmRemove`). */
  addPendingAction: (navigation: PendingNavigationAction) => void;
  /** Forgets the navigations waiting: the user stays. */
  clearPendingActions: () => void;
  /**
   * Gives the navigations waiting, in order, and forgets them: the user leaves. Taken out before they run: one of them can be
   * prevented again by another screen, which queues its own.
   */
  consumePendingActions: () => PendingNavigationAction[];
  /**
   * Queues `next` after the navigation that waits for the user to confirm, if any: it runs if the user leaves, dropped if they stay.
   * @returns whether a navigation waits (else nothing is queued: no screen asks the user).
   */
  continueAfterConfirmation: (next: () => void) => boolean;
};

export const usePendingNavigationStore = create<PendingNavigationState & PendingNavigationStoreActions>()((set, get) => ({
  addPendingAction: navigation =>
    set(({ pendingNavigationActions }) => ({ pendingNavigationActions: [...pendingNavigationActions, navigation] })),
  clearPendingActions: () => set({ pendingNavigationActions: [] }),
  consumePendingActions: () => {
    const { pendingNavigationActions } = get();
    set({ pendingNavigationActions: [] });
    return pendingNavigationActions;
  },
  continueAfterConfirmation: next => {
    const { addPendingAction, pendingNavigationActions } = get();
    if (pendingNavigationActions.length === 0) return false;
    addPendingAction(next);
    return true;
  },
  pendingNavigationActions: [],
}));
