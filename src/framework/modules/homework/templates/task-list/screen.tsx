import * as React from 'react';
import { RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';

import { RouteProp, StackActions, useRoute } from '@react-navigation/native';
import moment, { Moment } from 'moment';
import { connect } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

import { headerAction, headerRightActions, RootNavigation, useIsFocused, useNavigation } from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyContentScreen, EmptyScreen } from '~/framework/components/empty-screens';
import { Icon } from '~/framework/components/icon';
import Label from '~/framework/components/label';
import { pageGutterSize, PageView } from '~/framework/components/page';
import SectionList from '~/framework/components/sectionList';
import { SmallText, TextSizeStyle } from '~/framework/components/text';
import { getHomeworkState } from '~/framework/modules/homework/actions/namespace';
import { fetchHomeworkTasks } from '~/framework/modules/homework/actions/tasks';
import HomeworkCard from '~/framework/modules/homework/components/homework-card';
import HomeworkDayCheckpoint from '~/framework/modules/homework/components/HomeworkDayCheckpoint';
import HomeworkTimeline from '~/framework/modules/homework/components/HomeworkTimeline';
import { IHomeworkDiary, IHomeworkDiaryList } from '~/framework/modules/homework/reducers/diaryList';
import { IHomeworkTask } from '~/framework/modules/homework/reducers/tasks';
import {
  getHomeworkWorkflowInformation,
  hasPermissionManager,
  modifyHomeworkEntryResourceRight,
} from '~/framework/modules/homework/rights';
import { getDayOfTheWeek, today } from '~/framework/util/date';
import { AccountType } from '~/modules/auth/model';
import { Loading } from '~/ui/Loading';
import { I18n } from '~/util/i18n';

import type { HomeworkTaskListTemplate } from './types';

// Props definition -------------------------------------------------------------------------------

export interface IHomeworkTaskListScreenDataProps {
  isFetching?: boolean;
  didInvalidate?: boolean;
  error?: boolean;
  errmsg?: any;
  diaryListData?: IHomeworkDiaryList;
  diaryInformation?: IHomeworkDiary;
  tasksByDay?: {
    id: string;
    date: moment.Moment;
    tasks: IHomeworkTask[];
  }[];
  lastUpdated: any;
}

export interface IHomeworkTaskListScreenEventProps {
  onFocus?: () => void;
  onRefresh?: (diaryId: string) => void;
  onScrollBeginDrag?: () => void;
  dispatch: ThunkDispatch<any, any, any>;
}

interface IHomeworkTaskListScreenState {
  fetching?: boolean;
  refreshing?: boolean;
  pastDateLimit: moment.Moment;
}

export type IHomeworkTaskListScreenProps = HomeworkTaskListTemplate.Props &
  IHomeworkTaskListScreenDataProps &
  IHomeworkTaskListScreenEventProps & {
    createdEntryId?: string;
    isFocused: boolean;
    // Root navigation: the class opens a screen (`homework/task-details`) and a modal (`homework/create`)
    navigation: RootNavigation;
  };

type DataType = {
  type: 'day';
  title: moment.Moment;
  data: { type: 'day'; id: string; taskId: string; title: string; content: string; date: moment.Moment }[];
};
type DataTypeOrFooter = DataType | { type: 'footer'; data: [{ type: 'footer' }]; title?: never };

const styles = StyleSheet.create({
  buttonPastHomework: { alignSelf: 'center', marginBottom: UI_SIZES.spacing.big },
  dayCheckpoint: { zIndex: 1 },
  dayCheckpointContainer: { marginBottom: UI_SIZES.spacing.tiny },
  footer: {
    borderColor: theme.palette.grey.cloudy,
    borderRadius: UI_SIZES.radius.medium,
    borderWidth: UI_SIZES.dimensions.width.tiny,
    flexDirection: 'row',
    marginLeft: UI_SIZES.spacing.big,
    paddingLeft: UI_SIZES.spacing.medium,
    paddingRight: UI_SIZES.spacing.big,
    paddingVertical: UI_SIZES.spacing.medium,
  },
  footerIcon: { justifyContent: 'center', marginRight: UI_SIZES.spacing.medium },
  footerText: { color: theme.palette.grey.graphite },
  footerTextContainer: { flex: 1 },
  labelContainer: { marginBottom: UI_SIZES.spacing.small },
  lastCard: { marginBottom: UI_SIZES.spacing.big },
  taskList: { flex: 1 },
});

class HomeworkTaskListScreen extends React.PureComponent<IHomeworkTaskListScreenProps, IHomeworkTaskListScreenState> {
  state = {
    fetching: false,
    pastDateLimit: today(),
    refreshing: false,
  };

  sectionListRef: { current: any } = React.createRef();

  static getDerivedStateFromProps(nextProps: any, prevState: any) {
    if (nextProps.isFetching !== prevState.fetching) {
      return { fetching: nextProps.isFetching };
    } else return null;
  }

  getDataInfo() {
    const { tasksByDay } = this.props;
    const dataInfo: DataType[] = tasksByDay
      ? tasksByDay.map(day => ({
          data: day.tasks.map(task => ({
            ...task,
            date: day.date,
            type: 'day',
          })),
          title: day.date,
          type: 'day',
        }))
      : [];
    return dataInfo;
  }

  pastHomework() {
    return this.getDataInfo().filter(item => item.title.isBefore(today(), 'day'));
  }

  futureHomework() {
    return this.getDataInfo().filter(item => item.title.isSameOrAfter(today(), 'day'));
  }

  noFutureHomeworkHiddenPast() {
    return this.futureHomework().length === 0;
  }

  hasPastHomeWork() {
    return this.pastHomework().length > 0;
  }

  hasHomework() {
    return this.getDataInfo().length > 0;
  }

  remainingPastHomework() {
    const { pastDateLimit } = this.state;
    return this.pastHomework().filter(item => item.title.isBefore(pastDateLimit, 'day'));
  }

  getDisplayedPastHomework() {
    const { pastDateLimit } = this.state;
    const displayedPastHomework = this.pastHomework().filter(item => item.title.isBetween(pastDateLimit, today(), 'day', '[)'));
    const displayedHomework = [...displayedPastHomework, ...this.futureHomework()];
    // Add footer only if there is at least one element
    // We must keep the empty state displaying if the list is empty.
    if (displayedHomework.length) (displayedHomework as DataTypeOrFooter[]).push({ data: [{ type: 'footer' }], type: 'footer' });
    return displayedHomework;
  }

  getTimlineColor(date: Moment) {
    const isPastDate = date?.isBefore(today(), 'day');
    const dayOfTheWeek = getDayOfTheWeek(date);
    const dayColor = theme.color.homework.days[dayOfTheWeek]?.accent ?? theme.palette.grey.cloudy;
    return isPastDate ? theme.palette.grey.cloudy : dayColor;
  }

  canCreateEntry() {
    const { diaryInformation, session } = this.props;
    const isTeacher = session.user.type === AccountType.Teacher;
    const hasCreationRight =
      session &&
      (hasPermissionManager(diaryInformation!, modifyHomeworkEntryResourceRight, session) ||
        diaryInformation?.owner.userId === session.user.id) &&
      isTeacher;
    return hasCreationRight;
  }

  addEntry = () => {
    const { navigation } = this.props;
    navigation.navigate('homework/create', {
      diaryId: this.props.diaryId,
      navActionOnSuccess: StackActions.pop(),
    });
  };

  refreshEntries = async () => {
    const { diaryId, onRefresh } = this.props;
    this.setState({ fetching: true, refreshing: true });
    if (onRefresh && diaryId) {
      await onRefresh(diaryId);
    }
    this.setState({ refreshing: false });
  };

  displayPastHomework = () => {
    const newestRemainingPastHW = this.remainingPastHomework()[this.remainingPastHomework().length - 1];
    const newestRemainingPastHWDate = newestRemainingPastHW.title;
    const newestRemainingPastHWWeekStart = moment(newestRemainingPastHWDate).startOf('isoWeek');
    this.setState({ pastDateLimit: newestRemainingPastHWWeekStart });
  };

  updateNavBarTitle() {
    const { diaryInformation, navigation } = this.props;
    navigation.setOptions({
      // The title is the one of the diary, read from the store: it replaces the empty title of the options of the screen
      headerTitle: undefined,
      title: diaryInformation?.title,
      ...headerRightActions(
        ...(this.canCreateEntry()
          ? [
              headerAction({
                icon: 'ui-plus',
                label: I18n.get('homework-tasklist-createactivity'),
                onPress: this.addEntry,
                testID: 'homework-tasklist-create',
              }),
            ]
          : []),
      ),
    });
  }

  componentDidMount() {
    const { diaryId, onRefresh } = this.props;
    // The template fetches the tasks of its diary, with its information (title, rights): they are there whatever the screen
    // comes from (explorer, home, notification)
    onRefresh?.(diaryId);
    this.updateNavBarTitle();
  }

  componentDidUpdate(prevProps: any) {
    const { createdEntryId, diaryId, isFetching, isFocused, onRefresh, tasksByDay } = this.props;
    const { pastDateLimit } = this.state;
    const prevCreatedEntryId = prevProps.createdEntryId;

    if (prevProps.isFetching !== isFetching) {
      this.setState({ fetching: isFetching });
    }

    if (!prevProps.isFocused && isFocused && prevCreatedEntryId !== createdEntryId) {
      const createdTask = tasksByDay?.find(day => day.tasks.find(task => task.taskId === createdEntryId));
      const createdTaskDate = createdTask?.date;
      const isPastCreatedTaskHidden = createdTaskDate?.isBefore(pastDateLimit, 'day');

      if (isPastCreatedTaskHidden) {
        const createdTaskDayWeekStart = moment(createdTaskDate).startOf('isoWeek');
        this.setState({ pastDateLimit: createdTaskDayWeekStart });
      }

      setTimeout(() => {
        const createdTaskDayIndex = this.getDisplayedPastHomework()?.findIndex(day =>
          day.data.some(task => task.taskId === createdEntryId),
        );
        const createdTaskIndex = this.getDisplayedPastHomework()?.[createdTaskDayIndex]?.data?.findIndex(
          task => task.taskId === createdEntryId,
        );
        this.sectionListRef?.current?.scrollToLocation({
          itemIndex: createdTaskIndex,
          sectionIndex: createdTaskDayIndex,
          viewPosition: 0.5,
        });
      }, 1000);
    }

    if (prevProps.diaryId !== diaryId) {
      this.setState({ pastDateLimit: today() });
      onRefresh?.(diaryId);
    }

    this.updateNavBarTitle();
  }

  // Render

  render() {
    const { didInvalidate, error, isFetching } = this.props;
    const pageContent = isFetching && didInvalidate ? <Loading /> : error ? this.renderError() : this.renderList();
    return <PageView>{pageContent}</PageView>;
  }

  private renderError() {
    return <EmptyContentScreen />;
  }

  private renderListHeaderComponent() {
    const noRemainingPastHomework = this.remainingPastHomework().length === 0;
    const labelColor = noRemainingPastHomework ? theme.palette.grey.grey : theme.palette.grey.black;
    const labelText = I18n.get(
      noRemainingPastHomework ? 'homework-tasklist-nomorepasthomework' : 'homework-tasklist-displaypastdays',
    );
    const icon = noRemainingPastHomework ? undefined : 'back';
    return this.hasPastHomeWork() ? (
      <TouchableOpacity style={styles.buttonPastHomework} disabled={noRemainingPastHomework} onPress={this.displayPastHomework}>
        <Label
          labelStyle="outline"
          labelSize="large"
          icon={icon}
          iconStyle={{ transform: [{ rotate: '90deg' }] }}
          color={labelColor}
          text={labelText}
        />
      </TouchableOpacity>
    ) : null;
  }

  private renderListEmptyComponent() {
    const title = I18n.get(
      this.hasPastHomeWork()
        ? 'homework-tasklist-emptyscreen-title'
        : this.canCreateEntry()
          ? 'homework-tasklist-emptyscreen-title-notasks'
          : 'homework-tasklist-emptyscreen-title-notasks-nocreationrights',
    );
    const text = I18n.get(
      this.hasPastHomeWork()
        ? this.canCreateEntry()
          ? 'homework-tasklist-emptyscreen-text'
          : 'homework-tasklist-emptyscreen-text-nocreationrights'
        : this.canCreateEntry()
          ? 'homework-tasklist-emptyscreen-text-notasks'
          : 'homework-tasklist-emptyscreen-text-notasks-nocreationrights',
    );
    const buttonText = this.canCreateEntry() ? I18n.get('homework-tasklist-createactivity') : undefined;

    return this.noFutureHomeworkHiddenPast() || !this.hasHomework() ? (
      <EmptyScreen svgImage="empty-hammock" title={title} text={text} buttonText={buttonText} buttonAction={this.addEntry} />
    ) : null;
  }

  private renderSectionHeader({ section: { title, type } }: { section: DataType }) {
    if (type !== 'day') {
      return (
        <>
          <HomeworkTimeline topPosition={UI_SIZES.spacing.large} />
          <View style={styles.labelContainer}>
            <Label color={theme.palette.grey.grey} text={I18n.get('homework-tasklist-nofuturehomework')} />
          </View>
        </>
      );
    } else {
      return (
        <View style={styles.dayCheckpointContainer}>
          <View style={styles.dayCheckpoint}>
            <HomeworkDayCheckpoint date={title} />
          </View>
          <HomeworkTimeline topPosition={UI_SIZES.spacing.small} color={this.getTimlineColor(title)} />
        </View>
      );
    }
  }

  private renderItem({ index, item, section }) {
    const { diaryId, navigation, session } = this.props;
    const isLastItem = index === section?.data?.length - 1;
    const displayEntry = () => navigation.navigate('homework/task-details', { diaryId, task: item });
    const homeworkWorkflowInformation = getHomeworkWorkflowInformation(session);
    const hasCheckHomeworkResourceRight = homeworkWorkflowInformation && homeworkWorkflowInformation.check;

    return (item as unknown as { type: string }).type !== 'day' ? (
      this.renderFooterItem()
    ) : (
      <>
        <HomeworkTimeline topPosition={UI_SIZES.spacing.tiny} color={this.getTimlineColor(section.title)} />
        <HomeworkCard
          key={index}
          title={item.title}
          content={item.content}
          finished={hasCheckHomeworkResourceRight ? item.finished : undefined}
          date={item.date}
          onPress={displayEntry}
          style={isLastItem ? styles.lastCard : undefined}
        />
      </>
    );
  }

  private renderRefreshControl() {
    const { refreshing } = this.state;
    return <RefreshControl refreshing={refreshing} onRefresh={this.refreshEntries} />;
  }

  private renderFooterItem() {
    return this.getDisplayedPastHomework().length > 0 ? (
      <>
        <View style={styles.footer}>
          <View style={styles.footerIcon}>
            <Icon name="informations" color={theme.palette.grey.stone} size={TextSizeStyle.Huge.fontSize} />
          </View>
          <View style={styles.footerTextContainer}>
            <SmallText style={styles.footerText}>{I18n.get('homework-tasklist-nofuturehomework-tryagain')}</SmallText>
          </View>
        </View>
      </>
    ) : null;
  }

  private renderList() {
    const stylesContentSectionList = {
      flexGrow: 1,
      padding: this.hasHomework() ? UI_SIZES.spacing.medium : undefined,
      paddingTop: !this.hasPastHomeWork() ? UI_SIZES.spacing.big + pageGutterSize : this.hasHomework() ? undefined : 0,
    };

    return (
      <View style={styles.taskList}>
        {this.noFutureHomeworkHiddenPast() ? null : (
          <HomeworkTimeline leftPosition={UI_SIZES.spacing.medium + UI_SIZES.spacing.minor} />
        )}
        <SectionList
          ref={this.sectionListRef}
          contentContainerStyle={stylesContentSectionList}
          sections={this.getDisplayedPastHomework() as DataType[]}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={section => this.renderSectionHeader(section)}
          renderItem={item => this.renderItem(item)}
          keyExtractor={item => item.id}
          refreshControl={this.renderRefreshControl()}
          ListHeaderComponent={this.renderListHeaderComponent()}
          ListEmptyComponent={this.renderListEmptyComponent()}
        />
      </View>
    );
  }
}

const mapStateToProps = (state: IGlobalState, { diaryId }: HomeworkTaskListTemplate.Props): IHomeworkTaskListScreenDataProps => {
  // Extract data from state
  const localState = getHomeworkState(state);
  const currentDiaryTasks = localState.tasks[diaryId];
  const diaryListData = localState.diaryList.data;
  const diaryInformation = diaryListData[diaryId];
  // Not fetched yet: the template fetches it when mounted
  if (!currentDiaryTasks)
    return {
      didInvalidate: true,
      isFetching: true,
      lastUpdated: undefined,
      tasksByDay: undefined,
    };
  const { didInvalidate, errmsg, error, isFetching, lastUpdated } = currentDiaryTasks;

  // Flatten two-dimensional IOrderedArrayById
  const tasksByDay = currentDiaryTasks.data.ids.map(dayId => ({
    date: currentDiaryTasks.data.byId[dayId].date,
    id: dayId,
    tasks: currentDiaryTasks.data.byId[dayId].tasks.ids.map(taskId => currentDiaryTasks.data.byId[dayId].tasks.byId[taskId]),
  }));

  // Format props
  return {
    diaryInformation,
    diaryListData,
    didInvalidate,
    errmsg,
    error,
    isFetching,
    lastUpdated,
    tasksByDay,
  };
};

const mapDispatchToProps = (dispatch: ThunkDispatch<any, any, any>): IHomeworkTaskListScreenEventProps => ({
  dispatch,
  onRefresh: diaryId => {
    dispatch(fetchHomeworkTasks(diaryId));
  },
});

const HomeworkTaskListContainer = connect(mapStateToProps, mapDispatchToProps)(HomeworkTaskListScreen);

/**
 * The tasks of a diary, by day, with the button to add one. Shown by the home of `homework` (a single diary) and by `homework/task-list`.
 * It sets the title of the screen that shows it (the title of the diary) and the button of its header.
 */
export function HomeworkTaskListTemplate(props: HomeworkTaskListTemplate.Props) {
  // The route of the screen that shows the template
  const route = useRoute<RouteProp<Record<string, HomeworkTaskListTemplate.NavParams | undefined>>>();
  // The class reads the navigation from its props
  const navigation = useNavigation<RootNavigation>();
  const isFocused = useIsFocused();
  return (
    <HomeworkTaskListContainer
      {...props}
      createdEntryId={route.params?.createdEntryId}
      isFocused={isFocused}
      navigation={navigation}
    />
  );
}
