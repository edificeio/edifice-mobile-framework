/**
 * What `wiki` opens when it is asked from elsewhere (`intents` of its config): its resources and its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

const WIKI_ID_REGEX = /\/wiki\/id\/([a-f0-9-]+)/i;
const PAGE_ID_REGEX = /\/page\/([a-f0-9-]+)/i;

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['SHARED', 'PAGE-DELETED'],
      getRoutes: notification => {
        const wikiNotif = getAsResourceUriNotification(notification);
        if (!wikiNotif) return undefined;

        const wikiUri = wikiNotif?.resource.uri;
        const wikiId = wikiUri?.match(WIKI_ID_REGEX)?.[1];
        if (!wikiId) return undefined;
        return ['wiki/summary', { resourceId: wikiId }];
      },
      type: 'WIKI',
    }),
    notificationIntent({
      eventType: ['PAGE-UPDATED', 'PAGE-CREATED', 'PAGE-VISIBLE'],
      getRoutes: notification => {
        const wikiNotif = getAsResourceUriNotification(notification);
        if (!wikiNotif) return undefined;

        const wikiUri = wikiNotif?.resource.uri;
        const wikiId = wikiUri?.match(WIKI_ID_REGEX)?.[1];
        if (!wikiId) return undefined;

        const pageId = wikiUri?.match(PAGE_ID_REGEX)?.[1];
        if (!pageId) return undefined;

        return ['wiki/reader', { pageId, resourceId: wikiId }];
      },
      type: 'WIKI',
    }),
  ],
  resource: [
    {
      getRoutes: resource => ['wiki/summary', { resourceId: resource.resourceId }],
      resourceType: 'wiki',
    },
  ],
};
