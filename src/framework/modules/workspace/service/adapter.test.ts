import { Filter } from '~/framework/modules/workspace/model';

import {
  toCreateFolderBody,
  toDestinationId,
  toDocumentsBody,
  toFile,
  toFiles,
  toFilesQuery,
  toFolderTree,
  toRenameBody,
  toUploadedFile,
  toUploadUrl,
} from './adapter';
import type { API } from './types';

jest.mock('~/util/i18n', () => ({ I18n: { get: (key: string) => key } }));

const modified = '2024-01-02 03:04.05.006';
const date = new Date(2024, 0, 2, 3, 4, 5, 6).getTime();

const document = {
  _id: 'doc-1',
  metadata: { 'content-type': 'image/png', 'size': 12 },
  modified,
  name: 'b.png',
  owner: 'user-1',
  ownerName: 'Jane',
} as API.Document;

const folder = (_id: string, name: string, eParent: string | null = null) =>
  ({ _id, eParent, modified, name, owner: 'user-1', ownerName: 'Jane' }) as API.Folder;

describe('toFile', () => {
  it('gives a document', () => {
    expect(toFile(document)).toEqual({
      contentType: 'image/png',
      date,
      id: 'doc-1',
      isFolder: false,
      key: 'doc-1',
      name: 'b.png',
      owner: 'user-1',
      ownerName: 'Jane',
      size: 12,
      url: '/workspace/document/doc-1',
    });
  });

  it('gives a folder', () => {
    expect(toFile(folder('folder-1', 'a'))).toEqual({
      date,
      id: 'folder-1',
      isFolder: true,
      key: 'folder-1',
      name: 'a',
      owner: 'user-1',
      ownerName: 'Jane',
    });
  });
});

describe('toFiles', () => {
  it('puts the folders first, then sorts by name', () => {
    const files = toFiles([
      document,
      folder('folder-2', 'z'),
      { ...document, _id: 'doc-2', name: 'a.png' },
      folder('folder-1', 'c'),
    ]);
    expect(files.map(file => file.id)).toEqual(['folder-1', 'folder-2', 'doc-2', 'doc-1']);
  });
});

describe('toFolderTree', () => {
  it('builds the tree, whatever the order of the list, and leaves out the folders without a known parent', () => {
    const tree = toFolderTree([folder('c', 'C', 'b'), folder('b', 'B', 'a'), folder('a', 'A'), folder('x', 'X', 'unknown')]);
    expect(tree).toEqual([
      {
        children: [
          {
            children: [{ children: [], id: 'c', name: 'C', parentId: 'b', sortNo: 'C' }],
            id: 'b',
            name: 'B',
            parentId: 'a',
            sortNo: 'B',
          },
        ],
        id: 'a',
        name: 'A',
        parentId: 'owner',
        sortNo: 'A',
      },
    ]);
  });
});

describe('toFilesQuery', () => {
  it('gives the parent unless it is a root folder', () => {
    expect(toFilesQuery(Filter.OWNER, 'owner')).toBe('?filter=owner&includeall=true');
    expect(toFilesQuery(Filter.OWNER, 'folder-1')).toBe('?filter=owner&parentId=folder-1&includeall=true');
    expect(toFilesQuery(Filter.TRASH, 'trash')).toBe('?filter=trash&includeall=true');
  });

  it('asks the documents shared directly at the root of the shared folder', () => {
    expect(toFilesQuery(Filter.SHARED, 'shared')).toBe('?filter=shared&directShared=true&includeall=true');
    expect(toFilesQuery(Filter.SHARED, 'folder-1')).toBe('?filter=shared&parentId=folder-1&includeall=true');
  });
});

describe('toDestinationId', () => {
  it('gives root for the root of « My documents »', () => {
    expect(toDestinationId('owner')).toBe('root');
    expect(toDestinationId('folder-1')).toBe('folder-1');
  });
});

describe('request bodies', () => {
  it('gives the ids and the parent', () => {
    expect(JSON.stringify(toDocumentsBody(['a', 'b'], 'folder-1'))).toBe('{"ids":["a","b"],"parentId":"folder-1"}');
    expect(JSON.stringify(toDocumentsBody(['a']))).toBe('{"ids":["a"]}');
  });

  it('gives the name', () => {
    expect(JSON.stringify(toRenameBody('New name'))).toBe('{"name":"New name"}');
  });

  it('gives the parent of a new folder, except at the root of « My documents »', () => {
    expect(toCreateFolderBody('My folder', 'owner')).toBe('externalId=&name=My%20folder');
    expect(toCreateFolderBody('My folder', 'folder-1')).toBe('externalId=&name=My%20folder&parentFolderId=folder-1');
  });
});

describe('toUploadUrl', () => {
  it('gives the query of a public upload', () => {
    expect(toUploadUrl({ public: true })).toBe('/workspace/document?application=media-library&public=true&quality=1');
  });

  it('gives the query implied by the parent', () => {
    expect(toUploadUrl({})).toBe('/workspace/document');
    expect(toUploadUrl({ parent: 'owner' })).toBe('/workspace/document?parent=owner');
    expect(toUploadUrl({ parent: 'protected' })).toBe(
      '/workspace/document?application=media-library&parent=protected&protected=true',
    );
    expect(toUploadUrl({ parent: 'folder-1' })).toBe('/workspace/document?parent=folder-1&parentId=folder-1');
  });
});

describe('toUploadedFile', () => {
  const file = { filename: 'local.png', filepath: '/tmp/local.png', filetype: 'image/png' } as Parameters<typeof toUploadedFile>[1];

  it('gives the file uploaded, with its id, name, size and url', () => {
    expect(toUploadedFile(JSON.stringify(document), file)).toEqual({
      ...file,
      filename: 'b.png',
      filesize: 12,
      id: 'doc-1',
      url: '/workspace/document/doc-1',
    });
  });

  it('gives the public url of a public document, and keeps the local name without a name', () => {
    expect(toUploadedFile(JSON.stringify({ ...document, name: '', public: true }), file)).toMatchObject({
      filename: 'local.png',
      url: '/workspace/pub/document/doc-1',
    });
  });
});
