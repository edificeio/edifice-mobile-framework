/**
 * Blog services
 */

import { AuthActiveAccount } from '~/framework/modules/auth/model';
import { BlogList } from '~/framework/modules/blog/reducer';
import { sessionFetch } from '~/framework/util/transport';

import { blogAdapter, blogFolderAdapter, blogPostAdapter, hydratePostComments } from './adapters';
import {
  BlogPostCommentIdType,
  BlogPostIdType,
  IEntcoreBlog,
  IEntcoreBlogFolder,
  IEntcoreBlogList,
  IEntcoreBlogPost,
  IEntcoreBlogPostComments,
  IEntcoreBlogPostList,
  IEntcoreCreatedBlogPost,
} from './types';

export const blogService = {
  comments: {
    delete: async (session: AuthActiveAccount, blogPostCommentId: BlogPostCommentIdType) => {
      const { blogId, commentId, postId } = blogPostCommentId;
      const api = `/blog/comment/${blogId}/${postId}/${commentId}`;
      return sessionFetch.json<{ number: number }>(api, { method: 'DELETE' });
    },
    get: async (session: AuthActiveAccount, blogPostId: BlogPostIdType) => {
      const { blogId, postId } = blogPostId;
      const api = `/blog/comments/${blogId}/${postId}`;
      const entcoreBlogPostComments = await sessionFetch.json<IEntcoreBlogPostComments>(api);
      // Run the adapter for the received blog post comments
      return hydratePostComments(entcoreBlogPostComments);
    },
    publish: async (session: AuthActiveAccount, blogPostId: BlogPostIdType, comment: string, replyTo?: string) => {
      const { blogId, postId } = blogPostId;
      const api = `/blog/comment/${blogId}/${postId}`;
      const body = JSON.stringify({ comment, replyTo });
      return sessionFetch.json<{ number: number }>(api, { body, method: 'POST' });
    },
    update: async (session: AuthActiveAccount, blogPostCommentId: BlogPostCommentIdType, comment: string) => {
      const { blogId, commentId, postId } = blogPostCommentId;
      const api = `/blog/comment/${blogId}/${postId}/${commentId}`;
      const body = JSON.stringify({ comment });
      return sessionFetch.json<{ number: number }>(api, { body, method: 'PUT' });
    },
  },

  // This service automatically filters only non-trashed content.
  folders: {
    list: async (session: AuthActiveAccount) => {
      const api = `/blog/folder/list/all`;
      const entcoreBlogFolderList = await sessionFetch.json<IEntcoreBlogFolder[]>(api);
      return entcoreBlogFolderList.map(b => blogFolderAdapter(b)).filter(f => !f.trashed);
    },
  },

  get: async (session: AuthActiveAccount, blogId: string) => {
    const api = `/blog/${blogId}`;
    const entcoreBlog = await sessionFetch.json<IEntcoreBlog>(api);
    return blogAdapter(entcoreBlog);
  },
  // This service automatically filters only non-trashed content.
  list: async (session: AuthActiveAccount) => {
    const api = `/blog/list/all`;
    const entcoreBlogList = await sessionFetch.json<IEntcoreBlogList>(api);
    const blogList = [] as BlogList;
    for (const entcoreBlog of entcoreBlogList) {
      if (!entcoreBlog.trashed) blogList.push(blogAdapter(entcoreBlog));
    }
    return blogList;
  },
  post: {
    create: async (session: AuthActiveAccount, blogId: string, postTitle: string, postContentHtml: string) => {
      const api = `/blog/post/${blogId}`;
      const body = JSON.stringify({ content: postContentHtml, title: postTitle });
      return sessionFetch.json<IEntcoreCreatedBlogPost>(api, { body, method: 'POST' });
    },
    delete: async (session: AuthActiveAccount, blogPostId: { blogId: string; postId: string }) => {
      const { blogId, postId } = blogPostId;
      const api = `/blog/post/${blogId}/${postId}`;
      return sessionFetch(api, { method: 'DELETE' });
    },
    edit: async (session: AuthActiveAccount, blogId: string, postId: string, postTitle: string, postContentHtml: string) => {
      const api = `/blog/post/${blogId}/${postId}`;
      const body = JSON.stringify({ content: postContentHtml, title: postTitle });
      return sessionFetch.json(api, { body, method: 'PUT' });
    },
    get: async (session: AuthActiveAccount, blogPostId: { blogId: string; postId: string }, state?: string) => {
      const { blogId, postId } = blogPostId;
      if (!state) {
        const apiMetadata = `/blog/post/list/all/${blogId}?postId=${postId}`;
        const entcoreBlogPostMetadata = await sessionFetch.json<IEntcoreBlogPost>(apiMetadata);
        state = entcoreBlogPostMetadata[0].state;
      }
      let api = `/blog/post/${blogId}/${postId}`;
      if (state) {
        api += `?state=${state}`;
      }
      const entcoreBlogPost = await sessionFetch.json<IEntcoreBlogPost>(api);
      // Run the adapter for the received blog post
      return blogPostAdapter(entcoreBlogPost);
    },
    pin: async (session: AuthActiveAccount, blogPostId: { blogId: string; postId: string }, pinned: boolean): Promise<void> => {
      const { blogId, postId } = blogPostId;
      const api = `/blog/post/${blogId}/${postId}`;
      const body = JSON.stringify({ pinned });
      await sessionFetch(api, { body, method: 'PUT' });
    },
    publish: async (session: AuthActiveAccount, blogId: string, postId: string) => {
      const api = `/blog/post/publish/${blogId}/${postId}`;
      return sessionFetch.json<{ number: number }>(api, { method: 'PUT' });
    },
    submit: async (session: AuthActiveAccount, blogId: string, postId: string) => {
      const api = `/blog/post/submit/${blogId}/${postId}`;
      return sessionFetch.json<{ number: number }>(api, { method: 'PUT' });
    },
  },
  posts: {
    get: async (session: AuthActiveAccount, blogId: string, state?: string | string[]) => {
      let stateAsArray: string[] | undefined;
      if (typeof state === 'string') stateAsArray = [state];
      else stateAsArray = state;
      let api = `/blog/post/list/all/${blogId}?content=true`;
      if (stateAsArray) api += `&states=${stateAsArray.join(',')}`;
      const entcoreBlogPostList = await sessionFetch.json<IEntcoreBlogPostList>(api);
      const blogPosts = entcoreBlogPostList.map(bp => blogPostAdapter(bp));
      return blogPosts;
    },
    page: async (session: AuthActiveAccount, blogId: string, page: number, size: number, state?: string | string[]) => {
      // Compute state parameter
      let stateAsArray: string[] | undefined;
      if (typeof state === 'string') stateAsArray = [state];
      else stateAsArray = state;
      // Call API
      let api = `/blog/post/list/all/${blogId}?content=true&page=${page}&pageSize=${size}`;
      if (stateAsArray) api += `&states=${stateAsArray.join(',')}`;
      const entcoreBlogPostList = await sessionFetch.json<IEntcoreBlogPostList>(api);
      const blogPosts = entcoreBlogPostList.map(bp => blogPostAdapter(bp));
      return blogPosts;
    },
    total: async (session: AuthActiveAccount, blogId: string) => {
      return sessionFetch.json<{ countPublished: number; countDraft: number; countSubmitted: number; countAll: number }>(
        `/blog/counter/${blogId}`,
      );
    },
  },
};
