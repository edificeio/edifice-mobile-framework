import * as React from 'react';
import { Alert, Platform, RefreshControl, View } from 'react-native';

import { type StaticScreenProps, usePreventRemove } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import type { AnyAction } from 'redux';
import type { ThunkDispatch } from 'redux-thunk';

import {
  defineScreen,
  headerCustom,
  headerLeftActions,
  headerMenu,
  HeaderMenuIcon,
  headerRightActions,
  menuAction,
  StackNavigation,
  useNavigation,
} from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import theme from '~/app/theme';
import { EmptyContentScreen, EmptyScreen } from '~/framework/components/empty-screens';
import { LoadingIndicator } from '~/framework/components/loading';
import { cameraActionFm, deleteAction, documentActionFm, galleryActionFm, MenuAction } from '~/framework/components/menus/actions';
import ScrollView from '~/framework/components/scrollView';
import SwipeableList, { type ISwipeActionProps } from '~/framework/components/swipeableList';
import { BodyBoldText } from '~/framework/components/text';
import Toast from '~/framework/components/toast';
import {
  copyWorkspaceFiles,
  createWorkspaceFolder,
  deleteWorkspaceFiles,
  downloadWorkspaceFiles,
  fetchWorkspaceFilesAction,
  listWorkspaceFoldersAction,
  moveWorkspaceFiles,
  renameWorkspaceFile,
  restoreWorkspaceFiles,
  trashWorkspaceFiles,
  uploadToFolder,
} from '~/framework/modules/workspace/actions';
import { WorkspaceFileListItem } from '~/framework/modules/workspace/components/file-list-item';
import { convertIFileToFileMedia } from '~/framework/modules/workspace/media';
import { Filter, IFile } from '~/framework/modules/workspace/model';
import {
  type AddMenuEntry,
  getAddMenuEntries,
  getEmptyScreen,
  getFolderFilter,
  getSelectionMenuEntries,
  getSwipeActions,
  type SelectionMenuEntry,
} from '~/framework/modules/workspace/model/business';
import { getState } from '~/framework/modules/workspace/store';
import { LocalFile } from '~/framework/util/fileHandler/models';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { withSession } from '~/modules/auth/hoc';
import { useOpenMedia } from '~/modules/media/hooks';
import { I18n } from '~/util/i18n';

import styles from './styles';
import type { IWorkspaceFileListScreenNavigationParams } from './types';

/** The params of the root of the workspace: the screen opened without params (from « My apps »). */
const WORKSPACE_ROOT_PARAMS: IWorkspaceFileListScreenNavigationParams = { filter: Filter.ROOT, parentId: 'root' };

type SFSymbolName = Extract<HeaderMenuIcon['ios'], { type: 'sfSymbol' }>['name'];

/** The entries of the legacy menus (`MenuAction`, as `cameraActionFm`… give them) as entries of a menu of the header. */
const toHeaderMenuAction = ({ action, destructive, disabled, icon, testID, title }: MenuAction) =>
  menuAction({
    destructive,
    disabled,
    // The legacy menus name the SF Symbols with a `string`
    icon: icon ? { android: icon.android, ios: { name: icon.ios as SFSymbolName, type: 'sfSymbol' } } : undefined,
    label: title,
    onPress: action,
    testID: testID ?? '',
  });

const keyExtractor = (item: IFile) => item.id;

/**
 * Runs an action of the user (copy, move, delete…), which tells its success itself (toast). Its failure shows the error toast.
 * @returns whether it succeeded.
 */
const tryUserAction = async (action: () => Promise<unknown>) => {
  try {
    await action();
    return true;
  } catch (e) {
    console.error('[Workspace] Action failed', e);
    Toast.showError();
    return false;
  }
};

/** The files of a folder not loaded yet: one array, so that the selector gives the same value until the folder is loaded. */
const NO_FILES: IFile[] = [];

const WorkspaceFileListScreen = withSession<StaticScreenProps<IWorkspaceFileListScreenNavigationParams | undefined>>(function ({
  route,
  session,
}) {
  const navigation = useNavigation<StackNavigation>();
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, unknown, AnyAction>>();
  const { openCarousel } = useOpenMedia();
  const { filter, parentId } = route.params ?? WORKSPACE_ROOT_PARAMS;
  const files = useSelector((state: IGlobalState) => getState(state).directories.data[parentId]) ?? NO_FILES;
  const folderTree = useSelector((state: IGlobalState) => getState(state).folderTree.data);
  const [selectedFiles, setSelectedFiles] = React.useState<string[]>([]);
  const [isUploading, setUploading] = React.useState(false);
  const isSelectionActive = selectedFiles.length > 0;

  // Each folder is loaded when its screen is shown, even if the store already has its files
  const [loadingState, setLoadingState] = React.useState(AsyncPagedLoadingState.PRISTINE);
  const loadingRef = React.useRef(loadingState);
  loadingRef.current = loadingState;
  // /!\ Need to use Ref of the state because of hooks Closure issue. @see https://stackoverflow.com/a/56554056/6111343

  const fetchList = React.useCallback(
    async (id: string = parentId, shouldRefreshFolderList?: boolean, listFilter: Filter = filter) => {
      await dispatch(fetchWorkspaceFilesAction(session, listFilter, id));
      if (!folderTree.length || shouldRefreshFolderList) {
        await dispatch(listWorkspaceFoldersAction(session));
      }
    },
    [dispatch, filter, folderTree.length, parentId, session],
  );

  /**
   * Loads the files again after an action (`listFilter`: the filter of the folder, the one of this screen by default). If it fails, the
   * list stays as it is: the user can pull to refresh.
   */
  const refreshAfterAction = React.useCallback(
    (id?: string, shouldRefreshFolderList?: boolean, listFilter?: Filter) =>
      fetchList(id, shouldRefreshFolderList, listFilter).catch(e => console.error('[Workspace] Refresh failed', e)),
    [fetchList],
  );

  const init = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.INIT);
    fetchList()
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
  }, [fetchList]);

  const reload = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.RETRY);
    fetchList()
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
  }, [fetchList]);

  const refresh = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.REFRESH);

    fetchList()
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.REFRESH_FAILED));
  }, [fetchList]);

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (loadingRef.current === AsyncPagedLoadingState.PRISTINE) init();
    });
    return unsubscribe;
  }, [init, navigation]);

  const selectFile = React.useCallback((file: IFile) => {
    setSelectedFiles(selected => (selected.includes(file.id) ? selected.filter(id => id !== file.id) : [...selected, file.id]));
  }, []);

  const onPressFile = React.useCallback(
    (file: IFile) => {
      if (isSelectionActive) {
        return selectFile(file);
      }
      const { id, isFolder, name: title } = file;
      if (isFolder) {
        navigation.isFocused() && navigation.push('workspace', { filter: getFolderFilter(filter, id), parentId: id, title });
      } else {
        const allFiles = files.filter(f => !f.isFolder && f.url !== undefined);
        const mediaList = convertIFileToFileMedia(allFiles);
        const startIndex = allFiles.findIndex(f => f.id === file.id);
        openCarousel({
          media: mediaList,
          startIndex: startIndex >= 0 ? startIndex : 0,
        });
      }
    },
    [files, filter, isSelectionActive, navigation, openCarousel, selectFile],
  );

  const uploadFile = React.useCallback(
    async (fileOrFiles: LocalFile[] | LocalFile) => {
      setUploading(true);

      const localFiles = Array.isArray(fileOrFiles) ? fileOrFiles : [fileOrFiles];

      await uploadToFolder(session, parentId, localFiles);

      setUploading(false);
      await refreshAfterAction();
    },
    [parentId, refreshAfterAction, session],
  );

  const trashFiles = React.useCallback(
    async (ids: string[]) => {
      const done = await tryUserAction(() => trashWorkspaceFiles(session, parentId, ids));
      setSelectedFiles([]);
      if (done) await refreshAfterAction(parentId, true);
    },
    [parentId, refreshAfterAction, session],
  );

  const deleteFiles = React.useCallback(
    async (ids: string[]) => {
      const done = await tryUserAction(() => deleteWorkspaceFiles(session, parentId, ids));
      setSelectedFiles([]);
      if (done) await refreshAfterAction(parentId, true);
    },
    [parentId, refreshAfterAction, session],
  );

  const alertPermanentDeletion = React.useCallback(
    (ids: string[]) => {
      Alert.alert(I18n.get('workspace-filelist-deletealert-title'), I18n.get('workspace-filelist-deletealert-message'), [
        { style: 'default', text: I18n.get('common-cancel') },
        {
          onPress: () => deleteFiles(ids),
          style: 'destructive',
          text: I18n.get('common-delete'),
        },
      ]);
    },
    [deleteFiles],
  );

  const restoreSelectedFiles = React.useCallback(async () => {
    const ids = selectedFiles;
    setSelectedFiles([]);
    if (await tryUserAction(() => restoreWorkspaceFiles(session, parentId, ids))) refresh();
  }, [parentId, refresh, selectedFiles, session]);

  const selection = React.useMemo(() => files.filter(file => selectedFiles.includes(file.id)), [files, selectedFiles]);

  // A file that leaves the folder (deleted elsewhere, then refreshed) leaves the selection: the menu only offers what is selected
  React.useEffect(() => {
    setSelectedFiles(selected => {
      const kept = selected.filter(id => files.some(file => file.id === id));
      return kept.length === selected.length ? selected : kept;
    });
  }, [files]);

  /** Copies or moves the selected files, to the folder that the user chooses (modal `workspace/folder-picker`). */
  const copyOrMoveSelection = React.useCallback(
    async (action: 'copy' | 'move') => {
      const destinationId = await navigation.navigateAsync('workspace/folder-picker', {
        action,
        files: selection,
        filter,
        parentId,
      });
      if (destinationId === undefined) return;
      const ids = selection.map(f => f.id);
      setSelectedFiles([]);
      if (action === 'copy') {
        if (await tryUserAction(() => copyWorkspaceFiles(session, parentId, ids, destinationId))) {
          // The destinations are folders of « My documents », whatever the folder of the files
          await refreshAfterAction(destinationId, true, Filter.OWNER);
        }
      } else if (await tryUserAction(() => moveWorkspaceFiles(session, parentId, ids, destinationId))) {
        await Promise.all([refreshAfterAction(destinationId, false, Filter.OWNER), refreshAfterAction(parentId, true)]);
      }
    },
    [filter, navigation, parentId, refreshAfterAction, selection, session],
  );

  /** Creates a folder, with the name that the user gives (modal `workspace/name-prompt`). */
  const createFolder = React.useCallback(async () => {
    const name = await navigation.navigateAsync('workspace/name-prompt', { action: 'createFolder' });
    if (name === undefined) return;
    setSelectedFiles([]);
    if (await tryUserAction(() => createWorkspaceFolder(session, name, parentId))) await refreshAfterAction(parentId, true);
  }, [navigation, parentId, refreshAfterAction, session]);

  /** Renames the selected file, with the name that the user gives (modal `workspace/name-prompt`). */
  const renameSelection = React.useCallback(async () => {
    if (selection.length !== 1) return;
    const [file] = selection;
    const name = await navigation.navigateAsync('workspace/name-prompt', { action: 'rename', name: file.name });
    if (name === undefined) return;
    setSelectedFiles([]);
    if (await tryUserAction(() => renameWorkspaceFile(session, file, name))) await refreshAfterAction(parentId, true);
  }, [navigation, parentId, refreshAfterAction, selection, session]);

  /** Downloads the selected files, once the user confirms (modal `workspace/download`). */
  const downloadSelection = React.useCallback(async () => {
    if (!(await navigation.navigateAsync('workspace/download', { files: selection }))) return;
    setSelectedFiles([]);
    await tryUserAction(() => downloadWorkspaceFiles(session, selection));
  }, [navigation, selection, session]);

  // The header depends on the selection: set by the screen
  React.useLayoutEffect(() => {
    const getNavBarActions = (): { actionIcon: string; menuActions: MenuAction[] } => {
      if (isSelectionActive) {
        const isFolderSelected = files.filter(file => selectedFiles.includes(file.id)).some(file => file.isFolder);
        const selectionMenuActions: { [entry in SelectionMenuEntry]: () => MenuAction } = {
          copy: () => ({
            action: () => copyOrMoveSelection('copy'),
            icon: { android: 'ic_content_copy', ios: 'square.on.square' },
            testID: 'workspace-filelist-menu-copy',
            title: I18n.get('workspace-filelist-menuaction-copy'),
          }),
          delete: () => ({
            ...deleteAction({
              action: () => (filter === Filter.TRASH ? alertPermanentDeletion(selectedFiles) : trashFiles(selectedFiles)),
            }),
            testID: 'workspace-filelist-menu-delete',
          }),
          download: () => ({
            action: downloadSelection,
            icon: { android: 'ic_download', ios: 'square.and.arrow.down' },
            testID: 'workspace-filelist-menu-download',
            title: I18n.get('workspace-filelist-menuaction-download'),
          }),
          move: () => ({
            action: () => copyOrMoveSelection('move'),
            icon: { android: 'ic_move_to_inbox', ios: 'arrow.up.square' },
            testID: 'workspace-filelist-menu-move',
            title: I18n.get('workspace-filelist-menuaction-move'),
          }),
          rename: () => ({
            action: renameSelection,
            icon: { android: 'ic_pencil', ios: 'pencil' },
            testID: 'workspace-filelist-menu-rename',
            title: I18n.get('workspace-filelist-menuaction-rename'),
          }),
          restore: () => ({
            action: restoreSelectedFiles,
            icon: { android: 'ic_restore', ios: 'arrow.uturn.backward.circle' },
            testID: 'workspace-filelist-menu-restore',
            title: I18n.get('workspace-filelist-menuaction-restore'),
          }),
        };
        const entries = getSelectionMenuEntries({
          filter,
          isFolderSelected,
          os: Platform.OS,
          selectionCount: selectedFiles.length,
        });
        return { actionIcon: 'ui-options', menuActions: entries.map(entry => selectionMenuActions[entry]()) };
      }

      const addMenuActions: { [entry in AddMenuEntry]: () => MenuAction } = {
        camera: () => ({
          ...cameraActionFm('workspace', 'upload', { callback: uploadFile }),
          testID: 'workspace-filelist-menu-camera',
        }),
        createFolder: () => ({
          action: createFolder,
          icon: { android: 'ic_create_new_folder', ios: 'folder.badge.plus' },
          testID: 'workspace-filelist-menu-createfolder',
          title: I18n.get('workspace-filelist-menuaction-createfolder'),
        }),
        document: () => ({
          ...documentActionFm('workspace', 'upload', { callback: uploadFile }),
          testID: 'workspace-filelist-menu-document',
        }),
        gallery: () => ({
          ...galleryActionFm('workspace', 'upload', { callback: uploadFile }),
          testID: 'workspace-filelist-menu-gallery',
        }),
      };
      const entries = getAddMenuEntries(filter, parentId);
      return entries.length
        ? { actionIcon: 'ui-plus', menuActions: entries.map(entry => addMenuActions[entry]()) }
        : { actionIcon: '', menuActions: [] };
    };

    const { actionIcon, menuActions } = getNavBarActions();

    // The number of selected files, in an item after the native back button. Not the title of the back button on iOS:
    // `usePreventRemove` disables the back menu during the selection, so `react-native-screens` sets a custom back item on the
    // previous screen, that it never removes (the number stays after the selection, even on the next screens)
    const selectionCountOptions: NativeStackNavigationOptions = !isSelectionActive
      ? { headerBackVisible: undefined, headerLeft: undefined, unstable_headerLeftItems: undefined }
      : {
          headerBackVisible: true,
          ...headerLeftActions(headerCustom(<BodyBoldText style={styles.navBarCountText}>{selectedFiles.length}</BodyBoldText>)),
        };

    navigation.setOptions({
      ...selectionCountOptions,
      ...headerRightActions(
        ...(menuActions.length
          ? [
              headerMenu({
                icon:
                  actionIcon === 'ui-plus'
                    ? { android: 'ui-plus', ios: { name: 'plus', type: 'sfSymbol' } }
                    : { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
                items: menuActions.map(toHeaderMenuAction),
                // ToDo(workspace-migration): translations of « add » and « options » for screen readers (none in the module yet)
                label: actionIcon === 'ui-plus' ? I18n.get('richeditor-addfiles') : I18n.get('common-edit'),
                testID: 'workspace-filelist-menu',
              }),
            ]
          : []),
      ),
    });
  }, [
    alertPermanentDeletion,
    filter,
    isSelectionActive,
    navigation,
    parentId,
    copyOrMoveSelection,
    createFolder,
    downloadSelection,
    files,
    renameSelection,
    restoreSelectedFiles,
    selectedFiles,
    trashFiles,
    uploadFile,
  ]);

  const emptyScreen = React.useMemo(() => {
    const { image, text, title } = getEmptyScreen(parentId);
    return <EmptyScreen svgImage={image} title={I18n.get(title)} text={I18n.get(text)} />;
  }, [parentId]);

  const renderItem = React.useCallback(
    ({ item }: { item: IFile }) => (
      <WorkspaceFileListItem
        item={item}
        isSelected={selectedFiles.includes(item.id)}
        onPress={onPressFile}
        onLongPress={selectFile}
      />
    ),
    [onPressFile, selectFile, selectedFiles],
  );

  const swipeActions = React.useMemo(() => getSwipeActions(filter), [filter]);

  const itemSwipeActionProps = React.useCallback(
    ({ item }: { item: IFile }): ISwipeActionProps<IFile> => {
      return {
        left: swipeActions.left.map(() => ({
          action: async row => {
            if (selectedFiles.includes(item.key)) {
              selectFile(item);
            }
            tryUserAction(() => restoreWorkspaceFiles(session, parentId, [item.key])).then(async done => {
              if (done) await refreshAfterAction(parentId, true);
            });
            row[item.key]?.closeRow();
          },
          actionIcon: 'ui-unarchive',
          actionText: I18n.get('workspace-filelist-swipeaction-restore'),
          backgroundColor: theme.palette.status.success.regular,
        })),
        right: swipeActions.right.map(() => ({
          action: async row => {
            if (filter === Filter.TRASH) {
              alertPermanentDeletion([item.key]);
            } else {
              trashFiles([item.key]);
            }
            row[item.key]?.closeRow();
          },
          actionIcon: 'ui-trash',
          actionText: I18n.get('workspace-filelist-swipeaction-delete'),
          backgroundColor: theme.palette.status.failure.regular,
        })),
      };
    },
    [alertPermanentDeletion, filter, parentId, refreshAfterAction, selectFile, selectedFiles, session, swipeActions, trashFiles],
  );

  const renderError = () => {
    return (
      <ScrollView refreshControl={<RefreshControl refreshing={loadingState === AsyncPagedLoadingState.RETRY} onRefresh={reload} />}>
        <EmptyContentScreen />
      </ScrollView>
    );
  };

  const renderFileList = () => {
    return (
      <>
        <SwipeableList
          data={files}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={loadingState === AsyncPagedLoadingState.REFRESH} onRefresh={refresh} />}
          ListEmptyComponent={emptyScreen}
          contentContainerStyle={styles.listContainer}
          rightOpenValue={-140}
          leftOpenValue={140}
          swipeActionWidth={140}
          itemSwipeActionProps={itemSwipeActionProps}
        />
        {isUploading ? (
          <View style={styles.uploadIndicatorContainer}>
            <LoadingIndicator />
          </View>
        ) : null}
      </>
    );
  };

  const renderPage = () => {
    switch (loadingState) {
      case AsyncPagedLoadingState.DONE:
      case AsyncPagedLoadingState.REFRESH:
      case AsyncPagedLoadingState.REFRESH_FAILED:
      case AsyncPagedLoadingState.REFRESH_SILENT:
        return renderFileList();
      case AsyncPagedLoadingState.PRISTINE:
      case AsyncPagedLoadingState.INIT:
        return <LoadingIndicator />;
      case AsyncPagedLoadingState.INIT_FAILED:
      case AsyncPagedLoadingState.RETRY:
        return renderError();
    }
  };

  usePreventRemove(isSelectionActive, () => setSelectedFiles([]));

  return renderPage();
});
WorkspaceFileListScreen.displayName = 'WorkspaceFileListScreen';

export default defineScreen({
  options: ({ route }) => ({ title: route.params?.title ?? I18n.get('workspace-filelist-title') }),
  screen: WorkspaceFileListScreen,
});
