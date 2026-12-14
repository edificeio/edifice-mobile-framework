import { NewsItemRights, NewsItemStatus } from '~/framework/modules/news/model';

import { toCommentBody, toInfosQuery, toNewsCommentItem, toNewsItem, toNewsThreadItem } from './adapter';
import type { API } from './types';

const owner: API.Owner = { deleted: false, displayName: 'Ada', id: 'user-1' };

describe('toCommentBody', () => {
  it('gives the body of a comment, in the order the server always got it', () => {
    expect(JSON.stringify(toCommentBody(12, 'Hi'))).toBe('{"comment":"Hi","info_id":12}');
  });
});

describe('toInfosQuery', () => {
  it('gives a page of 20 news', () => {
    expect(toInfosQuery(0)).toBe('page=0&pageSize=20');
    expect(toInfosQuery(2, 5)).toBe('page=2&pageSize=20&threadIds=5');
  });

  it('gives the pages from 0 to `page` in one request when refreshing', () => {
    expect(toInfosQuery(2, undefined, true)).toBe('page=0&pageSize=60');
    expect(toInfosQuery(0, 5, true)).toBe('page=0&pageSize=20&threadIds=5');
  });
});

describe('toNewsItem', () => {
  const info: API.Info = {
    content: '<p>Text</p>',
    created: '2026-12-01T10:00:00.000',
    expirationDate: null,
    headline: true,
    id: 7,
    modified: '2026-12-02T10:00:00.000',
    numberOfComments: 3,
    owner,
    publicationDate: '2026-12-01T12:00:00.000',
    sharedRights: ['info.comment'],
    status: 'PUBLISHED',
    threadId: 4,
    title: 'Title',
    viewed: false,
  };

  it('gives the news of the model', () => {
    const news = toNewsItem(info);
    expect(news).toMatchObject({
      content: '<p>Text</p>',
      expirationDate: null,
      headline: true,
      id: 7,
      numberOfComments: 3,
      owner,
      sharedRights: [NewsItemRights.COMMENT],
      status: NewsItemStatus.PUBLISHED,
      threadId: 4,
      title: 'Title',
    });
    expect(news.created.isSame('2026-12-01T10:00:00.000')).toBe(true);
    expect(news.modified.isSame('2026-12-02T10:00:00.000')).toBe(true);
    expect(news.publicationDate?.isSame('2026-12-01T12:00:00.000')).toBe(true);
  });
});

describe('toNewsThreadItem', () => {
  const thread: API.Thread = {
    created: '2026-12-01T10:00:00.000',
    icon: '/workspace/document/icon-1',
    id: 4,
    modified: '2026-12-02T10:00:00.000',
    owner,
    sharedRights: [],
    structure: { id: 'structure-1', name: 'School' },
    structureId: 'structure-1',
    title: 'Thread',
    visible: true,
  };

  it('gives the icon as an image source, or null', () => {
    expect(toNewsThreadItem(thread).icon).toEqual({ uri: '/workspace/document/icon-1' });
    expect(toNewsThreadItem({ ...thread, icon: null }).icon).toBeNull();
  });
});

describe('toNewsCommentItem', () => {
  it('gives the comment of the model', () => {
    const comment = toNewsCommentItem({
      _id: 9,
      comment: 'Hi',
      created: '2026-12-01T10:00:00.000',
      deleted: false,
      info_id: 7,
      modified: '2026-12-01T10:00:00.000',
      owner: 'user-1',
      username: 'Ada',
    });
    expect(comment).toMatchObject({ comment: 'Hi', id: 9, infoId: 7, owner: 'user-1', username: 'Ada' });
  });
});
