/**
 * Schoolbook word list
 */
import React from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import moment from 'moment';
import { connect } from 'react-redux';

import { defineScreen, headerMenu, headerRightActions, menuAction, useFocusEffect, useNavigation } from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyContentScreen, EmptyScreen } from '~/framework/components/empty-screens';
import FlatList from '~/framework/components/list/flat-list';
import { LoadingIndicator } from '~/framework/components/loading';
import UserList, { IUserListItem } from '~/framework/components/UserList';
import { SchoolbookWordSummaryCard } from '~/framework/modules/schoolbook/components/word-summary-card';
import {
  IChildrenWithUnacknowledgedWordsCount,
  IChildWithUnacknowledgedWordsCount,
  IStudentAndParentWord,
  IStudentAndParentWordList,
  ITeacherWord,
  ITeacherWordList,
} from '~/framework/modules/schoolbook/model';
import { canCreateWord } from '~/framework/modules/schoolbook/model/business';
import { schoolbookService } from '~/framework/modules/schoolbook/service';
import { openUrl } from '~/framework/util/linking';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { withSession } from '~/modules/auth/hoc';
import { AccountType, AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

//FIXME: create/move to styles.ts
const styles = {
  schoolbookWordListContentContainer: { flexGrow: 1 },
};

// TYPES ==========================================================================================

export interface ISchoolbookWordListScreenDataProps {
  initialLoadingState: AsyncPagedLoadingState;
  session: AuthActiveAccount;
}
export type ISchoolbookWordListScreenProps = ISchoolbookWordListScreenDataProps;

// UTILS ==========================================================================================

const getChildIdWithNewestWord = (
  childrenWithUnacknowledgedWordsCount: IChildrenWithUnacknowledgedWordsCount,
  childrenWordLists: IStudentAndParentWordList[],
) => {
  const newestWordDates = childrenWordLists
    ?.map((childWordList, index) => ({
      index,
      sendingDate: childWordList && childWordList[0]?.sendingDate,
    }))
    ?.filter(newestWordDate => newestWordDate.sendingDate);
  const sortedNewestWordDates = newestWordDates?.sort((a, b) => moment(a.sendingDate).diff(b.sendingDate));
  const newestWordDate = sortedNewestWordDates && sortedNewestWordDates[sortedNewestWordDates.length - 1];
  const childWithNewestWord =
    childrenWithUnacknowledgedWordsCount && newestWordDate && childrenWithUnacknowledgedWordsCount[newestWordDate.index];
  const childIdWithNewestWord = childWithNewestWord?.id;
  return childIdWithNewestWord;
};

// COMPONENT ======================================================================================

// Explicit return type: inferred, it would depend on the routes, typed from this screen (circular types)
const SchoolbookWordListScreenContainer = (props: ISchoolbookWordListScreenProps): React.JSX.Element => {
  const navigation = useNavigation();
  const session = props.session;
  const userId = session?.user?.id;
  const userType = session?.user?.type;
  const isTeacher = userType === AccountType.Teacher || userType === AccountType.Personnel;
  const isParent = userType === AccountType.Relative;
  // add isTeacher bc relative have right in session.rights.authorizedActions and we don't want to display context menu for them
  const hasSchoolbookWordCreationRights = session && canCreateWord(session.rights.authorizedActions) && isTeacher;

  // EVENTS =====================================================================================

  const [schoolbookWords, setSchoolbookWords] = React.useState(
    isParent ? ({} as { [key: string]: IStudentAndParentWordList }) : ([] as ITeacherWordList | IStudentAndParentWordList),
  );
  const [children, setChildren] = React.useState([] as IChildrenWithUnacknowledgedWordsCount);
  const [selectedChildId, setSelectedChildId] = React.useState('');
  const [nextPageToFetch, setNextPageToFetch] = React.useState<number | { [key: string]: number }>(0);
  const [pagingSize, setPagingSize] = React.useState<number | undefined>(undefined);

  // Fetch a page of schoolbook words.
  // Auto-increment nextPageNumber unless `fromStart` is provided.
  // If `flushAfter` is also provided along `fromStart`, all content after the loaded page will be erased.
  const fetchPage = React.useCallback(
    async (fromStart?: boolean, flushAfter?: boolean, childId?: string) => {
      const studentId = isParent ? childId || selectedChildId : userId;
      if (!studentId) throw new Error('missing studentId');
      if (!session) throw new Error('missing session');
      const pageToFetch = fromStart ? 0 : isParent ? nextPageToFetch[studentId] : nextPageToFetch; // If page is not defined, automatically fetch the next page
      const newSchoolbookWords = isTeacher
        ? await schoolbookService.list.teacher(session, pageToFetch)
        : await schoolbookService.list.studentAndParent(session, pageToFetch, studentId);

      let computedPagingSize = pagingSize;
      if (!computedPagingSize) {
        setPagingSize(newSchoolbookWords.length);
        computedPagingSize = newSchoolbookWords.length;
      }
      if (computedPagingSize) {
        if (newSchoolbookWords.length) {
          setSchoolbookWords(prevState => {
            return isParent
              ? {
                  ...prevState,
                  [studentId]: [
                    ...(prevState[studentId]?.slice(0, (computedPagingSize as number) * pageToFetch) || []),
                    ...newSchoolbookWords,
                    ...(flushAfter ? [] : prevState[studentId].slice((computedPagingSize as number) * (pageToFetch + 1))),
                  ],
                }
              : [
                  ...(schoolbookWords ? schoolbookWords.slice(0, (computedPagingSize as number) * pageToFetch) : []),
                  ...newSchoolbookWords,
                  ...(flushAfter
                    ? []
                    : schoolbookWords
                      ? schoolbookWords.slice((computedPagingSize as number) * (pageToFetch + 1))
                      : []),
                ];
          });
        }
        const newNextPageToFetch = !fromStart
          ? newSchoolbookWords.length === 0 || newSchoolbookWords.length < computedPagingSize
            ? -1
            : pageToFetch + 1
          : flushAfter
            ? 1
            : undefined;
        if (newNextPageToFetch) {
          setNextPageToFetch(prevState => {
            return isParent
              ? {
                  ...prevState,
                  [studentId]: newNextPageToFetch,
                }
              : newNextPageToFetch;
          });
        }
        // Only increment pagecount when fromStart is not specified
        return newSchoolbookWords;
      } else {
        setNextPageToFetch(prevState => {
          return isParent
            ? {
                ...prevState,
                [studentId]: -1,
              }
            : -1;
        });
      }
    },
    [isParent, isTeacher, nextPageToFetch, pagingSize, schoolbookWords, selectedChildId, session, userId],
  );

  const fetchFromStart = React.useCallback(
    async (isFirstFetch?: boolean) => {
      if (isParent) {
        // Fetch children information for parent
        const fetchParentChildren = async () => {
          if (!userId) throw new Error('missing userId');
          const childrenByStructure = session.user.children;
          const allChildren = childrenByStructure?.map(structure => structure.children)?.flat();
          const formattedAllChildren = allChildren?.map(child => ({
            id: child.id,
            name: child.firstName || child.displayName,
          }));
          const wordsCountPromises = formattedAllChildren?.map(child =>
            schoolbookService.list.parentUnacknowledgedWordsCount(session, child.id),
          );
          const childrenUnacknowledgedWordsCount = wordsCountPromises && (await Promise.all(wordsCountPromises));
          const childrenWithUnacknowledgedWordsCount = formattedAllChildren?.map((child, index) => ({
            ...child,
            unacknowledgedWordsCount: (childrenUnacknowledgedWordsCount && childrenUnacknowledgedWordsCount[index]) || 0,
          }));
          if (childrenWithUnacknowledgedWordsCount) setChildren(childrenWithUnacknowledgedWordsCount);
          return childrenWithUnacknowledgedWordsCount;
        };

        const fetchedChildren = await fetchParentChildren();
        if (fetchedChildren?.length === 1) {
          const singleChildId = fetchedChildren[0]?.id;
          await fetchPage(true, true, singleChildId);
          if (isFirstFetch) setSelectedChildId(singleChildId);
        } else {
          const childrenWordListPromises = fetchedChildren?.map(fetchedChild => fetchPage(true, true, fetchedChild.id));
          const childrenWordLists =
            childrenWordListPromises && ((await Promise.all(childrenWordListPromises)) as IStudentAndParentWordList[]);
          const childToSelect =
            fetchedChildren &&
            ((childrenWordLists && getChildIdWithNewestWord(fetchedChildren, childrenWordLists)) || fetchedChildren[0]?.id);
          if (isFirstFetch && childToSelect) setSelectedChildId(childToSelect);
        }
      } else await fetchPage(true, true);
    },
    [fetchPage, isParent, session, userId],
  );

  // A body without `return`: the type of the callback must not depend on the routes, typed from this screen (circular types)
  const openSchoolbookWord = React.useCallback(
    (schoolbookWordId: string) => {
      navigation.navigate('schoolbook/word-details', {
        schoolbookWordId,
        studentId: selectedChildId,
      });
    },
    [navigation, selectedChildId],
  );

  // LOADER =====================================================================================

  // ToDo : Make this in a useLoadingState or <ContentLoader/>.

  const [loadingState, setLoadingState] = React.useState(props.initialLoadingState ?? AsyncPagedLoadingState.PRISTINE);
  const loadingRef = React.useRef<AsyncPagedLoadingState>();
  loadingRef.current = loadingState;
  // /!\ Need to use Ref of the state because of hooks Closure issue. @see https://stackoverflow.com/a/56554056/6111343

  const reload = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.RETRY);
    fetchFromStart(true)
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
  }, [fetchFromStart]);

  const refresh = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.REFRESH);
    fetchFromStart()
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.REFRESH_FAILED));
  }, [fetchFromStart]);

  const fetchNextPage = React.useCallback(() => {
    setLoadingState(AsyncPagedLoadingState.FETCH_NEXT);
    fetchPage()
      .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
      .catch(() => setLoadingState(AsyncPagedLoadingState.FETCH_NEXT_FAILED));
  }, [fetchPage]);

  // The menu « create a word » (on the web) is shown once the list is loaded, to the teachers who have the right
  React.useLayoutEffect(() => {
    const isMenuShown =
      hasSchoolbookWordCreationRights &&
      (loadingState === AsyncPagedLoadingState.DONE || loadingState === AsyncPagedLoadingState.REFRESH);
    navigation.setOptions(
      headerRightActions(
        ...(isMenuShown
          ? [
              headerMenu({
                icon: { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
                items: [
                  menuAction({
                    icon: { android: 'ic_open_in_browser', ios: { name: 'arrow.up.right', type: 'sfSymbol' } },
                    label: I18n.get('schoolbook-wordlist-wordcreate'),
                    onPress: () => {
                      //TODO: get session.platform from redux
                      if (!session?.platform) {
                        return;
                      }
                      const url = `${session?.platform!.url}/schoolbook#/list`;
                      openUrl(url);
                    },
                    testID: 'schoolbook-wordlist-create',
                  }),
                ],
                // ToDo(schoolbook-migration): a translation of « options » for screen readers (none in the app yet)
                label: I18n.get('common-edit'),
                testID: 'schoolbook-wordlist-options',
              }),
            ]
          : []),
      ),
    );
  }, [hasSchoolbookWordCreationRights, loadingState, navigation, session?.platform]);

  // Loaded the first time the screen is focused, then refreshed silently each time it comes back
  const fetchOnFocus = () => {
    const init = () => {
      setLoadingState(AsyncPagedLoadingState.INIT);
      fetchFromStart(true)
        .then(() => setLoadingState(AsyncPagedLoadingState.DONE))
        .catch(() => setLoadingState(AsyncPagedLoadingState.INIT_FAILED));
    };
    const refreshSilent = () => {
      setLoadingState(AsyncPagedLoadingState.REFRESH_SILENT);
      fetchFromStart()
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

  // EMPTY SCREEN =================================================================================

  const renderEmpty = React.useCallback(() => {
    return (
      <EmptyScreen
        svgImage="empty-schoolbook"
        title={I18n.get(
          hasSchoolbookWordCreationRights
            ? 'schoolbook-wordlist-emptyscreen-title'
            : 'schoolbook-wordlist-emptyscreen-title-nocreationrights',
        )}
        text={I18n.get(
          hasSchoolbookWordCreationRights
            ? 'schoolbook-wordlist-emptyscreen-text'
            : 'schoolbook-wordlist-emptyscreen-text-nocreationrights',
        )}
        {...(hasSchoolbookWordCreationRights
          ? {
              buttonText: I18n.get('schoolbook-wordlist-wordcreate'),
              buttonUrl: '/schoolbook#/list',
            }
          : {})}
      />
    );
  }, [hasSchoolbookWordCreationRights]);

  // ERROR ========================================================================================

  const renderError = React.useCallback(() => {
    return (
      <ScrollView refreshControl={<RefreshControl refreshing={loadingState === AsyncPagedLoadingState.RETRY} onRefresh={reload} />}>
        <EmptyContentScreen />
      </ScrollView>
    );
  }, [loadingState, reload]);

  // CHILDREN LIST ================================================================================

  const renderBadge = React.useCallback(
    (user: IUserListItem & Partial<IChildWithUnacknowledgedWordsCount>) => ({
      badgeColor: theme.ui.notificationBadge,
      badgeContent: user.unacknowledgedWordsCount,
    }),
    [],
  );

  const renderChildrenList = React.useCallback(() => {
    return (
      <UserList
        data={children}
        style={{ padding: UI_SIZES.spacing.medium }}
        renderBadge={renderBadge}
        onSelect={setSelectedChildId}
        selectedId={selectedChildId}
        horizontal
      />
    );
  }, [children, renderBadge, selectedChildId]);

  // SCHOOLBOOK WORD LIST =========================================================================

  const keyExtractor = React.useCallback((item: IStudentAndParentWord | ITeacherWord) => item.id?.toString(), []);

  const renderItem = React.useCallback(
    ({ item }: { item: IStudentAndParentWord | ITeacherWord }) => (
      <SchoolbookWordSummaryCard
        action={() => openSchoolbookWord(item.id?.toString())}
        userType={userType}
        userId={userId}
        {...item}
      />
    ),
    [openSchoolbookWord, userId, userType],
  );

  const renderSchoolbookWordList = React.useCallback(() => {
    const listData = isParent ? schoolbookWords[selectedChildId] : schoolbookWords;
    const hasSeveralChildren = children?.length > 1;
    const isAllDataLoaded = isParent ? nextPageToFetch[selectedChildId] < 0 : nextPageToFetch < 0;
    return (
      <FlatList
        data={listData}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty()}
        ListHeaderComponent={hasSeveralChildren ? renderChildrenList() : <View style={{ height: UI_SIZES.spacing.medium }} />}
        ListFooterComponent={loadingState === AsyncPagedLoadingState.FETCH_NEXT ? <LoadingIndicator withVerticalMargins /> : null}
        refreshControl={<RefreshControl refreshing={loadingState === AsyncPagedLoadingState.REFRESH} onRefresh={refresh} />}
        contentContainerStyle={styles.schoolbookWordListContentContainer}
        onEndReached={() => (isAllDataLoaded ? null : fetchNextPage())}
        onEndReachedThreshold={0.5}
      />
    );
  }, [
    children?.length,
    fetchNextPage,
    isParent,
    keyExtractor,
    loadingState,
    nextPageToFetch,
    refresh,
    renderChildrenList,
    renderEmpty,
    renderItem,
    schoolbookWords,
    selectedChildId,
  ]);

  // RENDER =======================================================================================

  switch (loadingState) {
    case AsyncPagedLoadingState.DONE:
    case AsyncPagedLoadingState.REFRESH:
    case AsyncPagedLoadingState.REFRESH_FAILED:
    case AsyncPagedLoadingState.REFRESH_SILENT:
    case AsyncPagedLoadingState.FETCH_NEXT:
    case AsyncPagedLoadingState.FETCH_NEXT_FAILED:
      return renderSchoolbookWordList();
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

const SchoolbookWordListScreen = withSession<StaticScreenProps<undefined>>(
  connect(mapStateToProps)(SchoolbookWordListScreenContainer),
);
SchoolbookWordListScreen.displayName = 'SchoolbookWordListScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('schoolbook-wordlist-appname') }),
  screen: SchoolbookWordListScreen,
});
