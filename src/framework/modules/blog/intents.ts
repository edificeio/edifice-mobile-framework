/**
 * What `blog` opens when it is asked from elsewhere (`intents` of its config): its resources and its notifications.
 */
import { type ConfigForIntents, type IntentMode, type IntentRoutes, notificationIntent } from '~/app/module-toolkit';
import { blogUriCaptureFunction } from '~/framework/modules/blog/service/resource-uri';
import { getAsResourceUriNotification } from '~/framework/util/notifications';

/**
 * The screens of a post: in mode `'redirect'`, the list of its blog below it (after the home of `blog`); in mode `'navigate'`, the post
 * alone. For the intents, and for the screens that redirect to a post once it is created.
 */
export const blogPostRoutes = (
  { blogId, postId }: { blogId: string; postId: string },
  mode: IntentMode = 'redirect',
): IntentRoutes => {
  const post = { name: 'blog/blog-post-details', params: { blogId, postId } } as const;
  return mode === 'redirect' ? [{ name: 'blog/list', params: { blogId } }, post] : [post];
};

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['PUBLISH-POST', 'SUBMIT-POST', 'PUBLISH-COMMENT'],
      getRoutes: (notification, mode) => {
        const blogNotif = getAsResourceUriNotification(notification);
        if (!blogNotif) return undefined;
        const { blogId, postId } = blogUriCaptureFunction(blogNotif.resource.uri);
        if (!blogId || !postId) return undefined;
        return blogPostRoutes({ blogId, postId }, mode);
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
        return [{ name: 'blog/list', params: { blogId } }];
      },
      type: 'BLOG',
    }),
  ],
  resource: [
    {
      getRoutes: resource => [{ name: 'blog/list', params: { blogId: resource.resourceId } }],
      resourceType: 'blog',
    },
  ],
};
