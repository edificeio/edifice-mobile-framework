/**
 * What `scrapbook` opens when it is asked from elsewhere (`intents` of its config): its resources and its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module';
import { scrapbookUriParser } from '~/framework/modules/scrapbook/service';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      callback: (notification, navigation) => {
        try {
          const scrapbookNotif = getAsResourceUriNotification(notification);
          if (!scrapbookNotif) return false;
          // ToDo(scrapbook-migration): check this form of the URI on a real notification (the legacy screen assumed it)
          const scrapbookId = scrapbookUriParser.parse(scrapbookNotif.resource.uri);
          if (!scrapbookId) return false;
          navigation.navigate('scrapbook/details', { scrapbookId });
          return true;
        } catch {
          return false;
        }
      },
      eventType: ['SHARE', 'MODIFIED'],
      type: 'SCRAPBOOK',
    }),
  ],
  resource: [
    {
      callback: (resource, navigation) => {
        navigation.push('scrapbook/details', { scrapbookId: resource.resourceId });
        return true;
      },
      resourceType: 'scrapbook',
    },
  ],
};
