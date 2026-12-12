/**
 * What `blog` opens when it is asked from elsewhere (`intents` of its config): its resources and its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module';
import { blogUriCaptureFunction } from '~/framework/modules/blog/service/resource-uri';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['PUBLISH-POST', 'SUBMIT-POST', 'PUBLISH-COMMENT'],
      getRoutes: notification => {
        const blogNotif = getAsResourceUriNotification(notification);
        if (!blogNotif) return undefined;
        const { blogId, postId } = blogUriCaptureFunction(blogNotif.resource.uri);
        if (!blogId || !postId) return undefined;
        return ['blog/blog-post-details', { blogId, postId }];
      },
      type: 'BLOG',
    }),
    notificationIntent({
      eventType: 'SHARE',
      getRoutes: notification => {
        const blogNotif = getAsResourceUriNotification(notification);
        if (!blogNotif) return undefined;
        const blogId = blogUriCaptureFunction(blogNotif.resource.uri).blogId;
        if (!blogId) return undefined;
        return ['blog/list', { blogId }];
      },
      type: 'BLOG',
    }),
  ],
  resource: [
    {
      getRoutes: resource => ['blog/list', { blogId: resource.resourceId }],
      resourceType: 'blog',
    },
  ],
};
