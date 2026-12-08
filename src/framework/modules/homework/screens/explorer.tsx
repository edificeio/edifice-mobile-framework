import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen, useIsFocused, useNavigation } from '~/app/navigation-new';
import { EmptyScreen } from '~/framework/components/empty-screens';
import ResourceExplorer, {
  explorerScreenHeader,
  ResourceExplorerTemplate,
} from '~/framework/modules/explorer/templates/resource-explorer';
import { getHomeworkWorkflowInformation } from '~/framework/modules/homework/rights';
import { withSession } from '~/modules/auth/hoc';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

export const homeworkExplorerContext = {
  application: 'homeworks',
  resource_type: 'homeworks',
};

export interface HomeworkExplorerProps {
  session: AuthActiveAccount;
  /** Given by the home of `homework`, which shows the explorer: a folder opens in `homework/explorer`, not in the home again */
  onOpenFolder?: ResourceExplorerTemplate.Props['onOpenFolder'];
}

/**
 * The explorer of the diaries. Shown by `homework/explorer` and by the home of `homework` (several diaries).
 */
export function HomeworkExplorer({ onOpenFolder, session }: HomeworkExplorerProps) {
  const navigation = useNavigation();

  const isFocused = useIsFocused();
  const onOpenResource = React.useCallback<NonNullable<ResourceExplorerTemplate.Props['onOpenResource']>>(
    r => {
      if (!isFocused) return;
      navigation.navigate('homework/task-list', { diaryId: r.resourceId });
    },
    [isFocused, navigation],
  );

  const emptyComponent = React.useMemo(() => {
    const homeworkWorkflowInformation = getHomeworkWorkflowInformation(session);
    const hasCreateHomeworkResourceRight = homeworkWorkflowInformation && homeworkWorkflowInformation.create;
    return (
      <EmptyScreen
        svgImage="empty-search"
        title={I18n.get('homework-explorer-emptyscreen-title')}
        text={I18n.get('homework-explorer-emptyscreen-text')}
        buttonText={hasCreateHomeworkResourceRight ? I18n.get('homework-explorer-creatediary') : undefined}
        buttonUrl="/homeworks"
        buttonAction={() => {
          //Trackers.trackEvent('Homework', 'GO TO', 'Create in Browser');
        }}
      />
    );
  }, [session]);

  return (
    <ResourceExplorer
      onOpenFolder={onOpenFolder}
      onOpenResource={onOpenResource}
      emptyComponent={emptyComponent}
      context={homeworkExplorerContext}
    />
  );
}

// # Screen

const HomeworkExplorerScreen = withSession<StaticScreenProps<ResourceExplorerTemplate.NavParams | undefined>>(function ({
  session,
}) {
  return <HomeworkExplorer session={session} />;
});
HomeworkExplorerScreen.displayName = 'HomeworkExplorerScreen';

export default defineScreen({
  options: explorerScreenHeader(homeworkExplorerContext, 'homework-explorer-homeworks'),
  screen: HomeworkExplorerScreen,
});
