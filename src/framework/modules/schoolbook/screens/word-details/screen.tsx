/**
 * Schoolbook word details
 */
import React from 'react';
import { Alert, RefreshControl, ScrollView } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import { connect } from 'react-redux';

import {
  defineScreen,
  headerMenu,
  headerRightActions,
  menuAction,
  useConfirmRemove,
  useFocusEffect,
  useNavigation,
} from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import { InfoCommentField } from '~/framework/components/commentField';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import { KeyboardAvoidingView } from '~/framework/components/keyboard';
import { LoadingIndicator } from '~/framework/components/loading';
import Toast from '~/framework/components/toast';
import SchoolbookWordDetailsCard from '~/framework/modules/schoolbook/components/word-details-card';
import { IWordReport } from '~/framework/modules/schoolbook/model';
import {
  canDeleteWord,
  getIsWordAcknowledgedForParent,
  getReportByStudentForParent,
  getStudentsForTeacher,
} from '~/framework/modules/schoolbook/model/business';
import { schoolbookService } from '~/framework/modules/schoolbook/service';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { withSession } from '~/modules/auth/hoc';
import { AccountType, AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

// TYPES ==========================================================================================

export interface SchoolbookWordDetailsScreenDataProps {
  initialLoadingState: AsyncPagedLoadingState;
  session: AuthActiveAccount;
}
export type SchoolbookWordDetailsScreenNavParams = {
  schoolbookWordId: string;
  // The child of a parent; empty for the other users
  studentId: string;
};
export type SchoolbookWordDetailsScreenProps = SchoolbookWordDetailsScreenDataProps &
  StaticScreenProps<SchoolbookWordDetailsScreenNavParams>;

// COMPONENT ======================================================================================

const SchoolbookWordDetailsScreenContainer = (props: SchoolbookWordDetailsScreenProps) => {
  const navigation = useNavigation();
  const session = props.session;
  const [schoolbookWordId, setSchoolbookWordId] = React.useState('');
  const [schoolbookWord, setSchoolbookWord] = React.useState({} as IWordReport);
  const [studentId, setStudentId] = React.useState('');
  const [loadingState, setLoadingState] = React.useState(props.initialLoadingState ?? AsyncPagedLoadingState.PRISTINE);
  const [isPublishingReply, setIsPublishingReply] = React.useState(false);
  const [isAcknowledgingWord, setIsAcknowledgingWord] = React.useState(false);
  const [infoComment, setInfoComment] = React.useState<InfoCommentField>({
    changed: false,
    isPublication: false,
    type: '',
    value: '',
  });
  const isSchoolbookWordRendered =
    loadingState === AsyncPagedLoadingState.DONE ||
    loadingState === AsyncPagedLoadingState.REFRESH_SILENT ||
    loadingState === AsyncPagedLoadingState.REFRESH_FAILED;
  const detailsCardRef: { current: any } = React.useRef();
  const userId = session?.user?.id;
  const userType = session?.user?.type;
  const isTeacher = userType === AccountType.Teacher || userType === AccountType.Personnel;
  const isParent = userType === AccountType.Relative;

  // EVENTS =====================================================================================

  const getSchoolbookWordIds = React.useCallback(async () => {
    const paramsSchoolbookWordId = props.route.params.schoolbookWordId;
    const paramsStudentId = props.route.params.studentId;
    if (!paramsSchoolbookWordId || (isParent && !paramsStudentId)) {
      throw new Error(`missing schoolbookWordId or studentId : ${{ paramsSchoolbookWordId, paramsStudentId }}`);
    }
    const ids = { schoolbookWordId: paramsSchoolbookWordId, studentId: paramsStudentId };
    setSchoolbookWordId(ids.schoolbookWordId);
    if (isParent) setStudentId(ids.studentId);
    return ids.schoolbookWordId;
  }, [isParent, props.route.params.schoolbookWordId, props.route.params.studentId]);

  const fetchSchoolbookWord = React.useCallback(
    async wordId => {
      if (!session) throw new Error('missing session');
      const word = await schoolbookService.word.get(session, wordId);
      setSchoolbookWord(word);
    },
    [session],
  );

  const refreshSilent = React.useCallback(async () => {
    setLoadingState(AsyncPagedLoadingState.REFRESH_SILENT);
    try {
      const wordId = await getSchoolbookWordIds();
      await fetchSchoolbookWord(wordId);
      return setLoadingState(AsyncPagedLoadingState.DONE);
    } catch {
      return setLoadingState(AsyncPagedLoadingState.REFRESH_FAILED);
    }
  }, [fetchSchoolbookWord, getSchoolbookWordIds]);

  const acknowledgeSchoolbookWord = React.useCallback(async () => {
    try {
      setIsAcknowledgingWord(true);
      if (!session) throw new Error('missing session');
      await schoolbookService.word.acknowledge(session, schoolbookWordId, studentId);
      refreshSilent();
    } catch {
      setIsAcknowledgingWord(false);
      Toast.showError(I18n.get('schoolbook-worddetails-error-text'));
    }
  }, [refreshSilent, schoolbookWordId, session, studentId]);

  const replyToSchoolbookWord = React.useCallback(
    async (comment: string, commentId?: string) => {
      try {
        setIsPublishingReply(true);
        if (!session) throw new Error('missing session');
        if (commentId) {
          await schoolbookService.word.updateReply(session, schoolbookWordId, commentId, comment);
          // detailsCardRef?.current?.cardSelectedCommentFieldRef()?.setIsEditingFalse();
        } else {
          await schoolbookService.word.reply(session, schoolbookWordId, studentId, comment);
        }
        await refreshSilent();
        if (!commentId) {
          // Note #1: setTimeout is used to wait for the ScrollView height to update (after a response is added).
          // Note #2: scrollToEnd seems to become less precise once there is lots of data.
          setTimeout(() => detailsCardRef?.current?.scrollToEnd(), 1000);
        }
      } catch {
        Toast.showError(I18n.get('schoolbook-worddetails-error-text'));
      } finally {
        setIsPublishingReply(false);
      }
    },
    [refreshSilent, schoolbookWordId, session, studentId],
  );

  // Bodies without `return`: the type of the callbacks must not depend on the routes, typed from this screen (circular types)
  const openSchoolbookWordReport = React.useCallback(() => {
    navigation.navigate('schoolbook/word-report', {
      schoolbookWordId,
    });
  }, [navigation, schoolbookWordId]);

  const openSchoolbookWordRecipients = React.useCallback(() => {
    navigation.navigate('schoolbook/word-recipients', {
      students:
        getStudentsForTeacher(schoolbookWord.report)?.map(student => ({ id: student.owner, name: student.ownerName })) ?? [],
    });
  }, [navigation, schoolbookWord.report]);

  // LOADER =====================================================================================

  // ToDo : Make this in a useLoadingState or <ContentLoader/>.

  const loadingRef = React.useRef<AsyncPagedLoadingState>();
  loadingRef.current = loadingState;
  // /!\ Need to use Ref of the state because of hooks Closure issue. @see https://stackoverflow.com/a/56554056/6111343

  const reload = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.RETRY);
    getSchoolbookWordIds()
      .then(wordId => fetchSchoolbookWord(wordId))
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
  }, [fetchSchoolbookWord, getSchoolbookWordIds]);

  // The menu « delete » is shown once the word is loaded, to its author and to the users with the right to delete it
  React.useLayoutEffect(() => {
    const deleteSchoolbookWord = async () => {
      try {
        if (!session) throw new Error('missing session');
        await schoolbookService.word.delete(session, schoolbookWordId);
        navigation.goBack();
      } catch {
        Toast.showError(I18n.get('schoolbook-worddetails-error-text'));
      }
    };
    const showDeleteSchoolbookWordAlert = () =>
      Alert.alert(I18n.get('schoolbook-worddetails-deletealert-title'), I18n.get('schoolbook-worddetails-deletealert-text'), [
        {
          style: 'default',
          text: I18n.get('common-cancel'),
        },
        {
          onPress: () => deleteSchoolbookWord(),
          style: 'destructive',
          text: I18n.get('common-delete'),
        },
      ]);
    const canDeleteSchoolbookWord = session && canDeleteWord(schoolbookWord?.word, session);
    navigation.setOptions(
      headerRightActions(
        ...(isSchoolbookWordRendered && canDeleteSchoolbookWord
          ? [
              headerMenu({
                icon: { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
                items: [
                  menuAction({
                    destructive: true,
                    icon: { android: 'ic_delete_item', ios: { name: 'trash', type: 'sfSymbol' } },
                    label: I18n.get('common-delete'),
                    onPress: showDeleteSchoolbookWordAlert,
                    testID: 'schoolbook-worddetails-delete',
                  }),
                ],
                // ToDo(schoolbook-migration): a translation of « options » for screen readers (none in the app yet)
                label: I18n.get('common-edit'),
                testID: 'schoolbook-worddetails-options',
              }),
            ]
          : []),
      ),
    );
  }, [isSchoolbookWordRendered, navigation, schoolbookWord?.word, schoolbookWordId, session]);

  // Leaving the word asks a confirmation: first to a parent that didn't acknowledge it, then when a reply is being written
  const reportByStudentForParent = getReportByStudentForParent(studentId, schoolbookWord.report);
  const isWordAcknowledgedForParent =
    userId && reportByStudentForParent && getIsWordAcknowledgedForParent(userId, reportByStudentForParent?.acknowledgments);
  const mustAcknowledge = isSchoolbookWordRendered && isParent && !isWordAcknowledgedForParent;
  useConfirmRemove(
    mustAcknowledge || infoComment.changed,
    mustAcknowledge
      ? {
          text: I18n.get('schoolbook-worddetails-alertAcknowledge-text'),
          title: I18n.get('schoolbook-worddetails-alertAcknowledge-title'),
        }
      : {
          text: I18n.get(
            infoComment.isPublication
              ? `schoolbook-worddetails-${infoComment.type}-confirmation-unsaved-publication`
              : `schoolbook-worddetails-${infoComment.type}-confirmation-unsaved-modification`,
          ),
          title: I18n.get(
            infoComment.isPublication
              ? 'schoolbook-worddetails-confirmation-unsaved-publication'
              : 'schoolbook-worddetails-confirmation-unsaved-modification',
          ),
        },
  );

  // Loaded the first time the screen is focused, then refreshed silently each time it comes back
  const fetchOnFocus = () => {
    const init = () => {
      setLoadingState(AsyncPagedLoadingState.INIT);
      getSchoolbookWordIds()
        .then(wordId => fetchSchoolbookWord(wordId))
        .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
        .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
    };
    if (loadingRef.current === AsyncPagedLoadingState.PRISTINE) init();
    else refreshSilent();
  };
  // The effect must not run again while the screen stays focused: it reads the last `fetchOnFocus` through a ref
  const fetchOnFocusRef = React.useRef(fetchOnFocus);
  fetchOnFocusRef.current = fetchOnFocus;
  useFocusEffect(
    React.useCallback(() => {
      fetchOnFocusRef.current();
    }, []),
  );

  // ERROR ========================================================================================

  const renderError = React.useCallback(() => {
    return (
      <ScrollView refreshControl={<RefreshControl refreshing={loadingState === AsyncPagedLoadingState.RETRY} onRefresh={reload} />}>
        <EmptyContentScreen />
      </ScrollView>
    );
  }, [loadingState, reload]);

  // SCHOOLBOOK WORD DETAILS =========================================================================

  const onPublishReply = React.useCallback(
    (comment, commentId) => {
      replyToSchoolbookWord(comment, commentId);
    },
    [replyToSchoolbookWord],
  );

  const onEditComment = React.useCallback(data => {
    setInfoComment(data);
  }, []);

  const action = React.useCallback(
    () => (isTeacher ? openSchoolbookWordReport() : isParent ? acknowledgeSchoolbookWord() : undefined),
    [acknowledgeSchoolbookWord, isParent, isTeacher, openSchoolbookWordReport],
  );

  const renderSchoolbookWordDetails = React.useCallback(() => {
    return (
      <SchoolbookWordDetailsCard
        ref={detailsCardRef}
        action={action}
        userType={userType}
        userId={userId}
        studentId={studentId}
        schoolbookWord={schoolbookWord}
        isPublishingReply={isPublishingReply}
        isAcknowledgingWord={isAcknowledgingWord}
        onPublishReply={onPublishReply}
        onEditComment={onEditComment}
        onOpenRecipients={openSchoolbookWordRecipients}
      />
    );
  }, [
    action,
    isAcknowledgingWord,
    isPublishingReply,
    onEditComment,
    onPublishReply,
    openSchoolbookWordRecipients,
    schoolbookWord,
    studentId,
    userId,
    userType,
  ]);

  // RENDER =======================================================================================

  const renderPage = React.useCallback(() => {
    switch (loadingState) {
      case AsyncPagedLoadingState.DONE:
      case AsyncPagedLoadingState.REFRESH_SILENT:
      case AsyncPagedLoadingState.REFRESH_FAILED:
        return renderSchoolbookWordDetails();
      case AsyncPagedLoadingState.PRISTINE:
      case AsyncPagedLoadingState.INIT:
        return <LoadingIndicator />;
      case AsyncPagedLoadingState.INIT_FAILED:
      case AsyncPagedLoadingState.RETRY:
        return renderError();
    }
  }, [loadingState, renderError, renderSchoolbookWordDetails]);

  return <KeyboardAvoidingView>{renderPage()}</KeyboardAvoidingView>;
};

// MAPPING ========================================================================================

const mapStateToProps = (state: IGlobalState, { session }: { session: AuthActiveAccount }) => ({
  initialLoadingState: AsyncPagedLoadingState.PRISTINE,
  session,
});

const SchoolbookWordDetailsScreen = withSession<StaticScreenProps<SchoolbookWordDetailsScreenNavParams>>(
  connect(mapStateToProps)(SchoolbookWordDetailsScreenContainer),
);
SchoolbookWordDetailsScreen.displayName = 'SchoolbookWordDetailsScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('schoolbook-worddetails-appname') }),
  screen: SchoolbookWordDetailsScreen,
});
