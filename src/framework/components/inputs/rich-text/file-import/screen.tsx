import * as React from 'react';
import { ActivityIndicator, Alert, Platform, View } from 'react-native';

import { useHeaderHeight } from '@react-navigation/elements';
import { Fade, Placeholder, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';

import { I18n } from '~/util/i18n';
import { modalScreenOptions } from '~/app/navigation/util';
import theme from '~/app/theme';
import AlertCard from '~/framework/components/alert';
import IconButton from '~/framework/components/buttons/icon';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import { UploadFile, UploadStatus } from '~/framework/components/inputs/rich-text/form/types';
import FlatList from '~/framework/components/list/flat-list';
import { NavBarAction } from '~/framework/components/navigation';
import { PageView } from '~/framework/components/page';
import { Svg } from '~/framework/components/picture';
import { CaptionBoldText, SmallText } from '~/framework/components/text';
import usePreventBack from '~/framework/hooks/prevent-back';
import { getSession } from '~/framework/modules/auth/redux/reducer';
import workspaceService from '~/framework/modules/workspace/service';
import { LocalFile } from '~/framework/util/fileHandler/models';
import { FileManager } from '~/framework/util/fileHandler/services/fileManagerService';
import { FileManagerUsecase } from '~/framework/util/fileHandler/types';
import { Image } from '~/framework/util/media-deprecated';

import styles from './styles';
import { FileImportScreenProps } from './types';

/**
 * ToDo : PLEASE IS THIS SCREEN DEAD CODE ?
 */

const FILE_IMPORT_DEFAULT_CONFIG: FileManagerUsecase = {
  allow: ['image'],
  multiple: true,
  sources: ['camera', 'gallery'],
};

export const computeNavBar = modalScreenOptions('modal', () => ({
  headerBlurEffect: 'regular',
  headerStyle:
    Platform.OS === 'android'
      ? {
          backgroundColor: theme.ui.background.card.toString(),
        }
      : {},
  headerTintColor: theme.palette.grey.darkness.toString(),
  headerTitleStyle: {
    color: theme.palette.grey.darkness.toString(),
  },
  headerTransparent: true,
  title: I18n.get('import-title'),
}));
const formatFileForUpload = (lf: LocalFile) =>
  ({
    error: undefined,
    fileUrl: undefined as string | undefined,
    localFile: lf,
    status: UploadStatus.IDLE,
    workspaceID: undefined as string | undefined,
  }) as UploadFile;

const textErrorUploadFile: (error) => string = error => {
  // Full storage management
  // statusCode = 400 on iOS and code = 'ENOENT' on Android
  if (error?.response?.statusCode === 400 || error?.code === 'ENOENT') {
    return I18n.get('import-error-filetoolarge');
  } else {
    return I18n.get('import-uploaderror');
  }
};

const renderPlaceholder = () => {
  return (
    <Placeholder style={styles.placeholder} Animation={Fade}>
      <View style={styles.placeholderRow}>
        <PlaceholderMedia style={styles.placeholderMedia} size={36} />
        <PlaceholderLine style={styles.h22} width={80} />
      </View>
      <View style={styles.placeholderRow}>
        <PlaceholderMedia style={styles.placeholderMedia} size={36} />
        <PlaceholderLine style={styles.h22} width={55} />
      </View>
      <View style={styles.placeholderRow}>
        <PlaceholderMedia style={styles.placeholderMedia} size={36} />
        <PlaceholderLine style={styles.h22} width={65} />
      </View>
      <View style={styles.placeholderRow}>
        <PlaceholderMedia style={styles.placeholderMedia} size={36} />
        <PlaceholderLine style={styles.h22} width={35} />
      </View>
      <View style={styles.placeholderRow}>
        <PlaceholderMedia style={styles.placeholderMedia} size={36} />
        <PlaceholderLine style={styles.h22} width={70} />
      </View>
    </Placeholder>
  );
};

export default function FileImportScreen(props: FileImportScreenProps.AllProps) {
  const { navigation, route } = props;
  const session = getSession();

  // State that triggers exit the screen without confirmation prompt.
  const [validateImport, setValidateImport] = React.useState(false);

  // State that indicates the files to upload has been received from the device' storage
  const [listReady, setListReady] = React.useState(0);

  // The list of files to import and their import status
  const filesRef = React.useRef<UploadFile[]>(route.params.files ? route.params.files.map(formatFileForUpload) : []);

  // The bucket of allowed simultaneous uploading processes.
  const uploadingTasksRef = React.useRef<Set<UploadFile>>(new Set());
  const MAX_PARALLEL_UPLOADS_TASKS = 6;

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
    (file: UploadFile, _: number) => {
      if (file.status === UploadStatus.PENDING || file.status === UploadStatus.OK) return;
      if (!session) {
        updateFileStatusAndID({ file, status: UploadStatus.KO });
        return;
      }
      uploadingTasksRef.current.add(file);
      updateFileStatusAndID({ file, status: UploadStatus.PENDING });

      const customUpload = route.params.onUploadFile;
      if (customUpload) {
        customUpload(file.localFile)
          .then(url => {
            file.fileUrl = url;
            updateFileStatusAndID({ file, status: UploadStatus.OK });
          })
          .catch(error => {
            console.error(`Import File Upload Failed: ${error}`);
            updateFileStatusAndID({ error: textErrorUploadFile(error), file, status: UploadStatus.KO });
          })
          .finally(() => {
            uploadingTasksRef.current.delete(file);
          });
      } else {
        workspaceService.file
          .uploadFile(session, file.localFile, route.params.uploadParams)
          .then(resp => {
            updateFileStatusAndID({ file, id: resp.df.id, status: UploadStatus.OK });
          })
          .catch(error => {
            console.error(`Import File Upload Failed: ${error}`);
            updateFileStatusAndID({ error: textErrorUploadFile(error), file, status: UploadStatus.KO });
          })
          .finally(() => {
            uploadingTasksRef.current.delete(file);
          });
      }
    },
    [route.params.onUploadFile, route.params.uploadParams, session, updateFileStatusAndID],
  );

  const uploadFiles = React.useCallback(() => {
    for (let i = 0; i < filesRef.current.length; ++i) {
      if (uploadingTasksRef.current.size >= MAX_PARALLEL_UPLOADS_TASKS) break;
      const file = filesRef.current[i];
      if (file.status !== UploadStatus.IDLE) continue;
      uploadFile(file, i);
    }
  }, [uploadFile]);

  const setFiles = React.useCallback(
    (f: ReturnType<typeof formatFileForUpload>[]) => {
      if (f.length === 0) {
        navigation.goBack();
        return;
      }
      filesRef.current = f;
      setListReady(val => val + 1);
      uploadFiles();
    },
    [uploadFiles, navigation],
  );

  const removeAllFiles = React.useCallback(() => {
    const wsIds = filesRef.current.map(f => f.workspaceID).filter(Boolean) as string[];
    if (wsIds.length) {
      workspaceService.files.trash(session!, wsIds);
    }
  }, [session]);

  usePreventBack({
    actionOnBack: removeAllFiles,
    showAlert: filesRef.current.length > 0 && !validateImport,
    text: I18n.get('import-back-confirm-text'),
    title: I18n.get('import-back-confirm-title'),
  });

  // Manage nav bar actions
  React.useEffect(() => {
    const fileCount = filesRef.current.length;
    navigation.setOptions({
      // navigation.setOptions() requires to define the component on demand.

      headerRight: () =>
        filesRef.current.some(upload => upload.status === UploadStatus.PENDING) ? (
          <ActivityIndicator size={UI_SIZES.elements.navbarIconSize} color={theme.palette.grey.black} />
        ) : (
          <NavBarAction
            title={I18n.get('import-confirm-button', { count: filesRef.current.filter(f => f.status === UploadStatus.OK).length })}
            titleStyle={{ color: theme.palette.grey.darkness }}
            onPress={() => {
              setValidateImport(true);
            }}
            disabled={
              !listReady ||
              (fileCount > 0 &&
                filesRef.current.some(
                  f => f.status === UploadStatus.PENDING || f.status === UploadStatus.IDLE || f.status === UploadStatus.KO,
                ))
            }
          />
        ),
      title: fileCount === 0 ? I18n.get('import-title_zero') : I18n.get('import-title_other', { count: fileCount }),
    });
  }, [navigation, listReady]);

  React.useEffect(() => {
    if (validateImport) {
      const importResult = filesRef.current.map(f => ({
        fileUrl: f.fileUrl,
        status: f.status,
        workspaceID: f.workspaceID,
      }));

      route.params.onImportResult?.(importResult);
      navigation.goBack();
    }
  }, [validateImport, navigation, route]);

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
    setTimeout(() => {
      FileManager.pick(
        files => {
          const arr = files as LocalFile[];
          const formatted = arr.map(formatFileForUpload);
          setFiles(formatted);
        },
        {
          // onError: err => console.debug('[FILE_PICKER_STANDARDIZED_ERROR] ==', err),
          source: route?.params.source,
          standaloneConfig: FILE_IMPORT_DEFAULT_CONFIG,
        },
      );
    }, 350);
  }, []);

  const removeFile = React.useCallback(
    async (index: number) => {
      if (!session) return;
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
              workspaceService.files
                .trash(session, [file.workspaceID!])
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

  const retryFile = async (index: number) => {
    const file = filesRef.current[index];
    file.status = UploadStatus.PENDING;
    uploadFile(file, index);
  };

  const fileStatusIcon = (index: number, status: UploadStatus, filename: string) => {
    switch (status) {
      case UploadStatus.OK:
        return (
          <IconButton
            icon="ui-success"
            color={theme.palette.status.success.regular}
            accessibilityLabel={I18n.get('import-uploaded-a11y')}
          />
        );
      case UploadStatus.KO:
        return (
          <IconButton
            icon="ui-restore"
            color={theme.palette.status.failure.regular}
            action={() => retryFile(index)}
            accessibilityLabel={I18n.get('import-retryfile-a11y', { name: filename })}
          />
        );
      case UploadStatus.PENDING:
        return <ActivityIndicator size={UI_SIZES.elements.icon.small} color={theme.palette.primary.regular} />;
      default:
        return null;
    }
  };

  const renderThumbnail = (file: UploadFile) => {
    if (file.status === UploadStatus.OK) return <Image style={styles.addFilesResultsType} src={file.localFile._filepathNative} />;
    return (
      <View
        style={[
          styles.addFilesResultsType,
          {
            backgroundColor:
              file.status === UploadStatus.KO ? theme.palette.status.failure.pale : theme.palette.complementary.green.pale,
          },
        ]}>
        <Svg
          name={file.status === UploadStatus.KO ? 'ui-error' : 'ui-image'}
          height={UI_SIZES.elements.icon.small}
          width={UI_SIZES.elements.icon.small}
          fill={file.status === UploadStatus.KO ? theme.palette.status.failure.regular : theme.palette.grey.black}
        />
      </View>
    );
  };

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

  if (!session) return <EmptyContentScreen />;

  return (
    <PageView>
      {!listReady ? (
        <View style={placeholderStyle}>{renderPlaceholder()}</View>
      ) : (
        <FlatList
          data={filesRef.current}
          contentContainerStyle={listStyle}
          ListHeaderComponent={<AlertCard type="info" text={I18n.get('import-order-by-info')} />}
          ListHeaderComponentStyle={styles.infoBubble}
          alwaysBounceVertical={false}
          renderItem={({ index, item }) => (
            <View key={index} style={styles.addFilesResultsItem}>
              {renderThumbnail(item)}
              <View style={styles.addFilesResultsFile}>
                <SmallText numberOfLines={1}>{item.localFile.filename}</SmallText>
                {item.status === UploadStatus.KO ? <CaptionBoldText>{item.error}</CaptionBoldText> : null}
              </View>
              {fileStatusIcon(index, item.status, item.localFile.filename)}
              <IconButton
                icon="ui-close"
                style={{ marginLeft: UI_SIZES.spacing.small }}
                color={theme.palette.grey.black}
                action={() => removeFile(index)}
                accessibilityLabel={I18n.get('import-removefile-a11y', { name: item.localFile.filename })}
              />
            </View>
          )}
        />
      )}
    </PageView>
  );
}
