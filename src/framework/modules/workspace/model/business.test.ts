import {
  compareFiles,
  getAddMenuEntries,
  getEmptyScreen,
  getFileIcon,
  getFolderFilter,
  getFolderIdOfUri,
  getRootFolders,
  getSelectionMenuEntries,
  getSwipeActions,
  isRootFolder,
  splitFileName,
} from './business';

import { Filter, type IFile } from '.';

const file = (name: string, isFolder = false) => ({ isFolder, name }) as IFile;

describe('isRootFolder', () => {
  it('tells the folders of the root', () => {
    expect(isRootFolder('owner')).toBe(true);
    expect(isRootFolder('trash')).toBe(true);
    expect(isRootFolder('folder-1')).toBe(false);
  });
});

describe('getFolderFilter', () => {
  it('gives the filter of a folder of the root, and keeps the one of the parent otherwise', () => {
    expect(getFolderFilter(Filter.ROOT, 'shared')).toBe(Filter.SHARED);
    expect(getFolderFilter(Filter.OWNER, 'folder-1')).toBe(Filter.OWNER);
  });
});

describe('getRootFolders', () => {
  it('gives the four folders of the root, in their order, with their translated names', () => {
    const folders = getRootFolders(key => `[${key}]`);
    expect(folders.map(({ id, name }) => [id, name])).toEqual([
      ['owner', '[workspace-filelist-owner]'],
      ['protected', '[workspace-filelist-protected]'],
      ['shared', '[workspace-filelist-shared]'],
      ['trash', '[workspace-filelist-trash]'],
    ]);
    expect(folders[0]).toEqual({
      date: 0,
      id: 'owner',
      isFolder: true,
      key: 'owner',
      name: '[workspace-filelist-owner]',
      owner: '',
      ownerName: '',
      parentId: 'root',
    });
  });
});

describe('compareFiles', () => {
  it('puts the folders first, then sorts by name', () => {
    const files = [file('b'), file('z', true), file('a'), file('c', true)].sort(compareFiles);
    expect(files.map(f => f.name)).toEqual(['c', 'z', 'a', 'b']);
  });
});

describe('getFolderIdOfUri', () => {
  it('gives what follows « folder/ », if there is one', () => {
    expect(getFolderIdOfUri('/workspace/workspace#/folder/abc')).toBe('abc');
    expect(getFolderIdOfUri('folder/abc')).toBe('abc');
    expect(getFolderIdOfUri('/workspace/workspace#/shared')).toBeUndefined();
  });
});

describe('getSelectionMenuEntries', () => {
  const entries = (filter: Filter, selectionCount = 1, isFolderSelected = false, os = 'android') =>
    getSelectionMenuEntries({ filter, isFolderSelected, os, selectionCount });

  it('gives every entry in « My documents », rename for one file only', () => {
    expect(entries(Filter.OWNER)).toEqual(['rename', 'copy', 'move', 'download', 'delete']);
    expect(entries(Filter.OWNER, 2)).toEqual(['copy', 'move', 'download', 'delete']);
  });

  it('gives restore and delete in the trash', () => {
    expect(entries(Filter.TRASH)).toEqual(['restore', 'download', 'delete']);
  });

  it('gives copy only in the other folders', () => {
    expect(entries(Filter.SHARED)).toEqual(['copy', 'download']);
    expect(entries(Filter.PROTECTED)).toEqual(['copy', 'download']);
  });

  it('gives no download with a folder in the selection, nor on iOS', () => {
    expect(entries(Filter.SHARED, 1, true)).toEqual(['copy']);
    expect(entries(Filter.SHARED, 1, false, 'ios')).toEqual(['copy']);
  });
});

describe('getAddMenuEntries', () => {
  it('gives the uploads and the new folder in « My documents »', () => {
    expect(getAddMenuEntries(Filter.OWNER, 'owner')).toEqual(['camera', 'gallery', 'document', 'createFolder']);
  });

  it('gives the uploads in a shared folder, but not at the root of the shared files', () => {
    expect(getAddMenuEntries(Filter.SHARED, 'folder-1')).toEqual(['camera', 'gallery', 'document']);
    expect(getAddMenuEntries(Filter.SHARED, 'shared')).toEqual([]);
  });

  it('gives nothing elsewhere', () => {
    expect(getAddMenuEntries(Filter.ROOT, 'root')).toEqual([]);
    expect(getAddMenuEntries(Filter.PROTECTED, 'protected')).toEqual([]);
    expect(getAddMenuEntries(Filter.TRASH, 'trash')).toEqual([]);
  });
});

describe('getSwipeActions', () => {
  it('gives restore and delete in the trash, delete in « My documents », nothing elsewhere', () => {
    expect(getSwipeActions(Filter.TRASH)).toEqual({ left: ['restore'], right: ['delete'] });
    expect(getSwipeActions(Filter.OWNER)).toEqual({ left: [], right: ['delete'] });
    expect(getSwipeActions(Filter.SHARED)).toEqual({ left: [], right: [] });
  });
});

describe('getEmptyScreen', () => {
  it('gives the empty screen of a folder of the root, or of a folder', () => {
    expect(getEmptyScreen('trash')).toEqual({
      image: 'empty-trash',
      text: 'workspace-filelist-emptyscreen-trash-text',
      title: 'workspace-filelist-emptyscreen-trash-title',
    });
    expect(getEmptyScreen('folder-1')).toEqual({
      image: 'empty-workspace',
      text: 'workspace-filelist-emptyscreen-subfolder-text',
      title: 'workspace-filelist-emptyscreen-subfolder-title',
    });
  });
});

describe('getFileIcon', () => {
  const icon = (name: string, contentType?: string, id = 'doc-1', isFolder = false) =>
    getFileIcon({ contentType, id, isFolder, name });

  it('gives the icon of a folder', () => {
    expect(icon('', undefined, 'trash', true)).toBe('deleted_files');
    expect(icon('', undefined, 'owner', true)).toBe('folder11');
    expect(icon('', undefined, 'folder-1', true)).toBe('folder11');
  });

  it('gives the icon of the content type first', () => {
    expect(icon('a.pdf', 'audio/mpeg')).toBe('file-audio');
    expect(icon('a.pdf', 'video/mp4')).toBe('file-video-outline');
    expect(icon('a.pdf', 'image/png')).toBeNull();
    expect(icon('a.doc', 'application/pdf')).toBe('pdf_files');
  });

  it('gives the icon of the extension otherwise, whatever its case', () => {
    expect(icon('A.DOCX', 'application/octet-stream')).toBe('file-word');
    expect(icon('a.pptx')).toBe('file-powerpoint');
    expect(icon('a.xlsm')).toBe('file-excel');
    expect(icon('a.svg')).toBe('file-document-outline');
    expect(icon('a.JPG')).toBeNull();
    expect(icon('a.mp4')).toBe('file-video-outline');
    expect(icon('a.tgz')).toBe('file-archive');
    expect(icon('a.txt')).toBe('file-document-outline');
    expect(icon('')).toBe('file-document-outline');
  });
});

describe('splitFileName', () => {
  it('splits the name at its last dot', () => {
    expect(splitFileName('report.v2.pdf')).toEqual({ base: 'report.v2', extension: '.pdf' });
    expect(splitFileName('folder')).toEqual({ base: 'folder', extension: '' });
    expect(splitFileName('.profile')).toEqual({ base: '.profile', extension: '' });
  });
});
