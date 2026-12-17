import * as React from 'react';
import { Alert, TouchableOpacity, View } from 'react-native';

import { useHeaderHeight } from '@react-navigation/elements';
import type { StaticScreenProps } from '@react-navigation/native';
import moment from 'moment';
import { ScrollView as GHScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { connect } from 'react-redux';

import {
  defineScreen,
  headerAction,
  headerMenu,
  headerRightActions,
  type RootNavigation,
  useNavigation,
} from '~/app/navigation-new';
import type { IGlobalState } from '~/app/store';
import theme from '~/app/theme';
import AlertCard from '~/framework/components/alert';
import { SingleAvatar } from '~/framework/components/avatar';
import SecondaryButton from '~/framework/components/buttons/secondary';
import TertiaryButton from '~/framework/components/buttons/tertiary';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyConnectionScreen, EmptyContentScreen, EmptyScreen } from '~/framework/components/empty-screens';
import { RichEditorViewer } from '~/framework/components/inputs/rich-text';
import BottomSheetModal, { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import { PageView } from '~/framework/components/page';
import { Svg } from '~/framework/components/picture';
import ScrollView from '~/framework/components/scrollView';
import Separator from '~/framework/components/separator';
import { BodyText, HeadingXSText, NestedActionText, SmallBoldText, SmallItalicText, SmallText } from '~/framework/components/text';
import { default as Toast, default as toast } from '~/framework/components/toast';
import { ContentLoader } from '~/framework/hooks/loader';
import Attachments from '~/framework/modules/mails/components/attachments';
import MailsHistoryButton from '~/framework/modules/mails/components/history-button';
import MailsInputBottomSheet from '~/framework/modules/mails/components/input-bottom-sheet';
import MailsMoveBottomSheet from '~/framework/modules/mails/components/move-bottom-sheet';
import MailsPlaceholderDetails from '~/framework/modules/mails/components/placeholder/details';
import { MailsRecipientGroupItem, MailsRecipientUserItem } from '~/framework/modules/mails/components/recipient-item';
import { toHeaderMenuAction } from '~/framework/modules/mails/header';
import {
  IMailsMailContent,
  MailsDefaultFolders,
  MailsListTypeModal,
  MailsMailStatePreview,
  MailsRecipientGroupInfo,
  MailsRecipients,
  MailsVisible,
} from '~/framework/modules/mails/model';
import { getMailCarbonioRight, getRecallMessageRight } from '~/framework/modules/mails/rights';
import { MailsEditType } from '~/framework/modules/mails/screens/edit';
import { mailsService } from '~/framework/modules/mails/service';
import { defaultUserIdCarbonio } from '~/framework/modules/mails/service/api/carbonio';
import {
  convertRecipientGroupInfoToVisible,
  convertRecipientUserInfoToVisible,
  isServiceMethodAvailable,
  mailsFormatRecipients,
  renderSubject,
  separateContentAndHistory,
} from '~/framework/modules/mails/util';
import { displayPastDate } from '~/framework/util/date';
import { openUrl } from '~/framework/util/linking';
import { withSession } from '~/modules/auth/hoc';
import { AccountType, type AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

import styles from './styles';
import type { MailsDetailsScreenNavParams } from './types';

const isDateOlderThan60Minutes = (date: moment.Moment) => {
  const now = moment();
  const diff = now.diff(date, 'minutes');
  return diff > 60;
};

type MailsDetailsScreenContainerProps = StaticScreenProps<MailsDetailsScreenNavParams> & { session: AuthActiveAccount };

const MailsDetailsScreenContainer = ({ route, session }: MailsDetailsScreenContainerProps) => {
  const navigation = useNavigation<RootNavigation>();
  const { folders, fromFolder, id } = route.params;
  const bottomSheetModalRef = React.useRef<BottomSheetModalMethods>(null);
  const [mail, setMail] = React.useState<IMailsMailContent>();
  const [mailContent, setMailContent] = React.useState<string>('');
  const [mailHistory, setMailHistory] = React.useState<string>('');
  const [infosRecipients, setInfosRecipients] = React.useState<{ text: string; ids: string[] }>();
  const [error, setError] = React.useState<boolean>(false);
  const [typeModal, setTypeModal] = React.useState<MailsListTypeModal | undefined>(undefined);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  const currentUserId = getMailCarbonioRight(session) ? defaultUserIdCarbonio(session) : session.user.id;

  const canRecall =
    currentUserId === mail?.from.id && !isDateOlderThan60Minutes(moment(mail?.date)) && getRecallMessageRight(session);
  const isRecall = mail?.state === MailsMailStatePreview.RECALL;
  const isRecallAndNotSender = mail?.state === MailsMailStatePreview.RECALL && mail?.from.id !== currentUserId;
  const isContentEmpty = React.useMemo(() => mailContent === '' || mailContent === '<p></p>', [mailContent]);

  const convertedAttachments = React.useMemo(
    () => mail?.attachments.map(attachment => mailsService.attachments.getDistantFile(attachment, id)),
    [mail, id],
  );

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(false);
      const mailData = await mailsService.mail.get({ id });
      const _infosRecipients = mailsFormatRecipients(mailData.to, mailData.cc, mailData.cci);
      const { content, history } = separateContentAndHistory(mailData.body);
      setInfosRecipients(_infosRecipients);
      setMail(mailData);
      setMailContent(content);
      setMailHistory(history);
    } catch (e) {
      console.error('Failed to fetch mail content', e);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const onDismissBottomSheet = React.useCallback(() => {
    if (typeModal) setTypeModal(undefined);
  }, [typeModal]);

  const onReply = React.useCallback(() => {
    let to: MailsVisible[] = [];
    if (mail?.from.id !== currentUserId) to.push(convertRecipientUserInfoToVisible(mail!.from));
    else {
      let users = mail!.to.users.map(user => convertRecipientUserInfoToVisible(user));
      let groups = mail!.to.groups.map(group => convertRecipientGroupInfoToVisible(group));
      to = [...users, ...groups];
    }
    navigation.navigate(
      'mails/edit',
      {
        fromFolder,
        initialMailInfo: { body: mail?.body, date: mail?.date, from: mail?.from, id: mail!.id, subject: mail?.subject, to },
        type: MailsEditType.REPLY,
      },
      { pop: true },
    );
  }, [fromFolder, mail, currentUserId, navigation]);

  const onReplyAll = React.useCallback(() => {
    let to: MailsVisible[] = [];
    if (mail?.from.id !== currentUserId) {
      to.push(convertRecipientUserInfoToVisible(mail!.from));
      if (mail!.to.groups.length > 0 || mail!.to.users.length > 0) {
        let users = mail!.to.users.filter(user => user.id !== currentUserId).map(user => convertRecipientUserInfoToVisible(user));
        let groups = mail!.to.groups.map(group => convertRecipientGroupInfoToVisible(group));
        to = [...to, ...users, ...groups];
      }
    } else {
      let users = mail!.to.users.map(user => convertRecipientUserInfoToVisible(user));
      let groups = mail!.to.groups.map(group => convertRecipientGroupInfoToVisible(group));
      to = [...users, ...groups];
    }

    let cc: MailsVisible[] = [
      ...mail!.cc.users.filter(user => user.id !== currentUserId).map(user => convertRecipientUserInfoToVisible(user)),
      ...mail!.cc.groups.map(group => convertRecipientGroupInfoToVisible(group)),
    ];

    let cci: MailsVisible[] = [
      ...mail!.cci.users.filter(user => user.id !== currentUserId).map(user => convertRecipientUserInfoToVisible(user)),
      ...mail!.cci.groups.map(group => convertRecipientGroupInfoToVisible(group)),
    ];

    navigation.navigate(
      'mails/edit',
      {
        fromFolder,
        initialMailInfo: {
          body: mail?.body,
          cc,
          cci,
          date: mail?.date,
          from: mail?.from,
          id: mail!.id,
          subject: mail?.subject,
          to,
        },
        type: MailsEditType.REPLY,
      },
      { pop: true },
    );
  }, [fromFolder, mail, currentUserId, navigation]);

  const onForward = React.useCallback(async () => {
    if (!isServiceMethodAvailable(mailsService.mail.forward)) {
      toast.showError();
      return;
    }
    try {
      const draftId = await mailsService.mail.forward({ id });
      let users = mail!.to.users.map(user => convertRecipientUserInfoToVisible(user));
      let groups = mail!.to.groups.map(group => convertRecipientGroupInfoToVisible(group));
      const to: MailsVisible[] = [...users, ...groups];

      navigation.navigate(
        'mails/edit',
        {
          draftId,
          fromFolder,
          initialMailInfo: {
            attachments: convertedAttachments,
            body: mail?.body,
            date: mail?.date,
            from: mail?.from,
            id: mail!.id,
            subject: mail?.subject,
            to,
          },
          type: MailsEditType.FORWARD,
        },
        { pop: true },
      );
    } catch (e) {
      console.error('Failed to forward mail', e);
      toast.showError();
    }
  }, [convertedAttachments, fromFolder, id, mail, navigation]);

  const onCreateNewFolder = React.useCallback(
    async (valueNewFolder: string) => {
      if (!isServiceMethodAvailable(mailsService.folder.create) || !isServiceMethodAvailable(mailsService.mail.moveToFolder)) {
        toast.showError();
        return;
      }
      try {
        const folderId = await mailsService.folder.create({ name: valueNewFolder });
        await mailsService.mail.moveToFolder({ folderId: folderId }, { ids: [id] });
        navigation.navigate('mails', { from: { id: folderId, name: valueNewFolder }, reload: true }, { pop: true });
        Toast.showSuccess(I18n.get('mails-toastsuccessmove'));
      } catch (e) {
        console.error(e);
      }
    },
    [id, navigation],
  );

  const handleMailAction = React.useCallback(
    async (action: () => Promise<void>, successMessageKey: string) => {
      try {
        await action();
        Toast.showSuccess(I18n.get(successMessageKey));
        const navigationParams = {
          from: fromFolder,
          ...(successMessageKey === 'mails-toastsuccessunread'
            ? { idMailToMarkUnread: id }
            : successMessageKey === 'mails-toastsuccessrecall'
              ? { idMailToRecall: id }
              : { idMailToRemove: id }),
        };
        navigation.navigate('mails', navigationParams, { pop: true });
      } catch (e) {
        console.error(e);
        toast.showError();
      }
    },
    [fromFolder, id, navigation],
  );

  const onRecall = () => {
    const recall = mailsService.mail.recall;
    if (!isServiceMethodAvailable(recall)) {
      toast.showError();
      return;
    }
    Alert.alert(I18n.get('mails-details-recalltitle'), I18n.get('mails-details-recalltext'), [
      {
        style: 'cancel',
        text: I18n.get('common-cancel'),
      },
      {
        onPress: () => handleMailAction(() => recall({ id }), 'mails-toastsuccessrecall'),
        style: 'default',
        text: I18n.get('mails-details-recall'),
      },
    ]);
  };

  const onMarkUnread = React.useCallback(() => {
    const toggleUnread = mailsService.mail.toggleUnread;
    if (!isServiceMethodAvailable(toggleUnread)) {
      toast.showError();
      return;
    }
    handleMailAction(() => toggleUnread({ ids: [id], unread: true }), 'mails-toastsuccessunread');
  }, [handleMailAction, id]);

  const onOpenMoveModal = () => {
    setTypeModal(MailsListTypeModal.MOVE);
    bottomSheetModalRef.current?.present();
  };

  const onMove = React.useCallback(
    (folderId: string) => {
      const moveToFolder = mailsService.mail.moveToFolder;
      if (!isServiceMethodAvailable(moveToFolder)) {
        toast.showError();
        return;
      }
      handleMailAction(() => moveToFolder({ folderId }, { ids: [id] }), 'mails-toastsuccessmove');
    },
    [handleMailAction, id],
  );

  const onRemoveFromFolder = React.useCallback(() => {
    const removeFromFolder = mailsService.mail.removeFromFolder;
    if (!isServiceMethodAvailable(removeFromFolder)) {
      toast.showError();
      return;
    }
    handleMailAction(() => removeFromFolder({ ids: [id] }), 'mails-toastsuccessremovefromfolder');
  }, [handleMailAction, id]);

  const onRestore = React.useCallback(() => {
    const restore = mailsService.mail.restore;
    if (!isServiceMethodAvailable(restore)) {
      toast.showError();
      return;
    }
    handleMailAction(() => restore({ ids: [id] }), 'mails-toastsuccessrestore');
  }, [handleMailAction, id]);

  const onTrash = React.useCallback(() => {
    if (!isServiceMethodAvailable(mailsService.mail.moveToTrash)) {
      toast.showError();
      return;
    }
    handleMailAction(() => mailsService.mail.moveToTrash({ ids: [id] }), 'mails-toastsuccesstrash');
  }, [handleMailAction, id]);

  const onDelete = React.useCallback(() => {
    if (!isServiceMethodAvailable(mailsService.mail.delete)) {
      toast.showError();
      return;
    }
    handleMailAction(() => mailsService.mail.delete({ ids: [id] }), 'mails-toastsuccessdelete');
  }, [handleMailAction, id]);

  const replayAction = mail?.noReply
    ? []
    : [
        {
          action: onReply,
          icon: {
            android: 'ic_reply',
            ios: 'arrowshape.turn.up.left',
          },
          id: 'reply',
          title: I18n.get('mails-details-reply'),
        },
        {
          action: onReplyAll,
          icon: {
            android: 'ic_reply',
            ios: 'arrowshape.turn.up.left.2',
          },
          id: 'replyAll',
          title: I18n.get('mails-details-replyall'),
        },
        ...(isServiceMethodAvailable(mailsService.mail.forward)
          ? [
              {
                action: onForward,
                icon: {
                  android: 'ic_forward',
                  ios: 'arrowshape.turn.up.forward',
                },
                id: 'forward',
                title: I18n.get('mails-details-forward'),
              },
            ]
          : []),
      ];
  const allPopupActionsMenu = [
    ...replayAction,
    ...(isServiceMethodAvailable(mailsService.mail.recall)
      ? [
          {
            action: onRecall,
            icon: {
              android: 'ic_recall',
              ios: 'arrow.uturn.backward.circle',
            },
            id: 'recall',
            title: I18n.get('mails-details-recallpopup'),
          },
        ]
      : []),
    ...(isServiceMethodAvailable(mailsService.mail.toggleUnread)
      ? [
          {
            action: onMarkUnread,
            icon: {
              android: 'ic_visibility_off',
              ios: 'envelope.badge',
            },
            id: 'markUnread',
            title: I18n.get('mails-details-markunread'),
          },
        ]
      : []),
    ...(isServiceMethodAvailable(mailsService.mail.moveToFolder)
      ? [
          {
            action: onOpenMoveModal,
            icon: {
              android: 'ic_move_to_inbox',
              ios: 'tray.2',
            },
            id: 'move',
            title: I18n.get('mails-details-move'),
          },
        ]
      : []),
    ...(isServiceMethodAvailable(mailsService.mail.removeFromFolder)
      ? [
          {
            action: onRemoveFromFolder,
            icon: {
              android: 'ic_remove_from_folder',
              ios: 'xmark.bin',
            },
            id: 'removeFromFolder',
            title: I18n.get('mails-details-removefromfolder'),
          },
        ]
      : []),
    ...(isServiceMethodAvailable(mailsService.mail.restore)
      ? [
          {
            action: onRestore,
            icon: {
              android: 'ic_restore',
              ios: 'arrow.uturn.backward.circle',
            },
            id: 'restore',
            title: I18n.get('mails-details-restore'),
          },
        ]
      : []),
    ...((
      fromFolder === MailsDefaultFolders.TRASH
        ? isServiceMethodAvailable(mailsService.mail.delete)
        : isServiceMethodAvailable(mailsService.mail.moveToTrash)
    )
      ? [
          {
            action: fromFolder === MailsDefaultFolders.TRASH ? onDelete : onTrash,
            destructive: true,
            icon: {
              android: 'ic_delete_item',
              ios: 'trash',
            },
            id: 'delete',
            title: I18n.get('common-delete'),
          },
        ]
      : []),
  ];

  const popupActionsMenu = allPopupActionsMenu.filter(({ id: actionId }) => {
    switch (actionId) {
      case 'reply':
        return fromFolder !== MailsDefaultFolders.TRASH && !isRecall;
      case 'replyAll':
        return infosRecipients && infosRecipients.ids.length > 1 && fromFolder !== MailsDefaultFolders.TRASH && !isRecall;
      case 'forward':
        return fromFolder !== MailsDefaultFolders.TRASH && !isRecallAndNotSender;
      case 'recall':
        return canRecall;
      case 'markUnread':
        return fromFolder !== MailsDefaultFolders.TRASH && mail?.from.id !== currentUserId;
      case 'move':
        return fromFolder !== MailsDefaultFolders.TRASH;
      case 'removeFromFolder': {
        const defaultFolders: MailsDefaultFolders[] = [
          MailsDefaultFolders.TRASH,
          MailsDefaultFolders.INBOX,
          MailsDefaultFolders.OUTBOX,
        ];
        // ToDo(mails-migration): no folder (opened from a notification) shows the action, as before the switch (sheet, backlog)
        return typeof fromFolder === 'object' && 'id' in fromFolder
          ? true
          : fromFolder === undefined || !defaultFolders.includes(fromFolder);
      }
      case 'restore':
        return fromFolder === MailsDefaultFolders.TRASH;
      case 'delete':
        return true;
      default:
        return false;
    }
  });

  // The custom back button (back to the list with its folder, or `goBack` from a notification) is removed: the native one goes
  // back to the list, which keeps its folder and reloads its folders when focused (see §4 of the sheet)
  React.useLayoutEffect(() => {
    const onlyMenu = mail?.trashed || isRecall;
    const menu = headerMenu({
      disabled: !onlyMenu && isLoading,
      icon: { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
      // The entries are found by their `testID`: one by `id`
      items: popupActionsMenu.map(action => toHeaderMenuAction({ ...action, testID: `mails-details-menu-${action.id}` })),
      label: I18n.get('common-edit'),
      testID: 'mails-details-menu',
    });
    navigation.setOptions({
      // The title stays hidden (see the options), but names the screen in the menu of the native back button
      ...(mail && { title: renderSubject(mail.subject, isRecall) }),
      ...headerRightActions(
        ...(onlyMenu || mail?.noReply
          ? []
          : [
              headerAction({
                disabled: isLoading,
                icon: { android: 'ui-undo', ios: { name: 'arrowshape.turn.up.left', type: 'sfSymbol' } },
                label: I18n.get('mails-details-reply'),
                onPress: onReply,
                testID: 'mails-details-reply',
              }),
            ]),
        menu,
      ),
    });
  }, [mail, isRecall, onReply, popupActionsMenu, navigation, isLoading]);

  const renderContentViewer = React.useCallback(async () => {
    if (isContentEmpty) return;
    return <RichEditorViewer content={mailContent} />;
  }, [id, isContentEmpty, mail?.folder_id, mailContent]);

  const renderRecipients = React.useCallback(() => {
    return (
      <TouchableOpacity
        onPress={() => bottomSheetModalRef.current?.present()}
        style={styles.recipients}
        disabled={infosRecipients?.ids.length === 0}>
        <SmallText numberOfLines={1} style={styles.recipientsText}>
          {infosRecipients?.text}
        </SmallText>
        {infosRecipients?.ids.length ? (
          <Svg
            name="ui-rafterDown"
            fill={theme.palette.grey.graphite}
            height={UI_SIZES.elements.icon.xsmall}
            width={UI_SIZES.elements.icon.xsmall}
          />
        ) : null}
      </TouchableOpacity>
    );
  }, [infosRecipients]);

  const renderRecall = React.useCallback(
    () => (
      <EmptyScreen
        customStyle={{ backgroundColor: theme.palette.grey.white }}
        svgImage="empty-recall"
        title={I18n.get('mails-details-recallscreentitle')}
        text={I18n.get('mails-details-recallscreentext')}
      />
    ),
    [],
  );

  const renderAttachments = React.useCallback(() => {
    if (mail!.attachments.length <= 0) return;
    // Carbonio: open attachments in web instead of using the base Attachments component
    if (isServiceMethodAvailable(mailsService.mail.redirectToWebview) && !mailsService.attachments.supportViewAttachments) {
      const onOpenWeb = async () => {
        const url = await mailsService.mail.redirectToWebview!({ folderId: mail?.folder_id ?? '', id });
        openUrl(url);
      };
      return (
        <View style={styles.attachmentsExternal}>
          {mail!.attachments.map(att => (
            <TouchableOpacity key={att.id} onPress={onOpenWeb} style={styles.attachmentExternalContainer}>
              <Svg
                name="ui-attachment"
                fill={theme.palette.grey.black}
                width={UI_SIZES.elements.icon.medium}
                height={UI_SIZES.elements.icon.medium}
              />
              <BodyText style={styles.attachmentCarbonioLabel} numberOfLines={1}>
                {att.filename || ''}
              </BodyText>
            </TouchableOpacity>
          ))}
        </View>
      );
    }
    return <Attachments session={session} attachments={convertedAttachments} />;
  }, [convertedAttachments, id, mail, session]);

  const renderOriginalContent = React.useCallback(() => {
    const navigateToOriginalContent = () => {
      navigation.navigate('mails/original-content', { id }, { pop: true });
    };

    if (!mail?.original_format_exists) return;
    return (
      <TertiaryButton
        style={styles.originalContent}
        text={I18n.get('mails-details-originalcontent')}
        action={navigateToOriginalContent}
      />
    );
  }, [id, mail?.original_format_exists, navigation]);

  const renderHistory = React.useCallback(() => {
    if (!mailHistory) return <Separator marginVertical={UI_SIZES.spacing.big} />;
    return <MailsHistoryButton content={mailHistory} />;
  }, [mailHistory]);

  const renderButtons = React.useCallback(() => {
    if (mail?.trashed || isRecallAndNotSender) return null;

    const isMultipleRecipients = infosRecipients && infosRecipients.ids.length > 1;
    const renderForwardButton = () =>
      isServiceMethodAvailable(mailsService.mail.forward) ? (
        <SecondaryButton iconLeft="ui-redo" text={I18n.get('mails-details-forward')} action={onForward} />
      ) : null;
    const renderReplyButton = () => <SecondaryButton iconLeft="ui-undo" text={I18n.get('mails-details-reply')} action={onReply} />;
    const renderReplyAllButton = () => (
      <SecondaryButton iconLeft="ui-answerall" text={I18n.get('mails-details-replyall')} action={onReplyAll} />
    );

    return (
      <View style={styles.buttons}>
        {isRecall ? (
          renderForwardButton()
        ) : (
          <>
            {!mail?.noReply && renderReplyButton()}
            {!mail?.noReply && (isMultipleRecipients ? renderReplyAllButton() : renderForwardButton())}
          </>
        )}
      </View>
    );
  }, [infosRecipients, isRecall, isRecallAndNotSender, mail?.trashed, mail?.noReply, onForward, onReply, onReplyAll]);

  const hasRecipients = React.useCallback(
    (recipients: MailsRecipients) => recipients.users.length > 0 || recipients.groups.length > 0,
    [],
  );

  const renderListRecipients = React.useCallback(
    (recipients: MailsRecipients, prefix: string) => {
      if (!hasRecipients(recipients)) return;

      const groupArray = Object.entries<MailsRecipientGroupInfo>(recipients.groups)
        .filter(([key]) => key !== 'length')
        .map(([_, value]) => value);

      return (
        <View>
          <SmallBoldText style={styles.bottomSheetPrefix}>{I18n.get(prefix)}</SmallBoldText>

          {recipients.users.length > 0 && recipients.users.map(user => <MailsRecipientUserItem key={user.id} item={user} />)}

          {groupArray.length > 0 && groupArray.map(group => <MailsRecipientGroupItem key={group.id} item={group} />)}
        </View>
      );
    },
    [hasRecipients],
  );

  const renderDetailsRecipients = React.useCallback(
    () => (
      <GHScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.contentBottomSheet}>
          {renderListRecipients(mail!.to, 'mails-prefixto')}
          {hasRecipients(mail!.to) && hasRecipients(mail!.cc) ? <Separator marginVertical={UI_SIZES.spacing.medium} /> : null}
          {renderListRecipients(mail!.cc, 'mails-prefixcc')}
          {hasRecipients(mail!.cc) && hasRecipients(mail!.cci) ? <Separator marginVertical={UI_SIZES.spacing.medium} /> : null}
          {renderListRecipients(mail!.cci, 'mails-prefixcci')}
        </View>
      </GHScrollView>
    ),
    [mail, renderListRecipients, hasRecipients],
  );

  const renderCreateFolder = React.useCallback(
    () => (
      <MailsInputBottomSheet
        title={I18n.get('mails-list-newfolder')}
        onSend={onCreateNewFolder}
        inputLabel={I18n.get('mails-list-newfolderlabel')}
        inputPlaceholder={I18n.get('mails-list-newfolderplaceholder')}
      />
    ),
    [onCreateNewFolder],
  );

  const renderMoveFolder = React.useCallback(
    () =>
      isServiceMethodAvailable(mailsService.mail.moveToFolder) ? (
        <MailsMoveBottomSheet
          onMove={onMove}
          folders={folders}
          mailFolderId={mail!.folder_id}
          onPressCreateFolderButton={
            isServiceMethodAvailable(mailsService.folder.create) ? () => setTypeModal(MailsListTypeModal.CREATE) : undefined
          }
        />
      ) : null,
    [folders, mail, onMove],
  );

  const renderContentBottomSheet = React.useCallback(() => {
    switch (typeModal) {
      case MailsListTypeModal.CREATE:
        return renderCreateFolder();
      case MailsListTypeModal.MOVE:
        return renderMoveFolder();
      default:
        return renderDetailsRecipients();
    }
  }, [typeModal, renderCreateFolder, renderMoveFolder, renderDetailsRecipients]);

  const headerHeight = useHeaderHeight();
  const bottomSheetTopMargin = UI_SIZES.spacing.medium;
  const { bottom } = useSafeAreaInsets();

  const renderBottomSheet = React.useCallback(() => {
    const maxHeight = UI_SIZES.screen.height - headerHeight - bottomSheetTopMargin;
    return (
      <BottomSheetModal
        ref={bottomSheetModalRef}
        onDismiss={onDismissBottomSheet}
        maxDynamicContentSize={maxHeight}
        snapPoints={[maxHeight]}>
        <View style={{ maxHeight: maxHeight - 24 - bottom }}>{renderContentBottomSheet()}</View>
      </BottomSheetModal>
    );
  }, [bottom, bottomSheetTopMargin, headerHeight, onDismissBottomSheet, renderContentBottomSheet]);

  const renderRederictToWebview = React.useCallback(() => {
    if (!isServiceMethodAvailable(mailsService.mail.redirectToWebview)) return null;
    const onRedirect = async () => {
      const url = await mailsService.mail.redirectToWebview!({ folderId: mail?.folder_id ?? '', id });
      openUrl(url);
    };
    return (
      <AlertCard
        type="info"
        style={styles.redirectToWebview}
        text={
          <SmallText>
            {I18n.get('mails-details-redirecttowebview')}{' '}
            <NestedActionText onPress={onRedirect}>{I18n.get('mails-details-button-redirecttowebview')}</NestedActionText>
          </SmallText>
        }
      />
    );
  }, [id, mail]);

  const renderContent = React.useCallback(() => {
    if (error) return <EmptyContentScreen />;
    return (
      <PageView>
        <ScrollView style={styles.page}>
          <HeadingXSText>{renderSubject(mail?.subject, isRecall)}</HeadingXSText>
          <View style={styles.topInfos}>
            <SingleAvatar size="lg" userId={mail?.from.id} />
            <View style={styles.topInfosText}>
              <View style={styles.sender}>
                <TouchableOpacity
                  style={styles.touchableSender}
                  onPress={() =>
                    mail?.from.profile !== AccountType.External && navigation.navigate('user/profile', { userId: mail?.from.id })
                  }>
                  <SmallBoldText style={styles.senderName} numberOfLines={1} ellipsizeMode="tail">
                    {mail?.from.displayName}
                  </SmallBoldText>
                </TouchableOpacity>
                <SmallItalicText>{displayPastDate(moment(mail?.date))}</SmallItalicText>
              </View>
              {renderRecipients()}
            </View>
          </View>
          {isRecallAndNotSender ? (
            renderRecall()
          ) : (
            <>
              {renderContentViewer()}
              {renderAttachments()}
              {renderOriginalContent()}
              {renderHistory()}
              {renderRederictToWebview()}
              {renderButtons()}
              {mail?.noReply && (
                <AlertCard
                  type="warning"
                  text={
                    mail.from.id === currentUserId
                      ? I18n.get('mails-no-reply-disabled-sender-info-text')
                      : I18n.get('mails-no-reply-disabled-info-text')
                  }
                />
              )}
            </>
          )}
        </ScrollView>
        {renderBottomSheet()}
      </PageView>
    );
  }, [
    error,
    mail,
    currentUserId,
    isRecall,
    renderRecipients,
    isRecallAndNotSender,
    renderRecall,
    renderContentViewer,
    renderAttachments,
    renderOriginalContent,
    renderHistory,
    renderButtons,
    renderBottomSheet,
    navigation,
    renderRederictToWebview,
  ]);

  return (
    <ContentLoader
      loadContent={loadData}
      renderContent={renderContent}
      renderError={() => <EmptyConnectionScreen />}
      renderLoading={() => <MailsPlaceholderDetails />}
    />
  );
};

const mapStateToProps = (_state: IGlobalState, { session }: { session: AuthActiveAccount }) => ({ session });

const MailsDetailsScreen = withSession<StaticScreenProps<MailsDetailsScreenNavParams>>(
  connect(mapStateToProps)(MailsDetailsScreenContainer),
);
MailsDetailsScreen.displayName = 'MailsDetailsScreen';

export default defineScreen({
  // The title is hidden, as before (`title: ''` would show the name of the route): the subject of the mail, set once it is loaded, is
  // only the label of the screen in the menu of the native back button
  options: () => ({ headerTitle: () => '' }),
  screen: MailsDetailsScreen,
});
