/**
 * Imports images of the device (camera or gallery): they are picked as soon as the screen opens, then sent to the workspace (or by the
 * `uploadFile` handler), several at a time, with a status by file (pending, sent, error with its message and a retry).
 * Opened with `navigateAsync('media/file-import', params, handlers)`: gives back the files once the user validates. Leaving discards the
 * files already sent to the workspace, after a confirmation.
 */
import * as React from 'react';
import { ActivityIndicator, Alert, ListRenderItemInfo, Platform, View } from 'react-native';

import { useHeaderHeight } from '@react-navigation/elements';
import { StaticScreenProps } from '@react-navigation/native';
import { Fade, Placeholder, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';

import {
  defineModal,
  headerAction,
  headerCustom,
  headerRightActions,
  type ScreenPromiseParams,
  transparentHeaderOptions,
  useConfirmRemove,
  useNavigation,
  useScreenPromise,
} from '~/app/navigation-new';
import theme from '~/app/theme';
import AlertCard from '~/framework/components/alert';
import IconButton from '~/framework/components/buttons/icon';
import { UI_SIZES } from '~/framework/components/constants';
import FlatList from '~/framework/components/list/flat-list';
import { Svg } from '~/framework/components/picture';
import { CaptionBoldText, SmallText } from '~/framework/components/text';
import { discardUploadedFiles, uploadWorkspaceFile } from '~/framework/modules/workspace/actions';
import { LocalFile } from '~/framework/util/fileHandler/models';
import { FileManager } from '~/framework/util/fileHandler/services/fileManagerService';
import { FileManagerUsecase } from '~/framework/util/fileHandler/types';
import { withSession } from '~/modules/auth/hoc';
import { Image } from '~/modules/media/components';
import { I18n } from '~/util/i18n';

import styles from './styles';
import { type MediaFileImportHandlers, type MediaFileImportParams, type UploadedFile, UploadStatus } from './types';

/** A file of the import, with its status. Mutated in place while it is sent (see `updateFileStatusAndID`). */
interface UploadFile extends UploadedFile {
  localFile: LocalFile;
  error?: string;
}

const FILE_IMPORT_DEFAULT_CONFIG: FileManagerUsecase = {
  allow: ['image'],
  multiple: true,
  sources: ['camera', 'gallery'],
};

/** Files sent at the same time, at most. */
const MAX_PARALLEL_UPLOADS_TASKS = 6;

/** Delay before opening the picker, once the modal is shown. */
const OPEN_PICKER_DELAY = 350;

const formatFileForUpload = (lf: LocalFile): UploadFile => ({
  error: undefined,
  fileUrl: undefined,
  localFile: lf,
  status: UploadStatus.IDLE,
  workspaceID: undefined,
});

const textErrorUploadFile = (error: unknown): string => {
  // Full storage management
  // statusCode = 400 on iOS and code = 'ENOENT' on Android
  const uploadError = error as { response?: { statusCode?: number }; code?: string } | undefined;
  if (uploadError?.response?.statusCode === 400 || uploadError?.code === 'ENOENT') {
    return I18n.get('import-error-filetoolarge');
  } else {
    return I18n.get('import-uploaderror');
  }
};

const PLACEHOLDER_LINE_WIDTHS = [80, 55, 65, 35, 70];

const renderPlaceholder = () => (
  <Placeholder style={styles.placeholder} Animation={Fade}>
    {PLACEHOLDER_LINE_WIDTHS.map(width => (
      <View key={width} style={styles.placeholderRow}>
        <PlaceholderMedia style={styles.placeholderMedia} size={36} />
        <PlaceholderLine style={styles.h22} width={width} />
      </View>
    ))}
  </Placeholder>
);

const renderThumbnail = (file: UploadFile) => {
  if (file.status === UploadStatus.OK)
    return <Image style={styles.addFilesResultsType} source={{ uri: file.localFile._filepathNative }} signed={false} />;
  const failed = file.status === UploadStatus.KO;
  return (
    <View style={[styles.addFilesResultsType, failed ? styles.addFilesResultsTypeFailed : styles.addFilesResultsTypePending]}>
      <Svg
        name={failed ? 'ui-error' : 'ui-image'}
        height={UI_SIZES.elements.icon.small}
        width={UI_SIZES.elements.icon.small}
        fill={failed ? theme.palette.status.failure.regular : theme.palette.grey.black}
      />
    </View>
  );
};

/** While files are sent, instead of the button to validate the import (the theme is read when called, not at import). */
const uploadingIndicator = () =>
  headerCustom(<ActivityIndicator size={UI_SIZES.elements.navbarIconSize} color={theme.palette.grey.black} />);

const MediaFileImportScreen = withSession<
  StaticScreenProps<ScreenPromiseParams<MediaFileImportParams, UploadedFile[], MediaFileImportHandlers>>
>(function ({ route, session }) {
  const navigation = useNavigation();
  const { handlers, resolve } = useScreenPromise(route);
  const { source, uploadParams } = route.params;

  // State that triggers exit the screen without confirmation prompt.
  const [validateImport, setValidateImport] = React.useState(false);

  // Counter of the changes of the files (the files are mutated in place): 0 until the files are picked from the device.
  const [listReady, setListReady] = React.useState(0);

  // The list of files to import and their import status
  const filesRef = React.useRef<UploadFile[]>([]);

  // The bucket of allowed simultaneous uploading processes.
  const uploadingTasksRef = React.useRef<Set<UploadFile>>(new Set());

  const updateFileStatusAndID = React.useCallback(
    ({ error, file, id, status }: { file: UploadFile; status: UploadStatus; id?: string; error?: string }) => {
      file.status = status;
      if (id) file.workspaceID = id;
      if (error) file.error = error;
      setListReady(val => val + 1); // Update view
    },
    [],
  );

  const uploadFile = React.useCallback(
    (file: UploadFile) => {
      if (file.status === UploadStatus.PENDING || file.status === UploadStatus.OK) return;
      uploadingTasksRef.current.add(file);
      updateFileStatusAndID({ file, status: UploadStatus.PENDING });

      const onError = (error: unknown) => {
        console.error(`Import File Upload Failed: ${error}`);
        updateFileStatusAndID({ error: textErrorUploadFile(error), file, status: UploadStatus.KO });
      };
      const onFinally = () => {
        uploadingTasksRef.current.delete(file);
      };

      const customUpload = handlers.uploadFile;
      if (customUpload) {
        customUpload(file.localFile)
          .then(url => {
            file.fileUrl = url;
            updateFileStatusAndID({ file, status: UploadStatus.OK });
          })
          .catch(onError)
          .finally(onFinally);
      } else {
        uploadWorkspaceFile(session, file.localFile, uploadParams)
          .then(resp => {
            updateFileStatusAndID({ file, id: resp.df.id, status: UploadStatus.OK });
          })
          .catch(onError)
          .finally(onFinally);
      }
    },
    [handlers.uploadFile, session, updateFileStatusAndID, uploadParams],
  );

  const uploadFiles = React.useCallback(() => {
    for (const file of filesRef.current) {
      if (uploadingTasksRef.current.size >= MAX_PARALLEL_UPLOADS_TASKS) break;
      if (file.status !== UploadStatus.IDLE) continue;
      uploadFile(file);
    }
  }, [uploadFile]);

  const setFiles = React.useCallback(
    (files: UploadFile[]) => {
      if (files.length === 0) {
        navigation.goBack();
        return;
      }
      filesRef.current = files;
      setListReady(val => val + 1);
      uploadFiles();
    },
    [uploadFiles, navigation],
  );

  const removeAllFiles = React.useCallback(() => {
    const wsIds = filesRef.current.map(f => f.workspaceID).filter(Boolean) as string[];
    if (wsIds.length) {
      discardUploadedFiles(session, wsIds).catch(error => {
        console.error(`Import files removal failed: ${error}`);
      });
    }
  }, [session]);

  useConfirmRemove(filesRef.current.length > 0 && !validateImport, {
    onConfirm: removeAllFiles,
    text: I18n.get('import-back-confirm-text'),
    title: I18n.get('import-back-confirm-title'),
  });

  // The button depends on the files, a state of the screen: set by the screen, as react-navigation advises for such buttons
  React.useLayoutEffect(() => {
    const files = filesRef.current;
    const fileCount = files.length;
    navigation.setOptions({
      ...headerRightActions(
        files.some(upload => upload.status === UploadStatus.PENDING)
          ? uploadingIndicator()
          : headerAction({
              disabled:
                !listReady ||
                (fileCount > 0 &&
                  files.some(
                    f => f.status === UploadStatus.PENDING || f.status === UploadStatus.IDLE || f.status === UploadStatus.KO,
                  )),
              label: I18n.get('import-confirm-button', { count: files.filter(f => f.status === UploadStatus.OK).length }),
              onPress: () => setValidateImport(true),
              testID: 'media-file-import-validate',
            }),
      ),
      title: fileCount === 0 ? I18n.get('import-title_zero') : I18n.get('import-title_other', { count: fileCount }),
    });
  }, [navigation, listReady]);

  // Validated: the confirmation is off from this render, the screen can be left
  React.useEffect(() => {
    if (validateImport) {
      resolve(
        filesRef.current.map(f => ({
          fileUrl: f.fileUrl,
          status: f.status,
          workspaceID: f.workspaceID,
        })),
      );
    }
  }, [validateImport, resolve]);

  React.useEffect(() => {
    if (filesRef.current.length === 0 && listReady) {
      navigation.goBack();
    }
  }, [listReady, navigation]);

  // Refresh remaining tasks everytime a file has been handled.
  React.useEffect(() => {
    if (listReady) {
      uploadFiles();
    }
  }, [listReady, uploadFiles]);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      FileManager.pick(files => setFiles((files as LocalFile[]).map(formatFileForUpload)), {
        source,
        standaloneConfig: FILE_IMPORT_DEFAULT_CONFIG,
      });
    }, OPEN_PICKER_DELAY);
    return () => clearTimeout(timeout);
    // The files are picked once, when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removeFile = React.useCallback(
    (index: number) => {
      if (index >= filesRef.current.length) return;
      Alert.alert(I18n.get('richeditor-showfilesresult-deletefiletitle'), I18n.get('richeditor-showfilesresult-deletefiletext'), [
        {
          onPress: () => {},
          text: I18n.get('common-cancel'),
        },
        {
          onPress: () => {
            const file = filesRef.current[index];
            if (!file.workspaceID) {
              setFiles(filesRef.current.filter((_, i) => i !== index));
            } else {
              discardUploadedFiles(session, [file.workspaceID])
                .then(() => {
                  setFiles(filesRef.current.filter((_, i) => i !== index));
                })
                .catch(error => {
                  console.error(`Rich Editor file removal failed: ${error}`);
                });
            }
          },
          style: 'destructive',
          text: I18n.get('common-delete'),
        },
      ]);
    },
    [session, setFiles],
  );

  // Sends a failed file again: `uploadFile` takes it from `KO`, and sets it `PENDING` itself (it skips a file already `PENDING`).
  const retryFile = React.useCallback(
    (index: number) => {
      uploadFile(filesRef.current[index]);
    },
    [uploadFile],
  );

  const renderItem = React.useCallback(
    ({ index, item }: ListRenderItemInfo<UploadFile>) => (
      <View style={styles.addFilesResultsItem}>
        {renderThumbnail(item)}
        <View style={styles.addFilesResultsFile}>
          <SmallText numberOfLines={1}>{item.localFile.filename}</SmallText>
          {item.status === UploadStatus.KO ? <CaptionBoldText>{item.error}</CaptionBoldText> : null}
        </View>
        {item.status === UploadStatus.OK ? (
          <IconButton icon="ui-success" color={theme.palette.status.success.regular} />
        ) : item.status === UploadStatus.KO ? (
          <IconButton icon="ui-restore" color={theme.palette.status.failure.regular} action={() => retryFile(index)} />
        ) : item.status === UploadStatus.PENDING ? (
          <ActivityIndicator size={UI_SIZES.elements.icon.small} color={theme.palette.primary.regular} />
        ) : null}
        <IconButton icon="ui-close" style={styles.removeButton} color={theme.palette.grey.black} action={() => removeFile(index)} />
      </View>
    ),
    [removeFile, retryFile],
  );

  const headerHeight = useHeaderHeight();

  const listStyle = React.useMemo(
    () => [styles.addFilesResults, { paddingTop: UI_SIZES.spacing.medium + headerHeight }],
    [headerHeight],
  );
  const placeholderStyle = React.useMemo(
    () => ({
      paddingTop: UI_SIZES.spacing.medium + headerHeight,
    }),
    [headerHeight],
  );

  return !listReady ? (
    <View style={placeholderStyle}>{renderPlaceholder()}</View>
  ) : (
    <FlatList
      data={filesRef.current}
      // The files are mutated in place: the counter of their changes renders the rows again
      extraData={listReady}
      contentContainerStyle={listStyle}
      ListHeaderComponent={<AlertCard type="info" text={I18n.get('import-order-by-info')} />}
      ListHeaderComponentStyle={styles.infoBubble}
      alwaysBounceVertical={false}
      renderItem={renderItem}
    />
  );
});
MediaFileImportScreen.displayName = 'MediaFileImportScreen';

export default defineModal({
  options: () => ({
    ...transparentHeaderOptions,
    headerBlurEffect: 'regular',
    ...(Platform.OS === 'android' && { headerStyle: { backgroundColor: theme.ui.background.card?.toString() } }),
    headerTintColor: theme.palette.grey.darkness?.toString(),
    headerTitleStyle: { color: theme.palette.grey.darkness?.toString() },
    title: I18n.get('import-title'),
  }),
  screen: MediaFileImportScreen,
});
