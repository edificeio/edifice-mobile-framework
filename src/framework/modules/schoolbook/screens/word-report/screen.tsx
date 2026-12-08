/**
 * Schoolbook word report
 */
import React from 'react';
import { RefreshControl, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import { connect } from 'react-redux';

import { defineScreen, useFocusEffect, useNavigation } from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import SecondaryButton from '~/framework/components/buttons/secondary';
import { ResourceView } from '~/framework/components/card';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import FlatList from '~/framework/components/list/flat-list';
import { LoadingIndicator } from '~/framework/components/loading';
import ScrollView from '~/framework/components/scrollView';
import { CaptionBoldText, CaptionItalicText, CaptionText, HeadingSText, SmallText } from '~/framework/components/text';
import Toast from '~/framework/components/toast';
import UserList from '~/framework/components/UserList';
import { IAcknowledgment, IWordReport } from '~/framework/modules/schoolbook/model';
import { canResendWord, getStudentsByAcknowledgementForTeacher } from '~/framework/modules/schoolbook/model/business';
import styles from '~/framework/modules/schoolbook/screens/word-report/styles';
import type {
  SchoolbookWordReportScreenNavParams,
  SchoolbookWordReportScreenProps,
} from '~/framework/modules/schoolbook/screens/word-report/types';
import { schoolbookService } from '~/framework/modules/schoolbook/service';
import { displayPastDate } from '~/framework/util/date';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { withSession } from '~/modules/auth/hoc';
import { AuthActiveAccount } from '~/modules/auth/model';
import { SingleAvatar } from '~/ui/avatars/SingleAvatar';
import { I18n } from '~/util/i18n';

// COMPONENT ======================================================================================

// Explicit return type: inferred, it would depend on the routes, typed from this screen (circular types)
const SchoolbookWordReportScreenContainer = (props: SchoolbookWordReportScreenProps): React.JSX.Element | undefined => {
  const navigation = useNavigation();
  const session = props.session;
  const [schoolbookWordId, setSchoolbookWordId] = React.useState('');
  const [schoolbookWord, setSchoolbookWord] = React.useState({} as IWordReport);
  const [loadingState, setLoadingState] = React.useState(props.initialLoadingState ?? AsyncPagedLoadingState.PRISTINE);

  // EVENTS =====================================================================================

  const getSchoolbookWordId = React.useCallback(async () => {
    const wordId = props.route.params.schoolbookWordId;
    if (!wordId) throw new Error('missing schoolbookWordId');
    setSchoolbookWordId(wordId);
    return wordId;
  }, [props.route.params.schoolbookWordId]);

  const fetchSchoolbookWord = React.useCallback(
    async wordId => {
      if (!session) throw new Error('missing session');
      const word = await schoolbookService.word.get(session, wordId);
      setSchoolbookWord(word);
    },
    [session],
  );

  // The reminder is sent once confirmed in its modal
  const sendSchoolbookWordReminder = React.useCallback(async () => {
    if (!(await navigation.navigateAsync('schoolbook/word-reminder'))) return;
    try {
      if (!session) throw new Error('missing session');
      await schoolbookService.word.resend(session, schoolbookWordId);
      Toast.showInfo(I18n.get('schoolbook-wordreport-remindertoast-text'));
    } catch {
      Toast.showError(I18n.get('schoolbook-wordreport-error-text'));
    }
  }, [navigation, schoolbookWordId, session]);

  // LOADER =====================================================================================

  // ToDo : Make this in a useLoadingState or <ContentLoader/>.

  const loadingRef = React.useRef<AsyncPagedLoadingState>();
  loadingRef.current = loadingState;
  // /!\ Need to use Ref of the state because of hooks Closure issue. @see https://stackoverflow.com/a/56554056/6111343

  const reload = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.RETRY);
    getSchoolbookWordId()
      .then(wordId => fetchSchoolbookWord(wordId))
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
  }, [fetchSchoolbookWord, getSchoolbookWordId]);

  // Loaded the first time the screen is focused, then refreshed silently each time it comes back
  const fetchOnFocus = () => {
    const init = () => {
      setLoadingState(AsyncPagedLoadingState.INIT);
      getSchoolbookWordId()
        .then(wordId => fetchSchoolbookWord(wordId))
        .then(() =>
          navigation.setOptions({
            title: schoolbookWord?.word?.title || I18n.get('schoolbook-wordreport-appname'),
          }),
        )
        .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
        .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
    };
    const refreshSilent = () => {
      setLoadingState(AsyncPagedLoadingState.REFRESH_SILENT);
      getSchoolbookWordId()
        .then(wordId => fetchSchoolbookWord(wordId))
        .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
        .catch(() => setLoadingState(AsyncPagedLoadingState.REFRESH_FAILED));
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

  const renderSchoolbookWordReport = React.useCallback(() => {
    const acknowledgementsString = (ackNumber: number, total: number) =>
      `${ackNumber}/${total} ${I18n.get(ackNumber === 1 ? 'schoolbook-wordreport-acknowledgement' : 'schoolbook-wordreport-acknowledgements').toLowerCase()}`;
    const unacknowledgementsString = (ackNumber: number, total: number) =>
      `${total - ackNumber}/${total} ${I18n.get(
        total - ackNumber === 1 ? 'schoolbook-wordreport-unacknowledgement' : 'schoolbook-wordreport-unacknowledgements',
      ).toLowerCase()}`;
    const acknowledgedByString = (acknowledgments: IAcknowledgment[]) =>
      `${I18n.get('schoolbook-wordreport-acknowledgedby')}${acknowledgments?.map(
        acknowledgment => ` ${acknowledgment.parentName}`,
      )}`;

    const acknowledgedByTextMaxLines = 1;
    const word = schoolbookWord?.word;
    const report = schoolbookWord?.report;
    const studentsByAcknowledgementForTeacher = getStudentsByAcknowledgementForTeacher(report);
    const unacknowledgedStudents = studentsByAcknowledgementForTeacher?.unacknowledged?.map(student => ({
      id: student.owner,
      name: student.ownerName,
    }));
    const acknowledgedStudents = studentsByAcknowledgementForTeacher?.acknowledged;
    const hasUnacknowledgedStudents = unacknowledgedStudents?.length;
    const hasAcknowledgedStudents = acknowledgedStudents?.length;
    const hasSchoolbookWordResendRights = session && canResendWord(word, session);

    return (
      <ScrollView>
        <ResourceView>
          {hasAcknowledgedStudents ? (
            <>
              <HeadingSText style={styles.acknowledgementsTitle}>
                {acknowledgementsString(word?.ackNumber, word?.total)}
              </HeadingSText>
              <SmallText style={styles.acknowledgementsText}>{I18n.get('schoolbook-wordreport-relativesdidacknowledge')}</SmallText>
              <FlatList
                bottomInset={false}
                style={styles.list}
                contentContainerStyle={styles.acknowledgedStudentsContentContainer}
                data={acknowledgedStudents}
                initialNumToRender={acknowledgedStudents.length}
                keyExtractor={item => item.owner}
                renderItem={({ index, item }) => {
                  const isLastAcknowledgedStudent = index === acknowledgedStudents?.length - 1;
                  return (
                    <View
                      style={[
                        styles.acknowledgedStudentContainer,
                        isLastAcknowledgedStudent ? styles.borderBottomWidthZero : styles.borderBottomWidthOne,
                      ]}>
                      <View style={styles.acknowledgedStudentSubContainer}>
                        <SingleAvatar status={undefined} size={24} userId={item.owner} />
                        <View style={styles.acknowledgedStudentInfos}>
                          <SmallText numberOfLines={1}>{item.ownerName}</SmallText>
                          <CaptionText numberOfLines={acknowledgedByTextMaxLines} style={styles.acknowledgedBy}>
                            {acknowledgedByString(item.acknowledgments)}
                          </CaptionText>
                          {item.responses?.map((response, responseIndex) => {
                            const isLastResponse = item.responses && item.responses.length - 1 === responseIndex;
                            return (
                              <View
                                style={[
                                  styles.responseContainer,
                                  isLastResponse ? styles.marginBottomZero : styles.marginBottomTiny,
                                ]}>
                                <View style={styles.responseSubContainer}>
                                  <SingleAvatar status={undefined} size={24} userId={response.owner} />
                                  <View style={styles.responseInfosContainer}>
                                    <View style={styles.responseInfos}>
                                      <CaptionBoldText numberOfLines={1} style={styles.responseParentName}>
                                        {response.parentName}
                                      </CaptionBoldText>
                                      <CaptionItalicText style={styles.responseDate}>
                                        {displayPastDate(response.modified)}
                                      </CaptionItalicText>
                                    </View>
                                    <CaptionText>{response.comment}</CaptionText>
                                  </View>
                                </View>
                              </View>
                            );
                          })}
                        </View>
                      </View>
                    </View>
                  );
                }}
              />
            </>
          ) : null}
          {hasUnacknowledgedStudents ? (
            <>
              <View
                style={[
                  styles.unacknowledgementsHeader,
                  {
                    marginTop: hasAcknowledgedStudents ? UI_SIZES.spacing.tiny + UI_SIZES.spacing.medium : UI_SIZES.spacing.tiny,
                  },
                ]}>
                <HeadingSText>{unacknowledgementsString(word?.ackNumber, word?.total)}</HeadingSText>
                {hasSchoolbookWordResendRights ? (
                  <SecondaryButton
                    text={I18n.get('schoolbook-wordreport-reminder')}
                    iconRight="pictos-send"
                    action={sendSchoolbookWordReminder}
                  />
                ) : null}
              </View>
              <SmallText style={styles.unacknowledgementsText}>
                {`${I18n.get('schoolbook-wordreport-relativesdidnotacknowledge')}${
                  hasSchoolbookWordResendRights ? ' ' + I18n.get('schoolbook-wordreport-reminderpossible') : ''
                }`}
              </SmallText>
              <UserList
                data={unacknowledgedStudents}
                initialNumToRender={unacknowledgedStudents.length}
                avatarSize={24}
                style={styles.list}
                contentContainerStyle={styles.userListContainer}
                customItemStyle={styles.userListItem}
                withSeparator
              />
            </>
          ) : null}
        </ResourceView>
      </ScrollView>
    );
  }, [schoolbookWord?.report, schoolbookWord?.word, sendSchoolbookWordReminder, session]);

  // RENDER =======================================================================================

  switch (loadingState) {
    case AsyncPagedLoadingState.DONE:
    case AsyncPagedLoadingState.REFRESH_SILENT:
    case AsyncPagedLoadingState.REFRESH_FAILED:
      return renderSchoolbookWordReport();
    case AsyncPagedLoadingState.PRISTINE:
    case AsyncPagedLoadingState.INIT:
      return <LoadingIndicator />;
    case AsyncPagedLoadingState.INIT_FAILED:
    case AsyncPagedLoadingState.RETRY:
      return renderError();
  }
};

// MAPPING ========================================================================================

const mapStateToProps = (state: IGlobalState, { session }: { session: AuthActiveAccount }) => ({
  initialLoadingState: AsyncPagedLoadingState.PRISTINE,
  session,
});

const SchoolbookWordReportScreen = withSession<StaticScreenProps<SchoolbookWordReportScreenNavParams>>(
  connect(mapStateToProps)(SchoolbookWordReportScreenContainer),
);
SchoolbookWordReportScreen.displayName = 'SchoolbookWordReportScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('schoolbook-wordreport-appname') }),
  screen: SchoolbookWordReportScreen,
});
