/**
 * What `homework` opens when it is asked from elsewhere (`intents` of its config): its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      callback: (notification, navigation) => {
        try {
          const notif = getAsResourceUriNotification(notification);
          if (!notif) return false;

          // We must extract resource id ourselves beacause backend don't return it :/
          const diaryUri = notif.resource.uri;
          const diaryId = diaryUri.split('/').pop();
          if (!diaryId) return false;

          navigation.navigate('homework/task-list', { diaryId });
          return true;
        } catch {
          return false;
        }
      },
      eventType: ['SHARE', 'ENTRIES.MODIFIED'],
      type: 'HOMEWORKS',
    }),
  ],
};
