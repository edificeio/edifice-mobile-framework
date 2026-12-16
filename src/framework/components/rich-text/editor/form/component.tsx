import * as React from 'react';
import { Alert, Animated, ScrollView } from 'react-native';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { connect, useDispatch } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

import { I18n } from '~/app/i18n';
import { UI_ANIMATIONS, UI_SIZES, UI_STYLES } from '~/framework/components/constants';
import { KeyboardAvoidingView } from '~/framework/components/keyboard';
import BottomSheetModal, { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import ActionButtonBottomSheetModal from '~/framework/components/modals/bottom-sheet/action-button';
import HeaderBottomSheetModal from '~/framework/components/modals/bottom-sheet/header';
import { PageView } from '~/framework/components/page';
import { ui } from '~/framework/components/rich-text/editor/editor/const';
import RichEditor from '~/framework/components/rich-text/editor/editor/RichEditor';
import RichToolbar from '~/framework/components/rich-text/editor/toolbar/component';
import Separator from '~/framework/components/separator';
import usePreventBack from '~/framework/hooks/prevent-back';
import { useSyncRef } from '~/framework/hooks/ref';
import { getSession } from '~/framework/modules/auth/redux/reducer';
import * as authSelectors from '~/framework/modules/auth/redux/selectors';
import { refreshSessionIdForAccountAction } from '~/framework/modules/auth/thunks';
import { ModalsRouteNames } from '~/framework/navigation/modals';

import styles from './styles';
import { RichEditorFormAllProps, UploadFile, UploadStatus } from './types';

const OPEN_FILE_IMPORT_TIMEOUT = 500;

const RichEditorForm = React.forwardRef<ScrollView, RichEditorFormAllProps>((props, ref) => {
  const { bottom } = useSafeAreaInsets();
  const { allowMultimediaUpload = true, ...restProps } = props;
  const containerStyle = { ...styles.container, marginBottom: bottom };

  const navigation = useNavigation();
  const route = useRoute();

  const dispatch = useDispatch<ThunkDispatch<any, any, any>>();

  React.useEffect(() => {
    if (!props.oneSessionId) {
      const session = getSession();
      if (session) {
        dispatch(refreshSessionIdForAccountAction(session)).catch(e => {
          console.warn('[RichEditorForm] Failed to refresh oneSessionId:', e);
        });
      }
    }
  }, [props.oneSessionId, dispatch]);

  //
  // Editor management
  //

  const [isFocused, setIsFocused] = React.useState<boolean>(false);

  const richText = React.useRef<RichEditor | null>(null);

  const blurRichText = () => {
    setIsFocused(false);
  };

  const focusRichText = () => {
    setIsFocused(true);
  };

  //
  // Add files results bottom sheet management
  //

  const hideAddFilesResults = React.useCallback(() => {
    focusRichText();
  }, []);

  const addFile = React.useCallback(
    (toAdd: UploadFile[], idx: number) => {
      if (idx < toAdd.length) {
        const file = toAdd[idx];
        const fileUrl =
          file.fileUrl ??
          (props.uploadParams.public ? `/workspace/pub/document/${file.workspaceID}` : `/workspace/document/${file.workspaceID}`);
        richText.current?.insertHTML(
          `<img class="${ui.image.class}" src="${fileUrl}" width="${ui.image.width}" height="${ui.image.height}">`,
        );
        setTimeout(() => {
          addFile(toAdd, idx + 1);
        }, ui.insertElementTimeout);
      } else {
        richText.current?.insertHTML('<br>');
      }
    },
    [props.uploadParams.public],
  );

  const addFiles = React.useCallback(
    (filesToAdd: UploadFile[]) => {
      addFile(
        filesToAdd.filter(file => file.status === UploadStatus.OK),
        0,
      );
      richText.current?.finalizeInsertion();
      richText?.current?.unlockContentEditor();
      hideAddFilesResults();
      richText.current?.focusContentEditor();
    },
    [addFile, hideAddFilesResults],
  );

  const handleAddFiles = React.useCallback(
    (filesToAdd: UploadFile[]) => {
      const nbErrorFiles = filesToAdd.filter(file => file.status === UploadStatus.KO).length;
      if (nbErrorFiles === filesToAdd.length) {
        Alert.alert(I18n.get('richeditor-showfilesresult-canceltitle'), I18n.get('richeditor-showfilesresult-canceltext'), [
          {
            onPress: () => {},
            text: I18n.get('common-cancel'),
          },
          {
            onPress: hideAddFilesResults,
            style: 'destructive',
            text: I18n.get('common-quit'),
          },
        ]);
        return;
      }
      if (nbErrorFiles > 0) {
        Alert.alert(
          I18n.get(
            nbErrorFiles > 1
              ? 'richeditor-showfilesresult-addfileswitherrorstitle'
              : 'richeditor-showfilesresult-addfileswitherrortitle',
          ),
          I18n.get(
            nbErrorFiles > 1
              ? 'richeditor-showfilesresult-addfileswitherrorstext'
              : 'richeditor-showfilesresult-addfileswitherrortext',
            { nb: nbErrorFiles },
          ),
          [
            {
              onPress: () => {},
              text: I18n.get('common-cancel'),
            },
            {
              onPress: () => addFiles(filesToAdd),
              text: I18n.get('common-ok'),
            },
          ],
        );
        return;
      }
      addFiles(filesToAdd);
    },
    [addFiles, hideAddFilesResults],
  );

  React.useEffect(() => {
    // Cf. ToDo about changing typing for Modals nav params
    if (route.params?.importResult?.length > 0) {
      handleAddFiles(route.params!.importResult);
      navigation.setParams({ importResult: undefined });
    }
  }, [route.params?.importResult, handleAddFiles, route.params, navigation]);

  //
  // Add pics bottom sheet management
  //

  const choosePicsMenuRef = React.useRef<BottomSheetModalMethods>(null);

  const handleChoosePicsMenuDismissed = () => {
    focusRichText();
  };

  const hideChoosePicsMenu = () => {
    choosePicsMenuRef.current?.dismiss();
  };

  const showChoosePicsMenu = () => {
    richText?.current?.lockContentEditor();
    blurRichText();
    choosePicsMenuRef.current?.present();
  };

  const handleChoosePics = async () => {
    hideChoosePicsMenu();
    setTimeout(() => {
      navigation.navigate({
        name: ModalsRouteNames.FileImport,
        params: {
          onImportResult: handleAddFiles,
          onUploadFile: props.onInlineImageUpload,
          source: 'gallery',
          uploadParams: props.uploadParams,
        },
      });
    }, OPEN_FILE_IMPORT_TIMEOUT);
  };

  const handleTakePic = async () => {
    hideChoosePicsMenu();
    setTimeout(() => {
      navigation.navigate({
        name: ModalsRouteNames.FileImport,
        params: {
          onImportResult: handleAddFiles,
          onUploadFile: props.onInlineImageUpload,
          source: 'camera',
          uploadParams: props.uploadParams,
        },
      });
    }, OPEN_FILE_IMPORT_TIMEOUT);
  };
  const choosePicsMenu = () => {
    return (
      <BottomSheetModal ref={choosePicsMenuRef} onDismiss={handleChoosePicsMenuDismissed}>
        <HeaderBottomSheetModal title={I18n.get('pickfile-image')} />
        <ActionButtonBottomSheetModal
          title={I18n.get('pickfile-take')}
          icon="ui-camera"
          onPress={handleTakePic}
          testID="button-image-picture"
        />
        <Separator marginHorizontal={UI_SIZES.spacing.small} marginVertical={UI_SIZES.spacing.minor} />
        <ActionButtonBottomSheetModal
          title={I18n.get('pickfile-pick')}
          icon="ui-smartphone"
          onPress={handleChoosePics}
          testID="button-image-gallery"
        />
      </BottomSheetModal>
    );
  };

  //
  // Toolbar management
  //

  const toolbarOpacity = React.useRef(new Animated.Value(0)).current;
  const toolbarYPos = React.useRef(new Animated.Value(90)).current;

  const animateToolbar = React.useCallback(
    ({ opacity, ypos }: { opacity: number; ypos: number }) => {
      // Native driver: on Fabric, JS-driven Animated calls setNativeProps on every frame, which races with
      // Reanimated cloning the parent KeyboardAvoidingView on the UI thread and crashes on iOS.
      Animated.parallel([
        Animated.timing(toolbarOpacity, {
          toValue: opacity,
          ...UI_ANIMATIONS.fade,
          useNativeDriver: true,
        }),
        Animated.timing(toolbarYPos, {
          toValue: ypos,
          ...UI_ANIMATIONS.translate,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [toolbarOpacity, toolbarYPos],
  );

  const toolbar = () => {
    return (
      <Animated.View style={[styles.toolbar, { transform: [{ translateY: toolbarYPos }] }, { opacity: toolbarOpacity }]}>
        <RichToolbar editor={richText} showBottomSheet={allowMultimediaUpload ? showChoosePicsMenu : undefined} />
      </Animated.View>
    );
  };

  //
  // Rich Editor management
  //

  const scrollRef = React.useRef<ScrollView>(null);
  const scrollSyncRef = useSyncRef(ref, scrollRef);
  const editorSyncRef = props.editorRef ? useSyncRef(props.editorRef, richText) : richText;

  const handleBlur = React.useCallback(() => {
    animateToolbar({ opacity: 0, ypos: 2 * UI_SIZES.elements.editor.toolbarHeight });
    setIsFocused(false);
  }, [animateToolbar]);

  const [isContentModified, setIsContentModified] = React.useState(false);

  const handleChange = React.useCallback(
    (html: string) => {
      props.onChangeText(html);
      if (!isContentModified) setIsContentModified(true);
    },
    [props, isContentModified],
  );

  const handleCursorPosition = React.useCallback((scrollY: number) => {
    scrollRef.current?.scrollTo({ animated: true, y: scrollY - 30 });
  }, []);

  const handleFocus = React.useCallback(() => {
    animateToolbar({ opacity: 1, ypos: UI_SIZES.elements.editor.toolbarHeight });
    setIsFocused(true);
  }, [animateToolbar]);

  usePreventBack({
    showAlert: isContentModified && !props.saving,
    text: I18n.get(props.preventBackI18n?.text ?? 'richeditor-generic-alert-text'),
    title: I18n.get(props.preventBackI18n?.title ?? 'richeditor-generic-alert-title'),
  });

  const { bottomForm, topForm } = props;

  const realTopForm = React.useMemo(
    () =>
      React.isValidElement(topForm) ? topForm : typeof topForm === 'function' ? topForm(() => setIsContentModified(true)) : null,
    [topForm],
  );

  return (
    <BottomSheetModalProvider>
      <PageView style={styles.page}>
        <KeyboardAvoidingView>
          <ScrollView
            keyboardDismissMode="none"
            keyboardShouldPersistTaps="always"
            ref={scrollSyncRef}
            scrollEventThrottle={20}
            alwaysBounceVertical={false}
            bounces
            style={[styles.scrollView, props.pageStyle]}
            contentContainerStyle={UI_STYLES.flexGrow1}
            {...restProps}>
            {realTopForm}
            <RichEditor
              navigation={navigation}
              disabled={false}
              enterKeyHint="enter"
              editorStyle={containerStyle}
              firstFocusEnd={false}
              initialContentHTML={props.initialContentHtml ?? ''}
              initialFocus={false}
              pasteAsPlainText
              placeholder={props.placeholder ?? ''}
              ref={editorSyncRef}
              style={[styles.richEditor, props.editorStyle]}
              useContainer
              useComposition={false}
              onBlur={handleBlur}
              onChange={handleChange}
              onCursorPosition={handleCursorPosition}
              onFocus={handleFocus}
              autoCorrect
              autoCapitalize
              oneSessionId={props.oneSessionId}
            />
            {bottomForm}
          </ScrollView>
          {isFocused ? toolbar() : null}
          {choosePicsMenu()}
        </KeyboardAvoidingView>
      </PageView>
    </BottomSheetModalProvider>
  );
});

export default connect(
  state => ({
    oneSessionId: authSelectors.oneSessionId(state),
  }),
  null,
  null,
  { forwardRef: true },
)(RichEditorForm);
