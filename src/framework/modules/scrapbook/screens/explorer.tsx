/**
 * Scrapbook explorer: the folders and the scrapbooks of the user (template of `explorer`).
 */
import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen, useNavigation } from '~/app/navigation-new';
import { EmptyScreen } from '~/framework/components/empty-screens';
import ResourceExplorer, {
  explorerScreenHeader,
  ResourceExplorerTemplate,
} from '~/framework/modules/explorer/templates/resource-explorer';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

const explorerContext = {
  application: 'scrapbook',
  resource_type: 'scrapbook',
};

const ScrapbookExplorerScreen = withSession<StaticScreenProps<ResourceExplorerTemplate.NavParams | undefined>>(function () {
  const navigation = useNavigation();

  const emptyComponent = React.useMemo(() => {
    return (
      <EmptyScreen
        svgImage="empty-hammock"
        title={I18n.get('scrapbook-emptyscreen-title')}
        text={I18n.get('scrapbook-emptyscreen-text')}
      />
    );
  }, []);

  const onOpenResource = React.useCallback<NonNullable<ResourceExplorerTemplate.Props['onOpenResource']>>(
    item => {
      navigation.navigate('scrapbook/details', { scrapbookId: item.resourceId });
    },
    [navigation],
  );

  return <ResourceExplorer onOpenResource={onOpenResource} emptyComponent={emptyComponent} context={explorerContext} />;
});
ScrapbookExplorerScreen.displayName = 'ScrapbookExplorerScreen';

export default defineScreen({
  options: explorerScreenHeader(explorerContext, 'scrapbook-appname'),
  screen: ScrapbookExplorerScreen,
});
