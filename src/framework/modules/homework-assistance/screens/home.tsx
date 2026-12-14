import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';

import { defineScreen, useNavigation } from '~/app/navigation-new';
import { LoadingIndicator } from '~/framework/components/loading';
import {
  fetchHomeworkAssistanceParameters,
  fetchHomeworkAssistanceResources,
  type HomeworkAssistanceDispatch,
} from '~/framework/modules/homework-assistance/actions';
import HomeworkAssistanceHomeContent from '~/framework/modules/homework-assistance/components/home-content';
import HomeworkAssistanceLoadError from '~/framework/modules/homework-assistance/components/load-error';
import { useHomeworkAssistanceLoading } from '~/framework/modules/homework-assistance/screens/hooks';
import {
  selectHomeworkAssistanceParameters,
  selectHomeworkAssistanceResources,
} from '~/framework/modules/homework-assistance/store';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

const HomeworkAssistanceHomeScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation();
  const dispatch = useDispatch<HomeworkAssistanceDispatch>();
  const parameters = useSelector(selectHomeworkAssistanceParameters);
  const resources = useSelector(selectHomeworkAssistanceResources);

  const load = React.useCallback(async () => {
    await dispatch(fetchHomeworkAssistanceParameters(session));
    await dispatch(fetchHomeworkAssistanceResources(session));
  }, [dispatch, session]);
  // Loaded only if both parts are: a part that failed stays pristine, and is loaded again when the screen opens again
  const { loadingState, reload } = useHomeworkAssistanceLoading(!parameters.isPristine && !resources.isPristine, load);

  const goToRequest = React.useCallback(() => navigation.navigate('homework-assistance/request'), [navigation]);

  switch (loadingState) {
    case AsyncPagedLoadingState.PRISTINE:
    case AsyncPagedLoadingState.INIT:
      return <LoadingIndicator />;
    case AsyncPagedLoadingState.DONE:
      if (parameters.data)
        return (
          <HomeworkAssistanceHomeContent messages={parameters.data.messages} resources={resources.data} onRequest={goToRequest} />
        );
  }
  return <HomeworkAssistanceLoadError isRefreshing={loadingState === AsyncPagedLoadingState.RETRY} onRefresh={reload} />;
});
HomeworkAssistanceHomeScreen.displayName = 'HomeworkAssistanceHomeScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('homeworkassistance-home-title') }),
  screen: HomeworkAssistanceHomeScreen,
});
