import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { connect } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

import { defineScreen } from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import { fetchHomeworkDiaryList } from '~/framework/modules/homework/actions/diaryList';
import { getHomeworkState } from '~/framework/modules/homework/actions/namespace';
import {
  HomeworkSelectScreen,
  HomeworkSelectScreenDataProps,
  HomeworkSelectScreenEventProps,
  HomeworkSelectScreenProps,
} from '~/framework/modules/homework/components/HomeworkSelectScreen';
import { hasPermissionManager, modifyHomeworkEntryResourceRight } from '~/framework/modules/homework/rights';
import { withSession } from '~/modules/auth/hoc';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

const mapStateToProps = (state: IGlobalState, { session }: { session: AuthActiveAccount }): HomeworkSelectScreenDataProps => {
  const localState = getHomeworkState(state);
  const homeworkDiaryList = localState.diaryList;
  if (!homeworkDiaryList.data)
    return {
      diaryList: undefined,
    };
  const flatHomeworkDiaryList = Object.getOwnPropertyNames(homeworkDiaryList.data).map(diaryId => ({
    id: diaryId,
    name: homeworkDiaryList.data[diaryId].name,
    owner: homeworkDiaryList.data[diaryId].owner,
    shared: homeworkDiaryList.data[diaryId].shared,
    thumbnail: homeworkDiaryList.data[diaryId].thumbnail,
    title: homeworkDiaryList.data[diaryId].title,
  }));
  const diaryListWithCreationRight = flatHomeworkDiaryList.filter(diary =>
    hasPermissionManager(diary, modifyHomeworkEntryResourceRight, session),
  );

  return {
    diaryList: diaryListWithCreationRight,
    didInvalidate: homeworkDiaryList.didInvalidate,
    isFetching: homeworkDiaryList.isFetching,
    session,
  };
};

const mapDispatchToProps: (dispatch: ThunkDispatch<any, any, any>) => HomeworkSelectScreenEventProps = dispatch => {
  return {
    dispatch,
    onRefresh: () => dispatch(fetchHomeworkDiaryList()),
  };
};

class HomeworkSelectScreenContainer extends React.PureComponent<HomeworkSelectScreenProps, object> {
  render() {
    return <HomeworkSelectScreen {...this.props} />;
  }
}

/**
 * Choice of the diary where to add a task (workflow of `timeline`, when the user can add tasks in several diaries).
 */
const HomeworkSelectScreenWithSession = withSession<StaticScreenProps<undefined>>(
  connect(mapStateToProps, mapDispatchToProps)(HomeworkSelectScreenContainer),
);
HomeworkSelectScreenWithSession.displayName = 'HomeworkSelectScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('homework-select-title') }),
  screen: HomeworkSelectScreenWithSession,
});
