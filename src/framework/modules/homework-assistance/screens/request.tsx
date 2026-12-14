import * as React from 'react';
import { Platform } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { defineScreen, useNavigation } from '~/app/navigation-new';
import { UI_STYLES } from '~/framework/components/constants';
import { KeyboardAvoidingView } from '~/framework/components/keyboard';
import { LoadingIndicator } from '~/framework/components/loading';
import Toast from '~/framework/components/toast';
import {
  fetchHomeworkAssistanceParameters,
  fetchHomeworkAssistanceServices,
  type HomeworkAssistanceDispatch,
  sendHomeworkAssistanceRequest,
} from '~/framework/modules/homework-assistance/actions';
import HomeworkAssistanceLoadError from '~/framework/modules/homework-assistance/components/load-error';
import HomeworkAssistanceRequestForm from '~/framework/modules/homework-assistance/components/request-form';
import type { RequestDraft } from '~/framework/modules/homework-assistance/model';
import { type ChildChoice, getChildChoices } from '~/framework/modules/homework-assistance/model/business';
import { useHomeworkAssistanceLoading } from '~/framework/modules/homework-assistance/screens/hooks';
import {
  selectHomeworkAssistanceParameters,
  selectHomeworkAssistanceServices,
} from '~/framework/modules/homework-assistance/store';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

/**
 * iOS: the form is lifted above the keyboard, and its button kept above the home indicator (the safe area that the former
 * `KeyboardPageView` gave).
 */
const IosPage = ({ children }: React.PropsWithChildren) => (
  <KeyboardAvoidingView>
    <SafeAreaView edges={['bottom', 'left', 'right']} style={UI_STYLES.flex1}>
      {children}
    </SafeAreaView>
  </KeyboardAvoidingView>
);

// The screen layout already gives the background. Android resizes the window itself (`adjustResize`), and had no safe area
const PageComponent: React.ComponentType<React.PropsWithChildren> = Platform.OS === 'ios' ? IosPage : React.Fragment;

const HomeworkAssistanceRequestScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation();
  const dispatch = useDispatch<HomeworkAssistanceDispatch>();
  const parameters = useSelector(selectHomeworkAssistanceParameters);
  const services = useSelector(selectHomeworkAssistanceServices);
  const childChoices = React.useMemo(() => getChildChoices(session.user), [session]);

  const load = React.useCallback(async () => {
    await dispatch(fetchHomeworkAssistanceParameters(session));
    await dispatch(fetchHomeworkAssistanceServices(session));
  }, [dispatch, session]);
  // Loaded only if both parts are: a part that failed stays pristine, and is loaded again when the screen opens again
  const { loadingState, reload } = useHomeworkAssistanceLoading(!parameters.isPristine && !services.isPristine, load);

  const send = React.useCallback(
    async (draft: RequestDraft, child?: ChildChoice) => {
      try {
        await sendHomeworkAssistanceRequest(session, draft, child);
        navigation.goBack();
        Toast.showSuccess(I18n.get('homeworkassistance-request-successmessage'));
      } catch (e) {
        console.error('[HomeworkAssistance] Failed to send the request', e);
        Toast.showError(I18n.get('homeworkassistance-request-error-text'));
      }
    },
    [navigation, session],
  );

  switch (loadingState) {
    case AsyncPagedLoadingState.PRISTINE:
    case AsyncPagedLoadingState.INIT:
      return <LoadingIndicator />;
    case AsyncPagedLoadingState.DONE:
      if (parameters.data)
        return (
          <PageComponent>
            <HomeworkAssistanceRequestForm
              childChoices={childChoices}
              parameters={parameters.data}
              services={services.data}
              onSubmit={send}
            />
          </PageComponent>
        );
  }
  return <HomeworkAssistanceLoadError isRefreshing={loadingState === AsyncPagedLoadingState.RETRY} onRefresh={reload} />;
});
HomeworkAssistanceRequestScreen.displayName = 'HomeworkAssistanceRequestScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('homeworkassistance-request-title') }),
  screen: HomeworkAssistanceRequestScreen,
});
