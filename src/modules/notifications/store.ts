/**
 * The push notification touched and not opened yet. Written by `PushNotificationsProvider` (`provider.tsx`) when the user touches
 * one, taken by the session running to open it (`listenToPushNotifications`, see `push-opening.ts`). Only the last one touched is
 * kept.
 */
import type { RemoteMessage } from '@react-native-firebase/messaging';
import { create } from 'zustand';

type PushNotificationState = {
  /** The notification touched and not opened yet. */
  pendingMessage: RemoteMessage | undefined;
};

type PushNotificationAction = {
  /** Gives the notification kept, if any, and forgets it: it is opened once. */
  consumePendingMessage: () => RemoteMessage | undefined;
  /** Keeps the notification touched, in place of the previous one if it was not opened. */
  setPendingMessage: (message: RemoteMessage) => void;
};

export const usePushNotificationStore = create<PushNotificationState & PushNotificationAction>()((set, get) => ({
  consumePendingMessage: () => {
    const { pendingMessage } = get();
    if (pendingMessage) set({ pendingMessage: undefined });
    return pendingMessage;
  },
  pendingMessage: undefined,
  setPendingMessage: message => set({ pendingMessage: message }),
}));
