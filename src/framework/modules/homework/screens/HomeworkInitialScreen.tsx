import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { connect } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

import { defineScreen, StackNavigation, useNavigation } from '~/app/navigation-new';
import { IGlobalState } from '~/app/store';
import { explorerScreenHeader, ResourceExplorerTemplate } from '~/framework/modules/explorer/templates/resource-explorer';
import { fetchHomeworkDiaryList } from '~/framework/modules/homework/actions/diaryList';
import { getHomeworkState } from '~/framework/modules/homework/actions/namespace';
import { HomeworkExplorer, homeworkExplorerContext } from '~/framework/modules/homework/screens/explorer';
import HomeworkTaskList from '~/framework/modules/homework/templates/task-list';
import { withSession } from '~/modules/auth/hoc';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { Loading } from '~/ui/Loading';

const mapStateToProps: (state: IGlobalState) => HomeworkInitialScreenDataProps = (state: IGlobalState) => {
  // Extract data from state
  const localState = getHomeworkState(state);
  const homeworkDiaryList = localState.diaryList;
  if (!homeworkDiaryList.data)
    return {
      diaryList: undefined,
    };
  const flatHomeworkDiaryList = Object.getOwnPropertyNames(homeworkDiaryList.data).map(diaryId => ({
    id: diaryId,
    name: homeworkDiaryList.data[diaryId].name,
    thumbnail: homeworkDiaryList.data[diaryId].thumbnail,
    title: homeworkDiaryList.data[diaryId].title,
  }));

  return {
    diaryList: flatHomeworkDiaryList,
    didInvalidate: homeworkDiaryList.didInvalidate,
    isFetching: homeworkDiaryList.isFetching,
  };
};

const mapDispatchToProps = (dispatch: any) => {
  return {
    dispatch,
    onFetchHomeworkDiaryList: () => dispatch(fetchHomeworkDiaryList()),
  };
};

export interface HomeworkInitialScreenDataProps {
  diaryList?: {
    id: string;
    title: string;
    name: string;
    thumbnail: string;
  }[];
  isFetching?: boolean;
  didInvalidate?: boolean;
}

export interface HomeworkInitialScreenEventProps {
  dispatch: ThunkDispatch<any, any, any>;
  onFetchHomeworkDiaryList: () => void;
}

export type HomeworkInitialScreenProps = HomeworkInitialScreenDataProps &
  HomeworkInitialScreenEventProps & {
    onOpenFolder: NonNullable<ResourceExplorerTemplate.Props['onOpenFolder']>;
    session: AuthActiveAccount;
  };

export interface IHomeworkInitialScreenState {
  isPristine: boolean;
}

class HomeworkInitialScreenContainer extends React.PureComponent<HomeworkInitialScreenProps, IHomeworkInitialScreenState> {
  state = {
    isPristine: true,
  };

  render() {
    const { isPristine } = this.state;
    const { diaryList, isFetching, onOpenFolder, session } = this.props;
    const hasOneDiary = diaryList?.length === 1;

    return isPristine || isFetching ? (
      <Loading />
    ) : hasOneDiary ? (
      <HomeworkTaskList diaryId={diaryList[0].id} session={session} />
    ) : (
      <HomeworkExplorer onOpenFolder={onOpenFolder} session={session} />
    );
  }

  componentDidMount() {
    const { onFetchHomeworkDiaryList } = this.props;
    this.setState({ isPristine: false });
    onFetchHomeworkDiaryList();
  }
}

const HomeworkInitialScreenConnected = connect(mapStateToProps, mapDispatchToProps)(HomeworkInitialScreenContainer);

/**
 * Home of `homework`: the tasks of the diary when there is only one, the explorer of the diaries otherwise.
 */
const HomeworkInitialScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation<StackNavigation>();
  // A folder of the explorer opens in `homework/explorer`: the home has no folder param
  const onOpenFolder = React.useCallback<HomeworkInitialScreenProps['onOpenFolder']>(
    f => navigation.push('homework/explorer', { folderId: f.id }),
    [navigation],
  );
  return <HomeworkInitialScreenConnected onOpenFolder={onOpenFolder} session={session} />;
});
HomeworkInitialScreen.displayName = 'HomeworkInitialScreen';

export default defineScreen({
  // Title of the explorer; the tasks of a single diary replace it with the title of the diary
  options: explorerScreenHeader(homeworkExplorerContext, 'homework-explorer-homeworks'),
  screen: HomeworkInitialScreen,
});
