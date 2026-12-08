import * as React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import LottieView from 'lottie-react-native';
import { Moment } from 'moment';
import { ThunkDispatch } from 'redux-thunk';

import { headerMenu, headerRightActions, menuAction, StackNavigation } from '~/app/navigation-new';
import theme from '~/app/theme';
import SecondaryButton from '~/framework/components/buttons/secondary';
import { getScaleHeight, UI_SIZES } from '~/framework/components/constants';
import { RichEditorViewer } from '~/framework/components/inputs/rich-text';
import { Svg } from '~/framework/components/picture';
import { HeadingSText, TextSizeStyle } from '~/framework/components/text';
import Toast from '~/framework/components/toast';
import HomeworkDayCheckpoint from '~/framework/modules/homework/components/HomeworkDayCheckpoint';
import { IHomeworkDiary } from '~/framework/modules/homework/reducers/diaryList';
import {
  deleteHomeworkEntryResourceRight,
  getHomeworkWorkflowInformation,
  hasPermissionManager,
} from '~/framework/modules/homework/rights';
import { getDayOfTheWeek } from '~/framework/util/date';
import Feedback from '~/framework/util/feedback/feedback';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

const dayImages = {
  friday: 'days-friday',
  monday: 'days-monday',
  saturday: 'days-saturday',
  thursday: 'days-thursday',
  tuesday: 'days-tuesday',
  wednesday: 'days-wednesday',
};

export interface HomeworkTaskDetailsScreenDataProps {
  diaryInformation?: IHomeworkDiary;
}

export interface HomeworkTaskDetailsScreenEventProps {
  handleDeleteHomeworkEntry(diaryId: string, entryId: string, date: Moment): Promise<void>;
  handleToggleHomeworkEntryStatus(diaryId: string, entryId: string, finished: boolean): Promise<void>;
  handleGetHomeworkTasks(diaryId: string): Promise<void>;
  dispatch: ThunkDispatch<any, any, any>;
}

export type HomeworkTaskDetailsScreenNavParams = {
  task: {
    date: Moment;
    id: string;
    title: string;
    content: string;
    taskId: string;
    type: string;
    finished: boolean;
  };
  diaryId: string;
};

export type IHomeworkTaskDetailsScreenProps = HomeworkTaskDetailsScreenDataProps &
  HomeworkTaskDetailsScreenEventProps & {
    navigation: StackNavigation;
    route: { params: HomeworkTaskDetailsScreenNavParams };
    session: AuthActiveAccount;
  };

const styles = StyleSheet.create({
  banner: {
    alignItems: 'flex-end',
    aspectRatio: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: UI_SIZES.spacing.medium,
    paddingVertical: UI_SIZES.spacing.minor,
  },
  checkboxButtonContainer: {
    alignItems: 'center',
    margin: UI_SIZES.spacing.big,
  },
  confetti: {
    height: '100%',
  },
  confettiContainer: {
    bottom: -getScaleHeight(28),
    height: getScaleHeight(180),
    position: 'absolute',
    width: '100%',
  },
  content: {
    ...TextSizeStyle.Medium,
    marginTop: UI_SIZES.spacing.medium,
  },
  contentContainer: {
    padding: UI_SIZES.spacing.medium,
  },
  dayImage: {
    aspectRatio: 1,
    height: '100%',
  },
});

export class HomeworkTaskDetailsScreen extends React.PureComponent<IHomeworkTaskDetailsScreenProps, object> {
  state = {
    checked: this.props.route.params.task.finished,
    playAnimation: false,
  };

  async doDeleteDiaryEntry(diaryId: string, entryId: string, date: Moment) {
    try {
      const { handleDeleteHomeworkEntry, handleGetHomeworkTasks, navigation } = this.props;
      if (!diaryId || !entryId || !date) {
        throw new Error('failed to call api (missing information)');
      }

      await handleDeleteHomeworkEntry(diaryId, entryId, date);
      await handleGetHomeworkTasks(diaryId);
      navigation.goBack();
    } catch {
      Toast.showError(I18n.get('homework-taskdetails-deletion-error'));
    }
  }

  async doToggleDiaryEntryStatus(finished: boolean) {
    try {
      const { handleGetHomeworkTasks, handleToggleHomeworkEntryStatus, route } = this.props;
      const { checked } = this.state;
      const diaryId = route.params.diaryId;
      const taskId = route.params.task.taskId;
      if (!diaryId || !taskId) {
        throw new Error('failed to call api (missing information)');
      }
      await handleToggleHomeworkEntryStatus(diaryId, taskId, finished);
      await handleGetHomeworkTasks(diaryId);
      this.setState({ checked: !checked, playAnimation: !checked });
      Feedback.actionDone();
    } catch {
      Toast.showError(I18n.get('homework-taskdetails-status-error'));
    }
  }

  handleAnimationFinished() {
    this.setState({ playAnimation: false });
  }

  updateNavBarTitle() {
    const { diaryInformation, navigation, route, session } = this.props;
    const hasDeletionRight =
      hasPermissionManager(diaryInformation!, deleteHomeworkEntryResourceRight, session) ||
      diaryInformation?.owner.userId === session.user.id;
    const diaryId = route.params.diaryId;
    const task = route.params.task;
    const taskId = task.taskId;
    const date = task.date;
    const menuData = [
      menuAction({
        destructive: true,
        icon: { android: 'ic_delete_item', ios: { name: 'trash', type: 'sfSymbol' } },
        label: I18n.get('common-delete'),
        onPress: () => {
          Alert.alert(I18n.get('homework-taskdetails-deletion-title'), I18n.get('homework-taskdetails-deletion-text'), [
            {
              style: 'default',
              text: I18n.get('common-cancel'),
            },
            {
              onPress: () => {
                this.doDeleteDiaryEntry(diaryId, taskId, date);
              },
              style: 'destructive',
              text: I18n.get('common-delete'),
            },
          ]);
        },
        testID: 'homework-taskdetails-delete',
      }),
    ];

    navigation.setOptions(
      headerRightActions(
        ...(hasDeletionRight
          ? [
              headerMenu({
                icon: { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
                items: menuData,
                // ToDo(homework-migration): a translation of « options » for screen readers (none in the app yet)
                label: I18n.get('common-edit'),
                testID: 'homework-taskdetails-options',
              }),
            ]
          : []),
      ),
    );
  }

  componentDidMount() {
    this.updateNavBarTitle();
  }

  render() {
    const { route, session } = this.props;
    const { checked, playAnimation } = this.state;
    const { content, date, title } = route.params.task;
    const dayOfTheWeek = getDayOfTheWeek(date);
    const dayColor = theme.color.homework.days[dayOfTheWeek].background;
    const opacity = 80;
    const bannerColor = `${dayColor}${opacity}`;
    const homeworkWorkflowInformation = getHomeworkWorkflowInformation(session);
    const hasCheckHomeworkResourceRight = homeworkWorkflowInformation && homeworkWorkflowInformation.check;
    const animationSource = require('ASSETS/animations/homework/done.json');
    return (
      <>
        <View style={[styles.banner, { backgroundColor: bannerColor }]}>
          <View>
            <HomeworkDayCheckpoint date={date} />
          </View>
          <Svg name={dayImages[dayOfTheWeek]} style={styles.dayImage} />
        </View>
        <ScrollView contentContainerStyle={styles.contentContainer}>
          {title && <HeadingSText>{title}</HeadingSText>}
          {content && <RichEditorViewer content={content} />}

          {hasCheckHomeworkResourceRight ? (
            <View style={styles.checkboxButtonContainer}>
              <SecondaryButton
                text={I18n.get('homework-taskdetails-status-done')}
                action={() => this.doToggleDiaryEntryStatus(!checked)}
                iconLeft={checked ? 'ui-checkbox-on' : 'ui-checkbox-off'}
              />
              {playAnimation ? (
                <View pointerEvents="none" style={styles.confettiContainer}>
                  <LottieView
                    autoPlay
                    loop={false}
                    resizeMode="contain"
                    source={animationSource}
                    style={styles.confetti}
                    onAnimationFinish={() => this.handleAnimationFinished()}
                  />
                </View>
              ) : null}
            </View>
          ) : null}
        </ScrollView>
      </>
    );
  }
}

export default HomeworkTaskDetailsScreen;
