import * as React from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';

import { useDispatch } from 'react-redux';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { SmallText } from '~/framework/components/text';
import { useIntegratedQuery } from '~/framework/modules/edificepronote/hooks/use-integrated-query';
import { errorI18nKey } from '~/framework/modules/edificepronote/service/error';
import { refreshMountedQueries } from '~/framework/modules/edificepronote/service/query-cache';
import type { IntegratedAccount, IntegratedCapability, IntegratedMode } from '~/framework/modules/edificepronote/service/types';

import { EvaluationsTab } from './evaluations-tab';
import { GradesTab } from './grades-tab';
import { HomeworkTab } from './homework-tab';
import { IntegratedHeader } from './integrated-header';
import { IntegratedOverview } from './integrated-overview';
import { IntegratedSegmented } from './integrated-segmented';
import { MenusTab } from './menus-tab';
import { NewsTab } from './news-tab';
import { NotebookTab } from './notebook-tab';
import { sharedStyles } from './styles';
import { IntegratedErrorState, IntegratedLoader } from './tab-states';
import { TimetableTab } from './timetable-tab';
import { UnavailableState } from './unavailable-state';

const styles = StyleSheet.create({
  content: {
    gap: UI_SIZES.spacing.medium,
    padding: UI_SIZES.spacing.medium,
    paddingBottom: UI_SIZES.spacing.large,
  },
  page: {
    backgroundColor: theme.ui.background.page,
    flex: 1,
  },
});

const TABS: Record<IntegratedCapability, React.ComponentType<{ child: number }>> = {
  evaluations: EvaluationsTab,
  grades: GradesTab,
  homework: HomeworkTab,
  menus: MenusTab,
  news: NewsTab,
  notebook: NotebookTab,
  timetable: TimetableTab,
};

// An unknown child falls back on the first child of a parent.
const resolveChild = (account: IntegratedAccount | undefined, requested: number) =>
  account?.children.length && !account.children.some(({ index }) => index === requested) ? account.children[0].index : requested;

export const IntegratedView = ({ mode }: { mode: IntegratedMode | null }) => {
  const dispatch = useDispatch();
  const { data, error, isPending, refetch } = useIntegratedQuery('account');
  const [requestedChild, setRequestedChild] = React.useState(0);
  const [selectedTab, setSelectedTab] = React.useState<IntegratedCapability>();
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const child = resolveChild(data, requestedChild);
  // A capability this version does not know has no rubric to show.
  const capabilities = React.useMemo(() => (data?.capabilities ?? []).filter(capability => capability in TABS), [data]);
  const tabOptions = React.useMemo(
    () => capabilities.map(value => ({ label: I18n.get(`edificepronote-integrated-tab-${value}`), value })),
    [capabilities],
  );
  const tab = selectedTab && capabilities.includes(selectedTab) ? selectedTab : capabilities[0];
  const TabContent = tab ? TABS[tab] : undefined;

  const handleRefresh = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshMountedQueries(dispatch);
    } finally {
      setIsRefreshing(false);
    }
  }, [dispatch]);

  if (error && !data) return <UnavailableState messageKey={errorI18nKey(error)} onRetry={refetch} />;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}>
      <IntegratedHeader account={data} mode={mode} child={child} onChildSelect={setRequestedChild} />
      {isPending ? <IntegratedLoader /> : null}
      {error ? <IntegratedErrorState error={error} /> : null}
      {data && capabilities.length === 0 ? (
        <SmallText style={sharedStyles.muted}>{I18n.get('edificepronote-integrated-empty-tabs')}</SmallText>
      ) : null}
      {TabContent ? (
        <>
          <IntegratedOverview key={`overview-${child}`} child={child} capabilities={capabilities} />
          <IntegratedSegmented key={capabilities.join('|')} options={tabOptions} value={tab} onChange={setSelectedTab} />
          <TabContent key={`${tab}-${child}`} child={child} />
        </>
      ) : null}
    </ScrollView>
  );
};
