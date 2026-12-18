/**
 * What `homework` opens when it is asked from elsewhere (`intents` of its config): its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module-toolkit';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['SHARE', 'ENTRIES.MODIFIED'],
      getRoutes: notification => {
        const notif = getAsResourceUriNotification(notification);
        if (!notif) return undefined;

        // We must extract resource id ourselves beacause backend don't return it :/
        const diaryUri = notif.resource.uri;
        const diaryId = diaryUri.split('/').pop();
        if (!diaryId) return undefined;

        return [{ name: 'homework/task-list', params: { diaryId } }];
      },
      type: 'HOMEWORKS',
    }),
  ],
};
