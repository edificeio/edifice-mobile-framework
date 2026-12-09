import * as React from 'react';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

import { UI_SIZES } from '~/framework/components/constants';
import { computeWebResourceViewerNavbar, WebResourceViewer } from '~/framework/components/pages/web-resource-viewer';
import { assertSession } from '~/framework/modules/auth/redux/reducer';
import { toURISource } from '~/framework/modules/media';
import { platformURISource } from '~/framework/util/transport';

import type { H5PViewerScreenProps } from './types';
import { h5pEmbedPath, isH5PActivityId } from './util';

export const computeNavBar = computeWebResourceViewerNavbar;

/**
 * Displays an H5P activity inserted in a rich content (wiki page…) through the platform embed page.
 * The URL belongs to the platform, so WebResourceViewer adds the queryparam_token that opens the session.
 * It carries the surface and the host given by the module that opens the activity, if any.
 * The screen closes at once when its param is not an activity id: no URL is built from it.
 */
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
      top: insets.top,
    }),
    [insets.bottom, insets.left, insets.right, insets.top],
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

  return source ? <WebResourceViewer contentInsets={contentInsets} navigation={navigation} source={source} /> : null;
}
