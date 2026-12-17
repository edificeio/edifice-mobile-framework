import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

import { defineModal } from '~/app/navigation-new';
import WebResourceViewer, { webResourceViewerOptions } from '~/framework/components/pages/web-resource-viewer';
import { scrapbookService, scrapbookUriParser } from '~/framework/modules/scrapbook/service';
import { platformURISource } from '~/framework/util/transport';
import { withSession } from '~/modules/auth/hoc';
import { toURISource } from '~/modules/media/util';
import { I18n } from '~/util/i18n';

const ScrapbookViewerScreen = withSession<StaticScreenProps<{ scrapbookId: string }>>(function ({ route, session }) {
  const { scrapbookId } = route.params;
  const source = React.useMemo(() => {
    const result = platformURISource(session.platform, toURISource<WebViewSourceUri>(scrapbookUriParser.stringify(scrapbookId)));
    const uri = new URL(result.uri);
    uri.searchParams.append('fullscreen', 'true');
    return { ...result, uri: uri.href };
  }, [scrapbookId, session.platform]);

  return (
    <WebResourceViewer
      source={source}
      fetchResource={React.useCallback(async () => {
        await scrapbookService.get(scrapbookId);
      }, [scrapbookId])}
    />
  );
});
ScrapbookViewerScreen.displayName = 'ScrapbookViewerScreen';

export default defineModal({
  // The title is hidden (see `webResourceViewerOptions`): it names the screen in the menu of the native back button
  options: () => ({ ...webResourceViewerOptions(), title: I18n.get('scrapbook-appname') }),
  screen: ScrapbookViewerScreen,
});
