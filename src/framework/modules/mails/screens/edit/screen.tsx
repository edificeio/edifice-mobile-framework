import * as React from 'react';
import { ActivityIndicator, Modal, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { connect } from 'react-redux';

import {
  defineModal,
  headerAction,
  headerMenu,
  headerRightActions,
  type RootNavigation,
  useNavigation,
} from '~/app/navigation-new';
import type { IGlobalState } from '~/app/store';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyConnectionScreen } from '~/framework/components/empty-screens';
import { RichEditorForm } from '~/framework/components/inputs/rich-text';
import { ContentLoader } from '~/framework/hooks/loader';
import Attachments from '~/framework/modules/mails/components/attachments';
import { MailsContactField, MailsSubjectField } from '~/framework/modules/mails/components/fields';
import MailsHistoryButton from '~/framework/modules/mails/components/history-button';
import { InactiveUserModalContentContainer } from '~/framework/modules/mails/components/modal-content-container';
import MailsPlaceholderEdit from '~/framework/modules/mails/components/placeholder/edit';
import { toHeaderMenuAction } from '~/framework/modules/mails/header';
import { MailsRecipientsType } from '~/framework/modules/mails/model';
import { getMailCarbonioRight, getNoReplyRight } from '~/framework/modules/mails/rights';
import { mailsService } from '~/framework/modules/mails/service';
import { isServiceMethodAvailable } from '~/framework/modules/mails/util';
import { LocalFile } from '~/framework/util/fileHandler/models';
import { withSession } from '~/modules/auth/hoc';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

import styles from './styles';
import { type MailsEditScreenNavParams, MailsEditType } from './types';
import { useMailsEditController } from './useController';

type MailsEditScreenContainerProps = StaticScreenProps<MailsEditScreenNavParams> & { session: AuthActiveAccount };

const MailsEditScreenContainer = ({ route, session }: MailsEditScreenContainerProps) => {
  const navigation = useNavigation<RootNavigation>();
  const {
    actions: {
      loadData,
      onChangeRecipient,
      onChangeSubject,
      onChangeText,
      onCheckSend,
      onCloseInactiveUserModal,
      onFocus,
      onImportAttachmentsResult,
      onOpenHistory,
      onPressAddAttachments,
      onRemoveAttachment,
      onScrollBeginDrag,
      onToggleShowList,
      openMoreRecipientsFields,
    },
    computed: { haveInitialCcCci, noReplyMenu, popupActionsMenu, shouldSaveDraft },
    refs: { editorRef, scrollViewRef },
    state: {
      attachments,
      bodyContent,
      cc,
      cci,
      draftIdSaved,
      history,
      inactiveUserModalVisible,
      inactiveUsersList,
      initialContentHTML,
      inputFocused,
      isHistoryOpen,
      isSending,
      isStartScroll,
      mailSubjectType,
      moreRecipientsFields,
      scrollEnabled,
      subject,
      to,
    },
  } = useMailsEditController({ navigation, route });
  const hasRecipients = to.length > 0 || cc.length > 0 || cci.length > 0;
  const hasContentToSend = subject.trim().length > 0 || bodyContent?.trim().length > 0;
  // The blocking "sending" overlay only applies to Carbonio: slow sends there are typically
  // caused by server-side group/distribution-list expansion, which Classic doesn't have the
  // same way — showing it for Classic's normally-instant sends was reported as a regression.
  const isCarbonioSending = isSending && getMailCarbonioRight(session);

  React.useLayoutEffect(() => {
    const menuActions = draftIdSaved
      ? [...(getNoReplyRight(session) ? noReplyMenu : []), ...popupActionsMenu]
      : [...(getNoReplyRight(session) ? noReplyMenu : []), ...popupActionsMenu.slice(0, -1)];
    navigation.setOptions(
      headerRightActions(
        headerAction({
          disabled: isCarbonioSending || !hasRecipients || !hasContentToSend,
          icon: { android: 'ui-send', ios: { name: 'paperplane', type: 'sfSymbol' } },
          label: I18n.get('common-send'),
          onPress: onCheckSend,
          testID: 'mails-edit-send',
        }),
        headerMenu({
          disabled: isCarbonioSending || (!shouldSaveDraft && !getNoReplyRight(session)),
          icon: { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
          items: menuActions.map(toHeaderMenuAction),
          label: I18n.get('common-edit'),
          testID: 'mails-edit-menu',
        }),
      ),
    );
  }, [
    draftIdSaved,
    hasContentToSend,
    hasRecipients,
    isCarbonioSending,
    navigation,
    noReplyMenu,
    onCheckSend,
    popupActionsMenu,
    session,
    shouldSaveDraft,
  ]);

  const renderTopForm = React.useCallback(() => {
    const commonProps = {
      inputFocused,
      isAdml: session?.user.isAdml ?? false,
      isStartScroll,
      onChangeRecipient,
      onFocus: onFocus,
      onToggleShowList: onToggleShowList,
      scrollViewRef,
    };

    return (
      <View>
        <MailsContactField
          type={MailsRecipientsType.TO}
          recipients={to}
          onOpenMoreRecipientsFields={openMoreRecipientsFields}
          hideCcCciButton={haveInitialCcCci}
          {...commonProps}
        />
        {moreRecipientsFields || haveInitialCcCci ? (
          <>
            <MailsContactField type={MailsRecipientsType.CC} recipients={cc} {...commonProps} />
            <MailsContactField type={MailsRecipientsType.CCI} recipients={cci} {...commonProps} />
          </>
        ) : null}
        <MailsSubjectField subject={subject} type={mailSubjectType} onChangeText={onChangeSubject} />
      </View>
    );
  }, [
    inputFocused,
    session?.user.isAdml,
    isStartScroll,
    onChangeRecipient,
    onFocus,
    onToggleShowList,
    scrollViewRef,
    to,
    openMoreRecipientsFields,
    haveInitialCcCci,
    moreRecipientsFields,
    cc,
    cci,
    subject,
    mailSubjectType,
    onChangeSubject,
  ]);

  const { bottom } = useSafeAreaInsets();

  const renderBottomForm = React.useCallback(
    () => (
      <View style={[styles.bottomForm, { paddingBottom: Math.max(bottom, UI_SIZES.spacing.minor) }]}>
        {history !== '' && !isHistoryOpen ? <MailsHistoryButton content={history} onPress={onOpenHistory} /> : null}
        {isServiceMethodAvailable(mailsService.attachments.remove) && isServiceMethodAvailable(mailsService.attachments.add) ? (
          <Attachments
            session={session!}
            isEditing
            attachments={attachments}
            removeAttachmentAction={onRemoveAttachment}
            draftId={draftIdSaved}
            onPressAddAttachments={onPressAddAttachments}
            onImportAttachmentsResult={onImportAttachmentsResult}
          />
        ) : null}
        <View style={styles.bottomSheet} />
      </View>
    ),
    [
      bottom,
      history,
      isHistoryOpen,
      onOpenHistory,
      session,
      attachments,
      onRemoveAttachment,
      draftIdSaved,
      onPressAddAttachments,
      onImportAttachmentsResult,
    ],
  );

  const carbonioInlineUpload = mailsService.attachments.uploadInlineImage;
  const onInlineImageUpload = React.useMemo(() => {
    if (!carbonioInlineUpload || !draftIdSaved) return undefined;
    return (file: LocalFile) => carbonioInlineUpload({ draftId: draftIdSaved }, file);
  }, [carbonioInlineUpload, draftIdSaved]);
  // For Carbonio, disable the image picker until the draft is created so the upload
  // has a valid draftId. For Entcore, the upload goes through workspace independently.
  const allowMultimediaUpload = carbonioInlineUpload ? !!draftIdSaved : (mailsService.attachments.allowMultimediaUpload ?? true);

  const renderContent = React.useCallback(() => {
    return (
      <>
        <RichEditorForm
          ref={scrollViewRef}
          editorRef={editorRef}
          topForm={renderTopForm()}
          initialContentHtml={initialContentHTML}
          editorStyle={styles.editor}
          bottomForm={renderBottomForm()}
          onChangeText={onChangeText}
          scrollEnabled={scrollEnabled}
          saving={true}
          uploadParams={{
            parent: 'protected',
          }}
          placeholder={I18n.get('mails-edit-contentplaceholder')}
          onScrollBeginDrag={onScrollBeginDrag}
          onInlineImageUpload={onInlineImageUpload}
          allowMultimediaUpload={allowMultimediaUpload}
        />
        <InactiveUserModalContentContainer
          isVisible={inactiveUserModalVisible}
          inactiveUsers={inactiveUsersList}
          action={onCloseInactiveUserModal}
        />
        {/* Full-screen blocking overlay while sending (Carbonio only): a slow send (e.g. to a
            large group) must disable every action on the screen, including typing, not just the
            header buttons (see INTEG-2132). */}
        <Modal visible={isCarbonioSending} transparent animationType="fade" statusBarTranslucent>
          <View style={styles.sendingOverlay}>
            <ActivityIndicator size="large" color={theme.palette.grey.white} />
          </View>
        </Modal>
      </>
    );
  }, [
    scrollViewRef,
    editorRef,
    renderTopForm,
    initialContentHTML,
    renderBottomForm,
    onChangeText,
    scrollEnabled,
    onScrollBeginDrag,
    onInlineImageUpload,
    inactiveUserModalVisible,
    inactiveUsersList,
    onCloseInactiveUserModal,
    isCarbonioSending,
  ]);

  return (
    <ContentLoader
      loadContent={loadData}
      renderContent={renderContent}
      renderError={() => <EmptyConnectionScreen />}
      renderLoading={() => <MailsPlaceholderEdit />}
    />
  );
};

const mapStateToProps = (_state: IGlobalState, { session }: { session: AuthActiveAccount }) => ({ session });

const MailsEditScreen = withSession<StaticScreenProps<MailsEditScreenNavParams>>(
  connect(mapStateToProps)(MailsEditScreenContainer),
);
MailsEditScreen.displayName = 'MailsEditScreen';

export default defineModal({
  // The title is hidden, as before (`title: ''` would show the name of the route): it names the screen in the menu of the native back
  // button. A reply to all is a reply (`type` doesn't tell them apart); a draft is a new message.
  options: ({ route }) => ({
    headerTitle: () => '',
    presentation: 'fullScreenModal',
    title: I18n.get(
      route.params.type === MailsEditType.REPLY
        ? 'mails-details-reply'
        : route.params.type === MailsEditType.FORWARD
          ? 'mails-details-forward'
          : 'mails-edit-title',
    ),
  }),
  screen: MailsEditScreen,
});
