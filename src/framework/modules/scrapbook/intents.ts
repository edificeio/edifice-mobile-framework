/**
 * What `scrapbook` opens when it is asked from elsewhere (`intents` of its config): its resources and its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module-toolkit';
import { scrapbookUriParser } from '~/framework/modules/scrapbook/service';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['SHARE', 'MODIFIED'],
      getRoutes: notification => {
        const scrapbookNotif = getAsResourceUriNotification(notification);
        if (!scrapbookNotif) return undefined;
        // ToDo(scrapbook-migration): check this form of the URI on a real notification (the legacy screen assumed it)
        const scrapbookId = scrapbookUriParser.parse(scrapbookNotif.resource.uri);
        if (!scrapbookId) return undefined;
        return [{ name: 'scrapbook/details', params: { scrapbookId } }];
      },
      type: 'SCRAPBOOK',
    }),
  ],
  resource: [
    {
      getRoutes: resource => [{ name: 'scrapbook/details', params: { scrapbookId: resource.resourceId } }],
      resourceType: 'scrapbook',
    },
  ],
};
