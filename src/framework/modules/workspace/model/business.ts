/**
 * Rules of the workspace: the folders of its root, the order of the files, what the user can do in a folder, the icon of a file.
 * What they need to know of the app (translations, platform) is given to them.
 */
import { Filter, type IFile } from '.';

/** Whether the id is the one of a folder of the root (`owner`, `shared`…): their id is their filter. */
export const isRootFolder = (id: string): id is Filter => Object.values(Filter).includes(id as Filter);

/** The filter of the files of a folder: the folders of the root give theirs, the other folders keep the one of their parent. */
export const getFolderFilter = (parentFilter: Filter, folderId: string): Filter =>
  parentFilter === Filter.ROOT ? (folderId as Filter) : parentFilter;

const ROOT_FOLDER_NAMES = {
  [Filter.OWNER]: 'workspace-filelist-owner',
  [Filter.PROTECTED]: 'workspace-filelist-protected',
  [Filter.SHARED]: 'workspace-filelist-shared',
  [Filter.TRASH]: 'workspace-filelist-trash',
};

/** The folders of the root of the workspace, in their order. `translate` gives their names. */
export const getRootFolders = (translate: (key: string) => string): IFile[] =>
  ([Filter.OWNER, Filter.PROTECTED, Filter.SHARED, Filter.TRASH] as const).map(filter => ({
    date: 0,
    id: filter,
    isFolder: true,
    key: filter,
    name: translate(ROOT_FOLDER_NAMES[filter]),
    owner: '',
    ownerName: '',
    parentId: 'root',
  }));

/** The order of the files of a folder: the folders first, then by name. */
export const compareFiles = (a: IFile, b: IFile): number => {
  if (a.isFolder !== b.isFolder) {
    return a.isFolder ? -1 : 1;
  }
  return a.name.localeCompare(b.name);
};

/** The id of the folder of the url of a resource (`…/folder/<id>`), if it has one. */
export const getFolderIdOfUri = (uri: string): string | undefined => {
  const index = uri.indexOf('folder/');
  return index === -1 ? undefined : uri.substring(index + 'folder/'.length);
};

/**
 * The name of a file without its extension, and its extension (from the last dot, kept when it is renamed). A name that starts with
 * its only dot (`.profile`) has no extension.
 */
export const splitFileName = (name: string): { base: string; extension: string } => {
  const index = name.lastIndexOf('.');
  return index > 0 ? { base: name.substring(0, index), extension: name.substring(index) } : { base: name, extension: '' };
};

// What the user can do in a folder

export type SelectionMenuEntry = 'rename' | 'copy' | 'move' | 'restore' | 'download' | 'delete';

/**
 * The entries of the menu of the selection, in their order.
 * - Rename: one file, in « My documents ».
 * - Copy: everywhere but in the trash. Move: in « My documents ».
 * - Restore and delete (for good): in the trash. Delete (to the trash): in « My documents ».
 * - Download: no folder in the selection, and not on iOS.
 */
export const getSelectionMenuEntries = ({
  filter,
  isFolderSelected,
  os,
  selectionCount,
}: {
  filter: Filter;
  isFolderSelected: boolean;
  /** `Platform.OS`. */
  os: string;
  selectionCount: number;
}): SelectionMenuEntry[] => [
  ...(selectionCount === 1 && filter === Filter.OWNER ? (['rename'] as const) : []),
  ...(filter !== Filter.TRASH ? (['copy'] as const) : []),
  ...(filter === Filter.OWNER ? (['move'] as const) : []),
  ...(filter === Filter.TRASH ? (['restore'] as const) : []),
  ...(os !== 'ios' && !isFolderSelected ? (['download'] as const) : []),
  ...((selectionCount >= 1 && filter === Filter.OWNER) || filter === Filter.TRASH ? (['delete'] as const) : []),
];

export type AddMenuEntry = 'camera' | 'gallery' | 'document' | 'createFolder';

/**
 * The entries of the menu « add », in their order: files can be added in « My documents » and in the shared folders (not at the root
 * of « Shared with me »); folders only in « My documents ».
 */
export const getAddMenuEntries = (filter: Filter, parentId: string): AddMenuEntry[] =>
  filter === Filter.OWNER || (filter === Filter.SHARED && parentId !== Filter.SHARED)
    ? ['camera', 'gallery', 'document', ...(filter === Filter.OWNER ? (['createFolder'] as const) : [])]
    : [];

/** The swipe actions of a file: restore (left) in the trash; delete (right) in « My documents » and in the trash. */
export const getSwipeActions = (filter: Filter): { left: 'restore'[]; right: 'delete'[] } => ({
  left: filter === Filter.TRASH ? ['restore'] : [],
  right: filter === Filter.OWNER || filter === Filter.TRASH ? ['delete'] : [],
});

const EMPTY_SCREEN_TEXTS = {
  [Filter.OWNER]: { text: 'workspace-filelist-emptyscreen-owner-text', title: 'workspace-filelist-emptyscreen-owner-title' },
  [Filter.PROTECTED]: {
    text: 'workspace-filelist-emptyscreen-protected-text',
    title: 'workspace-filelist-emptyscreen-protected-title',
  },
  [Filter.ROOT]: { text: 'workspace-filelist-emptyscreen-root-text', title: 'workspace-filelist-emptyscreen-root-title' },
  [Filter.SHARED]: { text: 'workspace-filelist-emptyscreen-shared-text', title: 'workspace-filelist-emptyscreen-shared-title' },
  [Filter.TRASH]: { text: 'workspace-filelist-emptyscreen-trash-text', title: 'workspace-filelist-emptyscreen-trash-title' },
  subfolder: { text: 'workspace-filelist-emptyscreen-subfolder-text', title: 'workspace-filelist-emptyscreen-subfolder-title' },
};

/** The empty screen of a folder: its picture, and the keys of its title and text (those of its folder of the root, or of a folder). */
export const getEmptyScreen = (parentId: string) => ({
  image: parentId === Filter.TRASH ? 'empty-trash' : 'empty-workspace',
  ...EMPTY_SCREEN_TEXTS[isRootFolder(parentId) ? parentId : 'subfolder'],
});

// Icon of a file

const FOLDER_ICONS: { [id: string]: string } = {
  [Filter.PROTECTED]: 'added_files',
  [Filter.SHARED]: 'shared_files',
  [Filter.TRASH]: 'deleted_files',
};

/** Icons by extension of the name, when the content type doesn't tell (`null`: a picture, shown as a thumbnail). */
const ICONS_BY_EXTENSION: [extensions: string[], icon: string | null][] = [
  [['.pdf'], 'pdf_files'],
  [['.doc', '.docx', '.dot', '.dotm', '.dotx', '.docm'], 'file-word'],
  [['.ppt', '.pptx', '.pps'], 'file-powerpoint'],
  [['.xls', '.xlsx', '.xlsm', '.xltm'], 'file-excel'],
  [['.svg'], 'file-document-outline'],
  [['.png', '.jpg', '.jpeg', '.bmp', '.tiff'], null],
  [['.avi', '.mp4', '.ogg'], 'file-video-outline'],
  [['.zip', '.7z', '.gz', '.tgz'], 'file-archive'],
];

/**
 * The icon of a file, or `null` for a picture (shown as a thumbnail).
 * 1. A folder: the icon of the folder of the root, or a folder.
 * 2. The content type, if it tells: audio, video, picture, PDF.
 * 3. The extension of the name.
 * 4. A document.
 */
export const getFileIcon = ({ contentType, id, isFolder, name }: Pick<IFile, 'contentType' | 'id' | 'isFolder' | 'name'>) => {
  if (isFolder) return FOLDER_ICONS[id] ?? 'folder11';

  if (contentType?.startsWith('audio')) return 'file-audio';
  if (contentType?.startsWith('video')) return 'file-video-outline';
  if (contentType?.startsWith('image')) return null;
  if (contentType?.startsWith('application/pdf')) return 'pdf_files';

  const lowerName = name?.toLowerCase() ?? '';
  const match = ICONS_BY_EXTENSION.find(([extensions]) => extensions.some(extension => lowerName.endsWith(extension)));
  return match ? match[1] : 'file-document-outline';
};
