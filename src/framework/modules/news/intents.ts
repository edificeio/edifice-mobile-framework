/**
 * What `news` opens when it is asked from elsewhere (`intents` of its config): its notifications.
 */
import { type ConfigForIntents, Module, notificationIntent } from '~/app/module-toolkit';
import { newsUriCaptureFunction } from '~/framework/modules/news/service';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['INFO-SHARED', 'NEWS-PUBLISHED', 'NEWS-COMMENT', 'NEWS-UPDATE'],
      getRoutes: notification => {
        const newsNotif = getAsResourceUriNotification(notification);
        // Priority to resource.id, fallback to regex for retrocompatibility
        const rawId = newsNotif && (newsNotif.resource.id ?? newsUriCaptureFunction(newsNotif.resource.uri));
        const infoId = rawId ? Number(rawId) : NaN;
        // Without a usable id, the details show their error screen, as they always did (fiche, decision 11)
        return [{ name: 'news/details', params: Number.isNaN(infoId) ? {} : { infoId } }];
      },
      type: 'NEWS',
    }),
    notificationIntent({
      eventType: 'THREAD-SHARED',
      getRoutes: () => [{ name: Module.HomeRoute }],
      type: 'NEWS',
    }),
  ],
};
