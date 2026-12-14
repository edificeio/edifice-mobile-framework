import moment from 'moment';

import {
  canCommentNews,
  canCreateThreads,
  canDeleteNews,
  canPublishInThread,
  CREATE_THREAD_RIGHT,
  getThreadsById,
  isThreadManager,
} from './business';

import { NewsItem, NewsItemRights, NewsItemStatus, NewsThreadItem, NewsThreadItemReduce, NewsThreadItemRights } from '.';

const thread: NewsThreadItemReduce = { icon: null, ownerId: 'owner', sharedRights: [], title: 'Thread' };

const news: NewsItem = {
  content: '',
  created: moment('2026-12-01'),
  expirationDate: null,
  headline: false,
  id: 7,
  modified: moment('2026-12-01'),
  numberOfComments: 0,
  owner: { deleted: false, displayName: 'Author', id: 'author' },
  publicationDate: null,
  sharedRights: [],
  status: NewsItemStatus.PUBLISHED,
  threadId: 4,
  title: 'News',
};

describe('canCreateThreads', () => {
  it('needs the workflow right', () => {
    expect(canCreateThreads([{ name: CREATE_THREAD_RIGHT }])).toBe(true);
    expect(canCreateThreads([{ name: 'other' }])).toBe(false);
  });
});

describe('canPublishInThread', () => {
  it('needs a shared right, or to own the thread', () => {
    expect(canPublishInThread(thread, 'user')).toBe(false);
    expect(canPublishInThread({ ...thread, sharedRights: [NewsThreadItemRights.CONTRIBUTOR] }, 'user')).toBe(true);
    expect(canPublishInThread(thread, 'owner')).toBe(true);
  });
});

describe('getThreadsById', () => {
  it('gives what a news shows of each thread, by id', () => {
    const threads: NewsThreadItem[] = [
      {
        created: moment('2026-12-01'),
        icon: { uri: '/icon' },
        id: 4,
        modified: moment('2026-12-01'),
        owner: { deleted: false, displayName: 'Owner', id: 'owner' },
        sharedRights: [NewsThreadItemRights.PUBLISH],
        title: 'Thread',
      },
    ];
    expect(getThreadsById(threads)).toEqual({
      4: { icon: { uri: '/icon' }, ownerId: 'owner', sharedRights: [NewsThreadItemRights.PUBLISH], title: 'Thread' },
    });
  });
});

describe('isThreadManager', () => {
  it('needs the manager right, or to own the thread', () => {
    expect(isThreadManager(undefined, 'owner')).toBe(false);
    expect(isThreadManager({ ...thread, sharedRights: [NewsThreadItemRights.PUBLISH] }, 'user')).toBe(false);
    expect(isThreadManager({ ...thread, sharedRights: [NewsThreadItemRights.MANAGER] }, 'user')).toBe(true);
    expect(isThreadManager(thread, 'owner')).toBe(true);
  });
});

describe('canDeleteNews', () => {
  it('needs to own the news, or to manage its thread', () => {
    expect(canDeleteNews(news, thread, 'author')).toBe(true);
    expect(canDeleteNews(news, thread, 'owner')).toBe(true);
    expect(canDeleteNews(news, thread, 'user')).toBe(false);
    expect(canDeleteNews(undefined, undefined, 'user')).toBe(false);
  });
});

describe('canCommentNews', () => {
  it('needs the comment right, or to own the news', () => {
    expect(canCommentNews(news, 'user')).toBe(false);
    expect(canCommentNews({ ...news, sharedRights: [NewsItemRights.COMMENT] }, 'user')).toBe(true);
    expect(canCommentNews(news, 'author')).toBe(true);
    expect(canCommentNews(undefined, 'author')).toBe(false);
  });
});
