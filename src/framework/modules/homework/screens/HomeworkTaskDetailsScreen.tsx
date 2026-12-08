import React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { Moment } from 'moment';
import { connect } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

import { defineScreen, StackNavigation, useNavigation } from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import { deleteHomeworkDiaryEntry } from '~/framework/modules/homework/actions/deleteEntry';
import { toggleHomeworkDiaryEntryStatus } from '~/framework/modules/homework/actions/entryStatus';
import { getHomeworkState } from '~/framework/modules/homework/actions/namespace';
import { fetchHomeworkTasks } from '~/framework/modules/homework/actions/tasks';
import {
  HomeworkTaskDetailsScreen,
  HomeworkTaskDetailsScreenDataProps,
  HomeworkTaskDetailsScreenEventProps,
  HomeworkTaskDetailsScreenNavParams,
  IHomeworkTaskDetailsScreenProps,
} from '~/framework/modules/homework/components/HomeworkTaskDetailsScreen';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

const mapStateToProps = (
  state: IGlobalState,
  { route }: Pick<IHomeworkTaskDetailsScreenProps, 'route'>,
): HomeworkTaskDetailsScreenDataProps => {
  const localState = getHomeworkState(state);
  const diaryListData = localState.diaryList.data;
  const diaryInformation = diaryListData[route.params.diaryId];
  return {
    diaryInformation,
  };
};

const mapDispatchToProps: (dispatch: ThunkDispatch<any, any, any>) => HomeworkTaskDetailsScreenEventProps = dispatch => ({
  dispatch,
  handleDeleteHomeworkEntry: async (diaryId: string, entryId: string, date: Moment) => {
    return (await dispatch(deleteHomeworkDiaryEntry(diaryId, entryId, date))) as unknown as undefined;
  },
  handleGetHomeworkTasks: diaryId => {
    return dispatch(fetchHomeworkTasks(diaryId));
  },
  handleToggleHomeworkEntryStatus: async (diaryId: string, entryId: string, finished: boolean) => {
    return (await dispatch(toggleHomeworkDiaryEntryStatus(diaryId, entryId, finished))) as unknown as undefined;
  },
});

class HomeworkTaskDetailsScreenContainer extends React.PureComponent<IHomeworkTaskDetailsScreenProps, object> {
  render() {
    return <HomeworkTaskDetailsScreen {...this.props} />;
  }
}

const HomeworkTaskDetailsScreenConnected = connect(mapStateToProps, mapDispatchToProps)(HomeworkTaskDetailsScreenContainer);

const HomeworkTaskDetailsScreenWithSession = withSession<StaticScreenProps<HomeworkTaskDetailsScreenNavParams>>(function ({
  route,
  session,
}) {
  // The class reads the navigation from its props
  const navigation = useNavigation<StackNavigation>();
  return <HomeworkTaskDetailsScreenConnected navigation={navigation} route={route} session={session} />;
});
HomeworkTaskDetailsScreenWithSession.displayName = 'HomeworkTaskDetailsScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('homework') }),
  screen: HomeworkTaskDetailsScreenWithSession,
});
