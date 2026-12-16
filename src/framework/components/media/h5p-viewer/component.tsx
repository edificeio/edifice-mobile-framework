import * as React from 'react';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

import { I18n } from '~/app/i18n';
import { modalScreenOptions } from '~/app/navigation/util';
import { UI_SIZES } from '~/framework/components/constants';
import { WebResourceViewer } from '~/framework/components/pages/web-resource-viewer';
import { assertSession } from '~/framework/modules/auth/redux/reducer';
import { toURISource } from '~/framework/modules/media';
import { platformURISource } from '~/framework/util/transport';

import type { H5PViewerScreenProps } from './types';
import { h5pEmbedPath, isH5PActivityId } from './util';

export const H5PViewerScreenOptions = modalScreenOptions('fullScreenModal', () => ({ title: I18n.get('h5p-activity-title') }));

export default function H5PViewerScreen({ navigation, route }: H5PViewerScreenProps) {
  const { activityId, host, surface } = route.params;
  const isActivityId = isH5PActivityId(activityId);
  const session = assertSession();
  const insets = useSafeAreaInsets();
  // The page fills the screen: safe areas on all sides, plus side margins
  const contentInsets = React.useMemo(
    () => ({
      bottom: insets.bottom,
      left: insets.left + UI_SIZES.spacing.medium,
      right: insets.right + UI_SIZES.spacing.medium,
      // The header already keeps the room of the status bar
      top: UI_SIZES.spacing.medium,
    }),
    [insets.bottom, insets.left, insets.right],
  );
  const source = React.useMemo(
    () =>
      isActivityId
        ? platformURISource(session.platform, toURISource<WebViewSourceUri>(h5pEmbedPath(activityId, surface, host)))
        : undefined,
    [activityId, host, isActivityId, session.platform, surface],
  );

  React.useEffect(() => {
    if (!isActivityId) navigation.goBack();
  }, [isActivityId, navigation]);

  return source ? (
    <WebResourceViewer contentInsets={contentInsets} navigation={navigation} showCloseButton={false} source={source} />
  ) : null;
}
