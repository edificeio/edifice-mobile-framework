import * as React from 'react';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

import { UI_SIZES } from '~/framework/components/constants';
import { computeWebResourceViewerNavbar, WebResourceViewer } from '~/framework/components/pages/web-resource-viewer';
import { assertSession } from '~/framework/modules/auth/redux/reducer';
import { toURISource } from '~/framework/modules/media';
import { platformURISource } from '~/framework/util/transport';

import type { H5PViewerScreenProps } from './types';
import { h5pEmbedPath } from './util';

export const computeNavBar = computeWebResourceViewerNavbar;

/**
 * Displays an H5P activity inserted in a rich content (wiki page…) through the platform embed page.
 * The URL belongs to the platform, so WebResourceViewer adds the queryparam_token that opens the session.
 */
export default function H5PViewerScreen({ navigation, route }: H5PViewerScreenProps) {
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
  return (
    <WebResourceViewer
      contentInsets={contentInsets}
      navigation={navigation}
      source={React.useMemo(
        () => platformURISource(session.platform, toURISource<WebViewSourceUri>(h5pEmbedPath(route.params.activityId))),
        [route.params.activityId, session.platform],
      )}
    />
  );
}
