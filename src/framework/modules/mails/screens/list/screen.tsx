import * as React from 'react';
import {
  Alert,
  BackHandler,
  FlatList,
  FlatListProps,
  ListRenderItemInfo,
  Platform,
  ScrollViewProps,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useHeaderHeight } from '@react-navigation/elements';
import { type ParamListBase, type StaticScreenProps, useFocusEffect } from '@react-navigation/native';
import { FlatList as GHFlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SwipeListViewRef } from 'react-native-swipe-list-view';
import { connect } from 'react-redux';

import {
  defaultHeaderTitleOptions,
  defineScreen,
  headerAction,
  headerCustom,
  headerLeftActions,
  headerMenu,
  headerRightActions,
  headerTitleCustom,
  type RootNavigation,
  useNavigation,
  useTabBarReplacement,
} from '~/app/navigation-new';
import type { IGlobalState } from '~/app/store';
import theme from '~/app/theme';
import TertiaryButton from '~/framework/components/buttons/tertiary';
import { Checkbox } from '~/framework/components/checkbox';
import { UI_SIZES, UI_STYLES } from '~/framework/components/constants';
import { EmptyScreen } from '~/framework/components/empty-screens';
import SearchInput from '~/framework/components/inputs/search';
import { deleteAction } from '~/framework/components/menus/actions';
import BottomSheetModal, { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import Separator from '~/framework/components/separator';
import SwipeableList, { ISwipeAction, ISwipeActionProps } from '~/framework/components/swipeableList';
import { BodyBoldText, BodyText } from '~/framework/components/text';
import toast from '~/framework/components/toast';
import { Toggle } from '~/framework/components/toggle';
import { ContentLoader } from '~/framework/hooks/loader';
import MailsFolderItem from '~/framework/modules/mails/components/folder-item';
import stylesFolders from '~/framework/modules/mails/components/folder-item/styles';
import MailsInputBottomSheet from '~/framework/modules/mails/components/input-bottom-sheet';
import MailsMailPreview from '~/framework/modules/mails/components/mail-preview';
import MailsMoveBottomSheet from '~/framework/modules/mails/components/move-bottom-sheet';
import { MailsPlaceholderList, MailsPlaceholderLittleList } from '~/framework/modules/mails/components/placeholder/list';
import { toHeaderMenuAction } from '~/framework/modules/mails/header';
import {
  IMailsFolder,
  IMailsMailPreview,
  MailsDefaultFolders,
  MailsFolderInfo,
  MailsListTypeModal,
  MailsMailStatePreview,
} from '~/framework/modules/mails/model';
import { getMailCarbonioRight } from '~/framework/modules/mails/rights';
import { mailsService } from '~/framework/modules/mails/service';
import { defaultUserIdCarbonio } from '~/framework/modules/mails/service/api/carbonio';
import { readLastCallTimestamp, reloadVisibles } from '~/framework/modules/mails/storage';
import { flattenFolders, isServiceMethodAvailable, mailsDefaultFoldersInfos } from '~/framework/modules/mails/util';
import { HTTPError } from '~/framework/util/transport/error';
import { withSession } from '~/modules/auth/hoc';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

import styles, { bottomSheetTopMargin } from './styles';
import type { MailsListScreenNavParams } from './types';

const PAGE_SIZE = 25;
const TIMEOUT_DURATION = 300;

type MailWithKey = IMailsMailPreview & { key: string };

type MailsListScreenContainerProps = StaticScreenProps<MailsListScreenNavParams | undefined> & { session: AuthActiveAccount };

const MailsListScreenContainer = ({ route, session }: MailsListScreenContainerProps) => {
  const bottomSheetModalRef = React.useRef<BottomSheetModalMethods>(null);
  const swipeableListRef = React.useRef<SwipeListViewRef>(null);
  const listRef = React.useRef<FlatList<MailWithKey>>(null);
  const searchInputRef = React.useRef<TextInput>(null);

  // allows us to track the tab when we leave it
  const mailsTabKeyRef = React.useRef<string | undefined>(undefined);
  const shouldResetToInboxRef = React.useRef<boolean>(false);
  const navigation = useNavigation<RootNavigation>();

  const [selectedFolder, setSelectedFolder] = React.useState<MailsDefaultFolders | MailsFolderInfo>(MailsDefaultFolders.INBOX);
  const [typeModal, setTypeModal] = React.useState<MailsListTypeModal | undefined>(undefined);
  const [pageNb, setPageNb] = React.useState<number>(0);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isLoadingNextPage, setIsLoadingNextPage] = React.useState<boolean>(false);
  const [hasNextMails, setHasNextMails] = React.useState<boolean>(true);
  const [mails, setMails] = React.useState<IMailsMailPreview[]>([]);
  const [folders, setFolders] = React.useState<IMailsFolder[]>([]);
  const [folderCounts, setFolderCounts] = React.useState<Record<MailsDefaultFolders, number>>();
  const [isSubfolder, setIsSubfolder] = React.useState<boolean>(false);
  const [idParentFolder, setIdParentFolder] = React.useState<string | undefined>(undefined);
  const [isLoadingCreateNewFolder, setIsLoadingCreateNewFolder] = React.useState<boolean>(false);
  const [onErrorCreateFolder, setOnErrorCreateFolder] = React.useState<boolean>(false);
  const [isSelectionMode, setIsSelectionMode] = React.useState<boolean>(false);
  const [isSearchMode, setIsSearchMode] = React.useState<boolean>(false);
  const [selectedMails, setSelectedMails] = React.useState<string[]>([]);

  const [search, setSearch] = React.useState<string>('');
  const [isDeletingFolder, setIsDeletingFolder] = React.useState<boolean>(false);
  const mailsRef = React.useRef<IMailsMailPreview[]>(mails);
  mailsRef.current = mails;
  const hasOpenSwipeRowRef = React.useRef(false);
  const onOpenRowsChange = React.useCallback((hasOpenRows: boolean) => {
    hasOpenSwipeRowRef.current = hasOpenRows;
  }, []);
  const closeOpenSwipeRows = React.useCallback(() => {
    swipeableListRef.current?.closeAllOpenRows?.();
    hasOpenSwipeRowRef.current = false;
  }, []);
  const mailsWithKey = React.useMemo<MailWithKey[]>(() => mails.map(mail => ({ ...mail, key: mail.id })), [mails]);

  const isContentLoading = React.useMemo(() => isDeletingFolder || isLoading, [isDeletingFolder, isLoading]);

  const currentUserId = getMailCarbonioRight(session) ? defaultUserIdCarbonio(session) : session.user.id;

  const loadMails = React.useCallback(
    async (folder: MailsDefaultFolders | MailsFolderInfo, searchValue?: string) => {
      try {
        setIsLoading(true);
        setPageNb(0);
        if (!hasNextMails) setHasNextMails(true);
        const folderId = typeof folder === 'object' ? folder.id : (folder as string);
        const mailsData = await mailsService.mails.get({
          folderId,
          pageNb: 0,
          pageSize: PAGE_SIZE,
          search: searchValue ?? '',
        });
        setMails(mailsData);
        setIsLoading(false);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    },
    [hasNextMails],
  );

  const loadNextMails = React.useCallback(async () => {
    try {
      if (mails.length < PAGE_SIZE * (pageNb + 1) || !hasNextMails) return;
      setIsLoadingNextPage(true);
      const folderId = typeof selectedFolder === 'object' ? selectedFolder.id : selectedFolder;
      const mailsData = await mailsService.mails.get({ folderId, pageNb: pageNb + 1, pageSize: PAGE_SIZE, search });
      if (mailsData.length === 0) return setHasNextMails(false);
      setMails([...mails, ...mailsData]);
      setPageNb(pageNb + 1);
    } catch (e) {
      console.error(e);
      toast.showError();
    } finally {
      setIsLoadingNextPage(false);
    }
  }, [mails, pageNb, hasNextMails, selectedFolder, search]);

  const loadFolders = React.useCallback(async () => {
    try {
      if (!isServiceMethodAvailable(mailsService.folders.get)) {
        return;
      }
      const foldersData = await mailsService.folders.get({ depth: 2 });
      const flattenedFolders = flattenFolders(foldersData);
      setFolders(flattenedFolders);

      const counts: Record<string, number> = {};
      for (const folder of Object.values(MailsDefaultFolders)) {
        try {
          if (folder === MailsDefaultFolders.OUTBOX || folder === MailsDefaultFolders.TRASH) {
            counts[folder] = 0;
          } else {
            if (isServiceMethodAvailable(mailsService.folder.count)) {
              const countData = await mailsService.folder.count({
                folderId: folder,
                unread: folder === MailsDefaultFolders.DRAFTS ? false : true,
              });
              counts[folder] = countData.count;
            }
          }
        } catch (e) {
          console.error(`Failed to fetch count for folder: ${folder}`, e);
        }
      }
      setFolderCounts(counts);
    } catch (e) {
      console.error(e);
    }
  }, [setFolders, setFolderCounts]);

  const loadData = React.useCallback(async () => {
    try {
      await Promise.all([loadMails(selectedFolder, search), loadFolders()]);
    } catch (e) {
      console.error(e);
    }
  }, [loadMails, selectedFolder, search, loadFolders]);

  const closeBottomSheet = React.useCallback(() => {
    bottomSheetModalRef.current?.dismiss();
  }, []);

  const onBottomSheetDismissed = React.useCallback(() => {
    requestAnimationFrame(() => {
      if (typeModal) setTypeModal(undefined);
      if (isSubfolder) setIsSubfolder(false);
      if (idParentFolder) setIdParentFolder(undefined);
      if (onErrorCreateFolder) setOnErrorCreateFolder(false);
    });
  }, [typeModal, isSubfolder, idParentFolder, onErrorCreateFolder]);

  const switchFolder = React.useCallback(
    async (folder: MailsDefaultFolders | MailsFolderInfo, needCloseBottomSheet: boolean) => {
      try {
        setSelectedFolder(folder);
        needCloseBottomSheet && closeBottomSheet();
        await loadMails(folder);
        listRef.current?.scrollToOffset({ offset: 0 });
      } catch (e) {
        console.error(e);
      }
    },
    [loadMails, closeBottomSheet],
  );

  const onPressItem = React.useCallback(
    (id: string, unread: boolean, state: MailsMailStatePreview) => {
      if (hasOpenSwipeRowRef.current) {
        closeOpenSwipeRows();
        return;
      }

      closeOpenSwipeRows();
      const navigateDetails = () => navigation.navigate('mails/details', { folders, fromFolder: selectedFolder, id });
      if (state === MailsMailStatePreview.DRAFT && selectedFolder !== MailsDefaultFolders.TRASH) {
        setTimeout(() => navigation.navigate('mails/edit', { draftId: id, fromFolder: selectedFolder }), 160);
        return;
      }
      if (unread) setMails(prevMails => prevMails.map(mail => (mail.id === id ? { ...mail, unread: false } : mail)));
      setTimeout(navigateDetails, 160);
    },
    [selectedFolder, navigation, setMails, folders, closeOpenSwipeRows],
  );

  const onToggleSubfolders = React.useCallback(() => {
    setIsSubfolder(!isSubfolder);
    setIdParentFolder(undefined);
  }, [isSubfolder, setIsSubfolder, setIdParentFolder]);

  const onActionMultiple = React.useCallback(
    async (action: () => Promise<void>) => {
      try {
        await action();
        setSelectedMails([]);
        setIsSelectionMode(false);
      } catch (e) {
        console.error(e);
      }
    },
    [setSelectedMails, setIsSelectionMode],
  );

  const handleMailAction = React.useCallback(
    async ({
      action,
      idsToRemove,
      successMessage,
      updateMails,
    }: {
      action: () => Promise<void>;
      idsToRemove?: string[];
      successMessage: string;
      updateMails?: () => void;
    }) => {
      try {
        await action();
        if (idsToRemove?.length && Platform.OS === 'android') {
          const filtered = mailsRef.current.filter(mail => !idsToRemove.includes(mail.id));

          setTimeout(() => {
            setMails([]);
            setMails(filtered);
            loadFolders();
            toast.showSuccess(I18n.get(successMessage));
          }, 50);
        } else {
          if (updateMails) updateMails();
          loadFolders();
          toast.showSuccess(I18n.get(successMessage));
        }
      } catch (e) {
        console.error(e);
        toast.showError();
      }
    },
    [loadFolders],
  );

  const onMove = React.useCallback(
    async (ids: string[], folderId: string) => {
      const moveToFolder = mailsService.mail.moveToFolder;
      if (!isServiceMethodAvailable(moveToFolder)) {
        toast.showError();
        return;
      }
      bottomSheetModalRef.current?.dismiss();
      await handleMailAction({
        action: () => moveToFolder({ folderId }, { ids }),
        idsToRemove: ids,
        successMessage: 'mails-toastsuccessmove',
        updateMails: () => setMails(prevMails => prevMails.filter(mail => !ids.includes(mail.id))),
      });
    },
    [handleMailAction],
  );

  const handleFolderOperation = React.useCallback(
    async (operation: 'create' | 'rename', valueFolderName: string, successMessage: string) => {
      try {
        if (onErrorCreateFolder) setOnErrorCreateFolder(false);
        setIsLoadingCreateNewFolder(true);

        if (operation === 'create') {
          if (!isServiceMethodAvailable(mailsService.folder.create)) {
            toast.showError();
            return;
          }
          const dataNewFolder = await mailsService.folder.create({
            name: valueFolderName,
            parentId: idParentFolder ?? '',
          });
          if (!isSelectionMode) switchFolder({ id: dataNewFolder, name: valueFolderName }, true);
          else {
            await onActionMultiple(async () => {
              if (isServiceMethodAvailable(mailsService.mail.moveToFolder)) {
                await onMove(selectedMails, dataNewFolder);
              }
            });
          }
        } else if (operation === 'rename') {
          if (!isServiceMethodAvailable(mailsService.folder.rename)) {
            toast.showError();
            return;
          }
          await mailsService.folder.rename({ id: (selectedFolder as MailsFolderInfo).id }, { name: valueFolderName });
          setSelectedFolder({
            id: (selectedFolder as MailsFolderInfo).id,
            name: valueFolderName,
          });
        }

        requestAnimationFrame(() => {
          loadFolders();
          closeBottomSheet();
          toast.showSuccess(successMessage);
        });
      } catch (e) {
        const error = e instanceof HTTPError ? await e.json() : e;
        // Carbonio surfaces a duplicate name as an HTTP error whose JSON body is the raw SOAP
        // envelope (Body.Fault.Detail.Error.Code); Classic surfaces it as a flat `{error}` body.
        const carbonioFaultCode = error?.Body?.Fault?.Detail?.Error?.Code ?? error?.code;
        if (carbonioFaultCode === 'mail.ALREADY_EXISTS' || error?.error === 'conversation.error.duplicate.folder') {
          setOnErrorCreateFolder(true);
          return;
        }
        if (error instanceof Error) {
          toast.showError();
          return;
        }
      } finally {
        setIsLoadingCreateNewFolder(false);
      }
    },
    [
      onErrorCreateFolder,
      idParentFolder,
      isSelectionMode,
      switchFolder,
      onActionMultiple,
      onMove,
      selectedMails,
      selectedFolder,
      loadFolders,
      closeBottomSheet,
    ],
  );

  const onCreateFolderAction = React.useCallback(
    (valueFolderName: string) => {
      return handleFolderOperation('create', valueFolderName, I18n.get('mails-list-newfoldersuccess', { name: valueFolderName }));
    },
    [handleFolderOperation],
  );

  const onRenameFolderAction = React.useCallback(
    (valueFolderName: string) => {
      return handleFolderOperation('rename', valueFolderName, I18n.get('mails-list-renamefoldersuccess'));
    },
    [handleFolderOperation],
  );

  const onRenameFolder = React.useCallback(() => {
    setTypeModal(MailsListTypeModal.RENAME);
    bottomSheetModalRef.current?.present();
  }, []);

  const onActiveSearchMode = React.useCallback(() => {
    setIsSearchMode(true);
  }, []);

  const onDisabledSearchMode = React.useCallback(() => {
    setIsSearchMode(false);
    setSearch('');
    setTimeout(() => {
      loadMails(selectedFolder, '');
    }, TIMEOUT_DURATION);
  }, [loadMails, selectedFolder]);

  const onActiveSelectMode = React.useCallback(
    (mailId?: string) => {
      if (hasOpenSwipeRowRef.current) {
        closeOpenSwipeRows();
      }
      if (mailId) setSelectedMails([mailId]);
      setIsSelectionMode(true);
    },
    [closeOpenSwipeRows],
  );

  const onDisableSelectMode = React.useCallback(() => {
    if (hasOpenSwipeRowRef.current) {
      closeOpenSwipeRows();
    }
    setIsSelectionMode(false);
    if (selectedMails.length) setSelectedMails([]);
  }, [closeOpenSwipeRows, selectedMails]);

  const onConfigureSignature = React.useCallback(async () => {
    navigation.navigate('mails/signature');
  }, [navigation]);

  const onDeleteFolder = React.useCallback(() => {
    const deleteFolder = mailsService.folder.delete;
    if (!isServiceMethodAvailable(deleteFolder)) {
      toast.showError();
      return;
    }
    Alert.alert(I18n.get('mails-list-deletefolder'), I18n.get('mails-list-deletefoldertext'), [
      {
        style: 'default',
        text: I18n.get('common-cancel'),
      },
      {
        onPress: async () => {
          try {
            setIsDeletingFolder(true);
            await deleteFolder({ id: (selectedFolder as MailsFolderInfo).id });
            switchFolder(MailsDefaultFolders.INBOX, false);
            loadFolders();
            toast.showSuccess(I18n.get('mails-list-toastsuccessdeletefolder'));
          } catch (e) {
            console.error(e);
            toast.showError();
          } finally {
            setIsDeletingFolder(false);
          }
        },
        style: 'destructive',
        text: I18n.get('common-delete'),
      },
    ]);
  }, [loadFolders, selectedFolder, switchFolder]);

  const onDelete = React.useCallback(
    async (ids: string[], permanently?: boolean) => {
      const deleteMethod = permanently ? mailsService.mail.delete : mailsService.mail.moveToTrash;
      if (!isServiceMethodAvailable(deleteMethod)) {
        toast.showError();
        return;
      }
      await handleMailAction({
        action: () => deleteMethod({ ids }),
        idsToRemove: ids,
        successMessage: permanently ? 'mails-toastsuccessdelete' : 'mails-toastsuccesstrash',
        updateMails: () => setMails(prevMails => prevMails.filter(mail => !ids.includes(mail.id))),
      });
    },
    [handleMailAction],
  );

  const onToggleUnread = React.useCallback(
    async (ids: string[], unread: boolean) => {
      if (!isServiceMethodAvailable(mailsService.mail.toggleUnread)) {
        toast.showError();
        return;
      }
      await handleMailAction({
        action: () => mailsService.mail.toggleUnread({ ids, unread: !unread }),
        successMessage: unread ? 'mails-toastsuccessread' : 'mails-toastsuccessunread',
        updateMails: () =>
          setMails(prevMails => prevMails.map(mail => (ids.includes(mail.id) ? { ...mail, unread: !unread } : mail))),
      });
    },
    [handleMailAction],
  );

  const onRestore = React.useCallback(
    async (ids: string[]) => {
      const restore = mailsService.mail.restore;
      if (!isServiceMethodAvailable(restore)) {
        toast.showError();
        return;
      }
      await handleMailAction({
        action: () => restore({ ids }),
        idsToRemove: ids,
        successMessage: 'mails-toastsuccessrestore',
        updateMails: () => setMails(prevMails => prevMails.filter(mail => !ids.includes(mail.id))),
      });
    },
    [handleMailAction],
  );

  const onRemoveFromFolder = React.useCallback(
    async (ids: string[]) => {
      if (!isServiceMethodAvailable(mailsService.mail.removeFromFolder)) {
        toast.showError();
        return;
      }
      await handleMailAction({
        action: () => mailsService.mail.removeFromFolder({ ids }),
        idsToRemove: ids,
        successMessage: 'mails-toastsuccessremovefromfolder',
        updateMails: () => setMails(prevMails => prevMails.filter(mail => !ids.includes(mail.id))),
      });
    },
    [handleMailAction],
  );

  const onSelectMail = React.useCallback((id: string) => {
    setSelectedMails(oldSelected =>
      oldSelected.includes(id) ? oldSelected.filter(mailId => mailId !== id) : [...oldSelected, id],
    );
  }, []);

  const onSelectAll = React.useCallback(() => {
    if (selectedMails.length === mails.length) setSelectedMails([]);
    else setSelectedMails(mails.map(mail => mail.id));
  }, [mails, selectedMails]);

  const allPopupActionsMenu = React.useMemo(() => {
    const actions = [
      {
        action: onActiveSelectMode,
        icon: {
          android: 'ic_check',
          ios: 'checkmark',
        },
        testID: 'mails-list-menu-select',
        title: I18n.get('mails-list-select'),
      },
      {
        action: onActiveSearchMode,
        icon: {
          android: 'ic_signature',
          ios: 'magnifyingglass',
        },
        testID: 'mails-list-menu-search',
        title: I18n.get('common-search'),
      },
    ];

    if (isServiceMethodAvailable(mailsService.signature?.get)) {
      actions.push({
        action: onConfigureSignature,
        icon: {
          android: 'ic_signature',
          ios: 'scribble',
        },
        testID: 'mails-list-menu-signature',
        title: I18n.get('mails-list-configuresignature'),
      });
    }

    if (isServiceMethodAvailable(mailsService.folder.rename) && typeof selectedFolder === 'object') {
      actions.push({
        action: onRenameFolder,
        icon: {
          android: 'ic_pencil',
          ios: 'pencil',
        },
        testID: 'mails-list-menu-renamefolder',
        title: I18n.get('mails-list-renamefolder'),
      });
    }

    if (isServiceMethodAvailable(mailsService.folder.delete) && typeof selectedFolder === 'object') {
      actions.push({
        ...deleteAction({
          action: onDeleteFolder,
          title: I18n.get('mails-list-deletefolder'),
        }),
        testID: 'mails-list-menu-deletefolder',
      });
    }

    return actions;
  }, [selectedFolder, onActiveSelectMode, onActiveSearchMode, onConfigureSignature, onRenameFolder, onDeleteFolder]);

  const handleHardwareBack = React.useCallback(() => {
    if (isSelectionMode) onDisableSelectMode();
    if (isSearchMode) onDisabledSearchMode();
    setTimeout(() => {
      navigation.goBack();
    }, 200);
    return true;
  }, [isSearchMode, isSelectionMode, navigation, onDisableSelectMode, onDisabledSearchMode]);

  useFocusEffect(
    React.useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', handleHardwareBack);
      return () => {
        backHandler.remove();
      };
    }, [handleHardwareBack]),
  );

  useFocusEffect(
    React.useCallback(() => {
      closeOpenSwipeRows();

      return () => {
        closeOpenSwipeRows();
      };
    }, [closeOpenSwipeRows]),
  );

  React.useEffect(() => {
    const lastCall = readLastCallTimestamp();
    const now = Date.now();
    //reload visibles if last call was more than 1 hour ago or never called
    if (now - lastCall > 3600_000 || lastCall === 0) reloadVisibles();
  }, []);

  // Read by the header of the search mode, which is not built again when they change
  const searchRef = React.useRef(search);
  searchRef.current = search;
  const loadMailsRef = React.useRef(loadMails);
  loadMailsRef.current = loadMails;
  const { width: windowWidth } = useWindowDimensions();

  // The header, in one place (the title included: two effects could apply in any order). A layout effect: the header changes in the
  // same frame as the mode. In selection and search modes, the header stays (same height: the list is not laid out again), only its
  // items change (decisions 13 and 14 of the sheet). The selection mode comes first: a long press selects a mail while searching.
  React.useLayoutEffect(() => {
    if (isSelectionMode) {
      const allSelected = mails.length === selectedMails.length;
      const partlySelected = selectedMails.length > 0 && !allSelected;
      navigation.setOptions({
        // The number of selected mails is in the item on the left, which is wide: no title
        title: '',
        ...defaultHeaderTitleOptions,
        ...headerLeftActions(
          headerCustom(
            <TouchableOpacity
              accessibilityRole="checkbox"
              accessibilityState={{ checked: partlySelected ? 'mixed' : allSelected }}
              onPress={onSelectAll}
              style={styles.selectionHeader}
              testID="mails-list-selectall">
              <Checkbox onPress={onSelectAll} checked={allSelected} partialyChecked={partlySelected} />
              <BodyBoldText>{`(${selectedMails.length}) ${I18n.get('mails-list-selectall')}`}</BodyBoldText>
            </TouchableOpacity>,
            // A checkbox and its label, not a button: without the shared background of the items (iOS 26)
            { ios: { hidesSharedBackground: true } },
          ),
        ),
        ...headerRightActions(
          headerAction({ label: I18n.get('common-cancel'), onPress: onDisableSelectMode, testID: 'mails-list-selection-cancel' }),
        ),
      });
      return;
    }
    if (isSearchMode) {
      navigation.setOptions({
        // The field and its button in place of the title, as wide as the header (a view of React takes the width of its content).
        // Not an item: iOS 26 folds an item too wide for the bar into its overflow menu (« … »).
        ...headerTitleCustom(
          <View style={[styles.searchHeader, { width: windowWidth - 2 * UI_SIZES.elements.navbarMargin }]}>
            <SearchInput
              // The text is kept by the field: the header is not built again at each key
              autoFocus
              ref={searchInputRef}
              value={searchRef.current}
              onChangeText={setSearch}
              onSubmitEditing={({ nativeEvent }) => loadMailsRef.current(selectedFolder, nativeEvent.text)}
              onClear={() => loadMailsRef.current(selectedFolder, '')}
              testID="mails-list-search-input"
            />
            <TertiaryButton text={I18n.get('common-cancel')} action={onDisabledSearchMode} testID="mails-list-search-cancel" />
          </View>,
        ),
        // No item on either side, for the width of the field (Android: no spacer to center a title either)
        ...headerLeftActions(),
        ...headerRightActions(),
      });
      return;
    }
    const menuActions =
      typeof selectedFolder === 'object' && selectedFolder.id ? allPopupActionsMenu : allPopupActionsMenu.slice(0, 3);
    navigation.setOptions({
      ...defaultHeaderTitleOptions,
      title: I18n.get(
        typeof selectedFolder !== 'object'
          ? mailsDefaultFoldersInfos[selectedFolder as MailsDefaultFolders].title
          : selectedFolder.name,
      ),
      ...headerLeftActions(
        headerAction({
          disabled: isContentLoading,
          icon: { android: 'ui-burgerMenu', ios: { name: 'line.3.horizontal', type: 'sfSymbol' } },
          // ToDo(mails-migration): a translation of « folders » for screen readers (none in the module yet): the folder shown, meanwhile
          label: I18n.get(
            typeof selectedFolder !== 'object'
              ? mailsDefaultFoldersInfos[selectedFolder as MailsDefaultFolders].title
              : selectedFolder.name,
          ),
          onPress: () => {
            bottomSheetModalRef.current?.present();
          },
          testID: 'mails-header-folders',
        }),
      ),
      ...headerRightActions(
        headerAction({
          disabled: isContentLoading,
          icon: { android: 'ui-edit', ios: { name: 'square.and.pencil', type: 'sfSymbol' } },
          // ToDo(mails-migration): a key of the module for « new message » (this one is of the former `conversation`)
          label: I18n.get('conversation-newmail-newmessage'),
          onPress: () => navigation.navigate('mails/edit', { fromFolder: selectedFolder }),
          testID: 'mails-header-new',
        }),
        headerMenu({
          disabled: isContentLoading,
          icon: { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
          items: menuActions.map(toHeaderMenuAction),
          label: I18n.get('common-edit'),
          testID: 'mails-list-menu',
        }),
      ),
    });
  }, [
    allPopupActionsMenu,
    isContentLoading,
    isSearchMode,
    isSelectionMode,
    mails.length,
    navigation,
    onDisableSelectMode,
    onDisabledSearchMode,
    onSelectAll,
    selectedFolder,
    selectedMails.length,
    windowWidth,
  ]);

  // Leaving the screen (a redirection...) leaves the selection mode, and the tab bar comes back (decisions 2 and 12 of the sheet).
  // Read from a ref: the cleanup of `useFocusEffect` also runs when its callback changes, while the screen is shown.
  const onDisableSelectModeRef = React.useRef(onDisableSelectMode);
  onDisableSelectModeRef.current = onDisableSelectMode;
  useFocusEffect(
    React.useCallback(
      () => () => {
        onDisableSelectModeRef.current();
      },
      [],
    ),
  );

  React.useEffect(() => {
    const parentNavigation = navigation.getParent<BottomTabNavigationProp<ParamListBase>>();
    if (!parentNavigation) return;

    const unsubscribeTabPress = parentNavigation.addListener('tabPress', () => {
      if (navigation.isFocused()) listRef.current?.scrollToOffset({ offset: 0 });
    });

    const checkTabFocus = () => {
      const state = parentNavigation.getState();
      const focusedTabKey = state.routes[state.index]?.key;
      if (navigation.isFocused()) {
        // in mails tab
        mailsTabKeyRef.current = focusedTabKey;
      } else if (mailsTabKeyRef.current !== undefined && focusedTabKey !== mailsTabKeyRef.current) {
        // no longer in mils tab
        shouldResetToInboxRef.current = true;
      }
    };
    checkTabFocus();
    const unsubscribeState = parentNavigation.addListener('state', checkTabFocus);

    return () => {
      unsubscribeTabPress();
      unsubscribeState();
    };
  }, [navigation]);

  useFocusEffect(
    React.useCallback(() => {
      // The home opens without params (« Mes applis », its tab)
      const params = route.params ?? {};
      // reset to MailsDefaultFolders.INBOX if we left the mails tab and came bac
      if (shouldResetToInboxRef.current) {
        shouldResetToInboxRef.current = false;
        setSelectedFolder(MailsDefaultFolders.INBOX);
        setSearch('');
        loadMails(MailsDefaultFolders.INBOX, '');
        loadFolders();
        listRef.current?.scrollToOffset({ offset: 0 });
        if (params.from) navigation.setParams({ from: undefined });
        return;
      }
      if (params.from && (params.reload || params.idMailToRemove || params.idMailToMarkUnread || params.idMailToRecall)) {
        if (params.reload) loadMails(params.from);
        if (params.idMailToRemove) setMails(prevMails => prevMails.filter(mail => mail.id !== params.idMailToRemove));
        if (params.idMailToRecall)
          setMails(prevMails =>
            prevMails.map(mail => (mail.id === params.idMailToRecall ? { ...mail, state: MailsMailStatePreview.RECALL } : mail)),
          );
        if (params.idMailToMarkUnread)
          setMails(prevMails => prevMails.map(mail => (mail.id === params.idMailToMarkUnread ? { ...mail, unread: true } : mail)));
        setSelectedFolder(params.from);
        loadFolders();
      } else {
        loadFolders();
      }
      if (params.from) navigation.setParams({ from: undefined });
    }, [loadFolders, loadMails, navigation, route]),
  );

  const { bottom } = useSafeAreaInsets();

  const renderBottomMode = React.useCallback(() => {
    if (!isSelectionMode) return;

    const moveButton = isServiceMethodAvailable(mailsService.mail.moveToFolder) ? (
      <TertiaryButton
        iconLeft="ui-folderMove"
        disabled={selectedMails.length === 0}
        action={() => {
          setTypeModal(MailsListTypeModal.MOVE);
          bottomSheetModalRef.current?.present();
        }}
      />
    ) : null;

    const actionsByFolder: Record<string, React.ReactNode> = {
      [MailsDefaultFolders.INBOX]: (
        <>
          {isServiceMethodAvailable(mailsService.mail.toggleUnread) && (
            <>
              <TertiaryButton
                iconLeft="ui-mailUnread"
                disabled={
                  selectedMails.length === 0 || selectedMails.every(mailId => mails.find(mail => mail.id === mailId)?.unread)
                }
                action={() => onActionMultiple(() => onToggleUnread(selectedMails, false))}
              />
              <TertiaryButton
                iconLeft="ui-mailRead"
                disabled={
                  selectedMails.length === 0 || selectedMails.every(mailId => !mails.find(mail => mail.id === mailId)?.unread)
                }
                action={() => onActionMultiple(() => onToggleUnread(selectedMails, true))}
              />
            </>
          )}
          {moveButton}
        </>
      ),
      [MailsDefaultFolders.TRASH]: isServiceMethodAvailable(mailsService.mail.restore) ? (
        <TertiaryButton
          iconLeft="ui-restore"
          disabled={selectedMails.length === 0}
          action={() => onActionMultiple(() => onRestore(selectedMails))}
        />
      ) : null,
      [MailsDefaultFolders.OUTBOX]: moveButton,
      [MailsDefaultFolders.DRAFTS]: null,
    };

    const renderActions =
      typeof selectedFolder === 'object' && selectedFolder.name ? (
        <>
          {isServiceMethodAvailable(mailsService.mail.toggleUnread) && (
            <>
              <TertiaryButton
                iconLeft="ui-mailUnread"
                disabled={
                  selectedMails.length === 0 ||
                  selectedMails.every(mailId => mails.find(mail => mail.id === mailId)?.unread) ||
                  selectedMails.some(mailId => mails.find(mail => mail.id === mailId)?.from.id === currentUserId)
                }
                action={() => onActionMultiple(() => onToggleUnread(selectedMails, false))}
              />
              <TertiaryButton
                iconLeft="ui-mailRead"
                disabled={
                  selectedMails.length === 0 ||
                  selectedMails.every(mailId => !mails.find(mail => mail.id === mailId)?.unread) ||
                  selectedMails.some(mailId => mails.find(mail => mail.id === mailId)?.from.id === currentUserId)
                }
                action={() => onActionMultiple(() => onToggleUnread(selectedMails, true))}
              />
            </>
          )}
          {moveButton}
          {isServiceMethodAvailable(mailsService.mail.removeFromFolder) && (
            <TertiaryButton
              iconLeft="ui-deleteFromFolder"
              disabled={selectedMails.length === 0}
              action={() => onActionMultiple(() => onRemoveFromFolder(selectedMails))}
            />
          )}
        </>
      ) : (
        actionsByFolder[selectedFolder as MailsDefaultFolders]
      );

    return (
      <View style={styles.selectModeBottom}>
        {renderActions}
        <TertiaryButton
          iconLeft="ui-delete"
          contentColor={theme.palette.status.failure.regular}
          disabled={selectedMails.length === 0}
          action={() =>
            onActionMultiple(() => onDelete(selectedMails, selectedFolder === MailsDefaultFolders.TRASH ? true : false))
          }
        />
      </View>
    );
  }, [
    isSelectionMode,
    mails,
    onActionMultiple,
    onDelete,
    onRemoveFromFolder,
    onRestore,
    currentUserId,
    onToggleUnread,
    selectedFolder,
    selectedMails,
  ]);

  // In selection mode, the actions replace the tab bar (decision 12 of the sheet)
  const tabBarReplacement = useTabBarReplacement(isSelectionMode, renderBottomMode());

  const renderFolders = React.useCallback(
    (listProps: Pick<FlatListProps<any>, 'style' | 'contentContainerStyle'>) => {
      return (
        <GHFlatList
          data={folders}
          {...listProps}
          ItemSeparatorComponent={FolderSeparator}
          ListHeaderComponent={
            <>
              <View style={styles.defaultFolders}>
                {Object.keys(mailsDefaultFoldersInfos).map(folder => (
                  <MailsFolderItem
                    key={folder}
                    icon={mailsDefaultFoldersInfos[folder].icon}
                    name={I18n.get(mailsDefaultFoldersInfos[folder].title)}
                    selected={selectedFolder === folder}
                    onPress={() => switchFolder(folder as MailsDefaultFolders, true)}
                    nbUnread={folderCounts ? folderCounts[folder] : 0}
                  />
                ))}
              </View>
              <Separator marginHorizontal={UI_SIZES.spacing.small} marginVertical={UI_SIZES.spacing.medium} />
            </>
          }
          ListFooterComponent={
            isServiceMethodAvailable(mailsService.folder.create) ? (
              <TertiaryButton
                style={styles.newFolderButton}
                iconLeft="ui-plus"
                text={I18n.get('mails-list-newfolder')}
                action={() => setTypeModal(MailsListTypeModal.CREATE)}
              />
            ) : null
          }
          renderItem={({ item }) => (
            <MailsFolderItem
              key={item.id}
              icon="ui-folder"
              name={item.name}
              selected={typeof selectedFolder === 'object' && selectedFolder.id === item.id}
              onPress={() => switchFolder({ id: item.id, name: item.name }, true)}
              nbUnread={item.nbUnread}
              depth={item.depth}
            />
          )}
        />
      );
    },
    [folders, selectedFolder, switchFolder, folderCounts],
  );

  const renderCreateNewFolder = React.useCallback(
    (listProps: Pick<FlatListProps<any>, 'style' | 'contentContainerStyle'>) => {
      const onlyParentFolders = folders.filter(folder => folder.depth === 1);
      return (
        <MailsInputBottomSheet
          title={I18n.get('mails-list-newfolder')}
          inputLabel={I18n.get('mails-list-newfolderlabel')}
          inputPlaceholder={I18n.get('mails-list-newfolderplaceholder')}
          onError={onErrorCreateFolder}
          onSend={onCreateFolderAction}
          disabledAction={(isSubfolder && !idParentFolder) || isLoadingCreateNewFolder}
          initialInputValue=""
          {...listProps}>
          {folders.length > 0 ? (
            <>
              <Separator marginVertical={UI_SIZES.spacing.medium} marginHorizontal={UI_SIZES.spacing.small} />
              <View style={styles.selectFolderTitle}>
                <BodyText>{I18n.get('mails-list-newfoldersubtitle')}</BodyText>
                <Toggle checked={isSubfolder} onChange={onToggleSubfolders} />
              </View>
              {isSubfolder ? (
                <GHFlatList
                  data={onlyParentFolders}
                  contentContainerStyle={[stylesFolders.containerFolders]}
                  renderItem={({ item }) => (
                    <MailsFolderItem
                      key={item.id}
                      icon="ui-folder"
                      name={item.name}
                      selected={idParentFolder === item.id}
                      onPress={() => (idParentFolder !== item.id ? setIdParentFolder(item.id) : {})}
                    />
                  )}
                />
              ) : null}
            </>
          ) : null}
        </MailsInputBottomSheet>
      );
    },
    [folders, onErrorCreateFolder, isLoadingCreateNewFolder, isSubfolder, idParentFolder, onCreateFolderAction, onToggleSubfolders],
  );

  const renderRenameFolder = React.useCallback(
    (listProps: Pick<FlatListProps<any>, 'style' | 'contentContainerStyle'>) => {
      return (
        <MailsInputBottomSheet
          title={I18n.get('mails-list-rename')}
          inputLabel={I18n.get('mails-list-renamefolderlabel')}
          inputPlaceholder={I18n.get('mails-list-newfolderplaceholder')}
          onError={onErrorCreateFolder}
          onSend={onRenameFolderAction}
          disabledAction={isLoadingCreateNewFolder}
          initialInputValue={(selectedFolder as MailsFolderInfo).name ?? ''}
          {...listProps}
        />
      );
    },
    [selectedFolder, onRenameFolderAction, isLoadingCreateNewFolder, onErrorCreateFolder],
  );

  const renderMove = React.useCallback(
    (listProps: Pick<FlatListProps<any>, 'style' | 'contentContainerStyle'>) => {
      return (
        <MailsMoveBottomSheet
          onMove={folderId => onActionMultiple(() => onMove(selectedMails, folderId))}
          folders={folders}
          mailFolderId={typeof selectedFolder === 'object' ? selectedFolder.id : null}
          onPressCreateFolderButton={() => setTypeModal(MailsListTypeModal.CREATE)}
          {...listProps}
        />
      );
    },
    [folders, selectedFolder, onActionMultiple, onMove, selectedMails],
  );

  const renderContentBottomSheet = React.useCallback(
    (listProps: Pick<FlatListProps<any>, 'style' | 'contentContainerStyle'>) => {
      switch (typeModal) {
        case MailsListTypeModal.CREATE:
          return renderCreateNewFolder(listProps);
        case MailsListTypeModal.RENAME:
          return renderRenameFolder(listProps);
        case MailsListTypeModal.MOVE:
          return renderMove(listProps);
        default:
          return renderFolders(listProps);
      }
    },
    [typeModal, renderCreateNewFolder, renderRenameFolder, renderMove, renderFolders],
  );

  const headerHeight = useHeaderHeight();

  const renderBottomSheetFolders = React.useCallback(() => {
    const maxHeight = UI_SIZES.screen.height - headerHeight - bottomSheetTopMargin;
    return (
      <BottomSheetModal
        ref={bottomSheetModalRef}
        onDismiss={onBottomSheetDismissed}
        enablePanDownToClose
        enableDynamicSizing
        maxDynamicContentSize={maxHeight}
        gutters={false}
        includeSafeArea={false}
        snapPoints={[maxHeight]}>
        <View style={{ maxHeight: maxHeight - 24 - bottom }}>
          {renderContentBottomSheet({
            contentContainerStyle: { marginHorizontal: UI_SIZES.spacing.medium, paddingBottom: bottom },
            style: UI_STYLES.flexShrink1,
          })}
        </View>
      </BottomSheetModal>
    );
  }, [bottom, headerHeight, onBottomSheetDismissed, renderContentBottomSheet]);

  const renderEmpty = React.useCallback(() => {
    let svgImage = 'empty-conversation';
    let titleKey = 'mails-list-emptytitle';
    let textKey = 'mails-list-emptytext';

    if (isSearchMode && search.length > 0) {
      svgImage = 'empty-search';
      titleKey = 'mails-list-searchnoresultstitle';
      textKey = 'mails-list-searchnoresultstext';
    } else if (selectedFolder === MailsDefaultFolders.TRASH) {
      svgImage = 'empty-trash';
      titleKey = 'mails-list-emptytitletrash';
      textKey = 'mails-list-emptytexttrash';
    }

    return (
      <EmptyScreen
        svgImage={svgImage}
        title={I18n.get(titleKey)}
        textColor={theme.palette.grey.black}
        text={I18n.get(textKey)}
        customStyle={styles.emptyscreen}
      />
    );
  }, [isSearchMode, search.length, selectedFolder]);

  const renderFooter = React.useCallback(() => (isLoadingNextPage ? <MailsPlaceholderLittleList /> : null), [isLoadingNextPage]);

  const renderMailItem = React.useCallback(
    (info: ListRenderItemInfo<{ key: string }>, _rowMap?: unknown) => {
      const mail = info.item as MailWithKey;
      const isSender = currentUserId === mail.from?.id && selectedFolder !== MailsDefaultFolders.INBOX;
      const isTrashed = selectedFolder === MailsDefaultFolders.TRASH;
      return (
        <MailsMailPreview
          data={mail}
          onPress={() => onPressItem(mail.id, mail.unread, mail.state)}
          onLongPress={() => onActiveSelectMode(mail.id)}
          isSender={isSender}
          isSelectMode={isSelectionMode}
          isInPersonalFolder={typeof selectedFolder === 'object'}
          isSelected={selectedMails.includes(mail.id)}
          isTrashed={isTrashed}
          onSelect={onSelectMail}
        />
      );
    },
    [isSelectionMode, onPressItem, onActiveSelectMode, onSelectMail, currentUserId, selectedFolder, selectedMails],
  );

  const listSwipeActions = React.useCallback(
    (info: ListRenderItemInfo<{ key: string }>): ISwipeActionProps<{ key: string }> | null => {
      if (isSelectionMode) return null;

      const mail = info.item as MailWithKey;
      const isSender = currentUserId === mail.from?.id && selectedFolder !== MailsDefaultFolders.INBOX;
      const isDraft = mail.state === MailsMailStatePreview.DRAFT;
      const isTrashed = selectedFolder === MailsDefaultFolders.TRASH;

      const defaultActionProps = {
        actionColor: theme.palette.grey.white,
        actionIconSize: UI_SIZES.elements.icon.default,
        style: styles.swipeAction,
      };

      const getSecondaryAction = (): ISwipeAction<{ key: string }> | null => {
        if (isTrashed) {
          if (!isServiceMethodAvailable(mailsService.mail.restore)) return null;
          return {
            action: row => {
              onRestore([mail.id]);
              row[mail.key]?.closeRow();
            },
            ...defaultActionProps,
            actionIcon: 'ui-restore',
            backgroundColor: theme.palette.status.warning.regular,
          };
        }

        if (isDraft || isSender || !isServiceMethodAvailable(mailsService.mail.toggleUnread)) return null;

        return {
          action: row => {
            onToggleUnread([mail.id], mail.unread);
            row[mail.key]?.closeRow();
          },
          ...defaultActionProps,
          actionIcon: mail.unread ? 'ui-mailRead' : 'ui-mailUnread',
          backgroundColor: theme.palette.status.warning.regular,
        };
      };

      const secondaryAction = getSecondaryAction();

      const swipeDeleteAction: ISwipeAction<{ key: string }> = {
        action: row => {
          onDelete([mail.id], isTrashed);
          row[mail.key]?.closeRow();
        },
        ...defaultActionProps,
        actionIcon: 'ui-delete',
        backgroundColor: theme.palette.status.failure.regular,
      };

      return {
        right: [secondaryAction, swipeDeleteAction].filter((a): a is ISwipeAction<{ key: string }> => !!a),
      };
    },
    [currentUserId, isSelectionMode, selectedFolder, onDelete, onRestore, onToggleUnread],
  );

  const swipeListExtraData = React.useMemo(
    () => ({
      currentUserId,
      isSelectionMode,
      selectedFolderId: typeof selectedFolder === 'object' ? selectedFolder.id : selectedFolder,
    }),
    [currentUserId, isSelectionMode, selectedFolder],
  );

  const keyExtractor = (item: { key: string }) => item.key;

  const renderPlaceholder = React.useCallback(() => <MailsPlaceholderList />, []);

  const renderContent = React.useCallback(
    (refreshControl: ScrollViewProps['refreshControl']) => (
      <>
        {isLoading ? (
          renderPlaceholder()
        ) : (
          <SwipeableList<MailWithKey>
            ref={swipeableListRef}
            listViewRef={listRef}
            data={mailsWithKey}
            extraData={swipeListExtraData}
            renderItem={renderMailItem}
            itemSwipeActionProps={!isSelectionMode ? listSwipeActions : undefined}
            onOpenRowsChange={onOpenRowsChange}
            swipeActionWidth={80}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty()}
            refreshControl={isSelectionMode ? undefined : refreshControl}
            onEndReached={loadNextMails}
            onEndReachedThreshold={0.5}
            keyExtractor={keyExtractor}
            contentContainerStyle={mailsWithKey.length === 0 ? UI_STYLES.flex1 : undefined}
            hiddenItemStyle={UI_STYLES.justifyEnd}
            removeClippedSubviews={false}
          />
        )}
        {tabBarReplacement}
        {renderBottomSheetFolders()}
      </>
    ),
    [
      isLoading,
      renderPlaceholder,
      mailsWithKey,
      swipeListExtraData,
      isSelectionMode,
      renderMailItem,
      listSwipeActions,
      onOpenRowsChange,
      renderFooter,
      renderEmpty,
      loadNextMails,
      tabBarReplacement,
      renderBottomSheetFolders,
    ],
  );

  return <ContentLoader loadContent={loadData} renderContent={renderContent} renderLoading={renderPlaceholder} />;
};

const mapStateToProps = (_state: IGlobalState, { session }: { session: AuthActiveAccount }) => ({ session });

const MailsListScreen = withSession<StaticScreenProps<MailsListScreenNavParams | undefined>>(
  connect(mapStateToProps)(MailsListScreenContainer),
);
MailsListScreen.displayName = 'MailsListScreen';

export default defineScreen({
  // The title of the folder shown is set by the screen
  options: () => ({ title: I18n.get('mails-list-inbox') }),
  screen: MailsListScreen,
});

const FolderSeparator = () => <View style={styles.spacingFolder} />;
