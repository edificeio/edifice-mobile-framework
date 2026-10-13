import { ThunkDispatch } from 'redux-thunk';

import { I18n } from '~/app/i18n';
import { getStore } from '~/app/store';
import Toast from '~/framework/components/toast';
import { AuthActiveAccount } from '~/framework/modules/auth/model';
import { computeRights, resourceHasRight } from '~/framework/util/resourceRights';
import { registerTimelineWorkflow } from '~/framework/util/timelineWorkflows';

import { getPublishableBlogListAction } from './actions';
import moduleConfig from './module-config';
import { blogRouteNames } from './navigation';
import { dispatchBlogPostOnSuccessAction } from './navigation/actions';
import { Blog } from './reducer';

export const createBlogPostResourceRight = 'org-entcore-blog-controllers-PostController|create';
export const submitBlogPostResourceRight = 'org-entcore-blog-controllers-PostController|submit';
export const publishBlogPostResourceRight = 'org-entcore-blog-controllers-PostController|publish';
export const addCommentBlogPostResourceRight = 'org-entcore-blog-controllers-PostController|comment';
export const updateCommentBlogPostResourceRight = 'org-entcore-blog-controllers-PostController|updateComment';
export const deleteCommentBlogPostResourceRight = 'org-entcore-blog-controllers-PostController|deleteComment';

export const listBlogsResourceRight = 'org.entcore.blog.controllers.BlogController|list';
export const printBlogResourceRight = 'org.entcore.blog.controllers.BlogController|print';
export const viewBlogResourceRight = 'org.entcore.blog.controllers.BlogController|blog';
export const createBlogResourceRight = 'org.entcore.blog.controllers.BlogController|create';
export const createPublicBlogResourceRight = 'org.entcore.blog.controllers.BlogController|createPublicBlog';
export const publishBlogResourceRight = 'org.entcore.blog.controllers.BlogController|publish';
export const deleteBlogResourceRight = 'org-entcore-blog-controllers-BlogController|delete';

export const addBlogFolderResourceRight = 'org.entcore.blog.controllers.FoldersController|add';

export const getBlogPostRight = (blog: Blog, session: AuthActiveAccount) => {
  const hasPublishRight = resourceHasRight(blog, publishBlogPostResourceRight, session);
  const hasSubmitRight = resourceHasRight(blog, submitBlogPostResourceRight, session);
  const hasCreateRight = resourceHasRight(blog, createBlogPostResourceRight, session);
  const isPublishTypeImmediate = blog['publish-type'] === 'IMMEDIATE';
  const isPublishTypeRestraint = blog['publish-type'] === 'RESTRAINT';

  if (hasPublishRight) {
    return { actionRight: publishBlogPostResourceRight, displayRight: publishBlogPostResourceRight };
  } else if (hasSubmitRight && isPublishTypeImmediate) {
    return { actionRight: submitBlogPostResourceRight, displayRight: publishBlogPostResourceRight };
  } else if (hasSubmitRight && isPublishTypeRestraint) {
    return { actionRight: submitBlogPostResourceRight, displayRight: submitBlogPostResourceRight };
  } else if (hasCreateRight) {
    return { actionRight: createBlogPostResourceRight, displayRight: createBlogPostResourceRight };
  } else return undefined;
};

export const hasPermissionManager = (blog: Blog, session: AuthActiveAccount) => {
  return blog && (blog.author.userId === session.user.id || resourceHasRight(blog, deleteBlogResourceRight, session));
};

export const getBlogWorkflowInformation = (session: AuthActiveAccount) => ({
  blog: {
    create: session.rights.authorizedActions.some(a => a.name === createBlogResourceRight),
    createPublic: session.rights.authorizedActions.some(a => a.name === createPublicBlogResourceRight),
    list: session.rights.authorizedActions.some(a => a.name === listBlogsResourceRight),
    print: session.rights.authorizedActions.some(a => a.name === printBlogResourceRight),
    publish: session.rights.authorizedActions.some(a => a.name === publishBlogResourceRight),
    view: session.rights.authorizedActions.some(a => a.name === viewBlogResourceRight),
  },
  folder: {
    add: session.rights.authorizedActions.some(a => a.name === addBlogFolderResourceRight),
  },
});

export default () =>
  registerTimelineWorkflow((session, navigation, source) => {
    const wk = getBlogWorkflowInformation(session);
    return (
      wk.blog.create && {
        action: async () => {
          try {
            const blogsData = await (getStore().dispatch as ThunkDispatch<any, any, any>)(getPublishableBlogListAction());
            const hasOneBlog = blogsData?.length === 1;

            if (hasOneBlog) {
              navigation.navigate(blogRouteNames.blogCreatePost, {
                blog: blogsData[0],
                navActionOnSuccess: dispatchBlogPostOnSuccessAction(blogsData[0].id, session),
                source,
              });
            } else navigation.navigate(blogRouteNames.home, { blogsData, source });
          } catch {
            Toast.showError(I18n.get('blog-rights-error-text'));
          }
        },
        appName: moduleConfig.name,
        icon: {
          android: 'ic_blog',
          ios: 'ic_blog',
        },
        title: I18n.get('blog-resourcename'),
      }
    );
  });

const rightsThatCanComment = new Set(['creator', 'comment']); // Business rule here. Need to be implemented into the backend.
export const computeCanComment = (blogData: Pick<Blog, 'rights'>, session: AuthActiveAccount) => {
  const actualRights = computeRights(blogData, session);
  return !rightsThatCanComment.isDisjointFrom(new Set(actualRights));
};
