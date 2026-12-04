import * as React from 'react';
import { Platform } from 'react-native';

import { StaticScreenProps } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import WebView, { WebViewProps } from 'react-native-webview';
import { WebViewErrorEvent, WebViewHttpErrorEvent, WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

import { defineModal } from '~/app/navigation-new';
import theme from '~/app/theme';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import { openUrl } from '~/framework/util/linking';
import { platformURISource } from '~/framework/util/transport';
import { withSession } from '~/modules/auth/hoc';
import { toURISource } from '~/modules/media/util';

import styles from './styles';
import type { SplashadsScreenNavParams } from './types';

/** Without a loaded page after this time, the modal shows an empty screen. */
const LOADING_TIMEOUT_MS = 20000;

const SplashadsScreen = withSession<StaticScreenProps<SplashadsScreenNavParams>>(function ({ route, session }) {
  const source = route.params.resourceUri;

  const [isTimeout, setIsTimeout] = React.useState(false);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const firstLoadRef = React.useRef(true);

  const insets = useSafeAreaInsets();
  const bottomStyle = React.useMemo(() => ({ marginBottom: Platform.OS === 'android' ? insets.bottom : 0 }), [insets.bottom]);

  const onLoad = React.useCallback(() => {
    firstLoadRef.current = false;
  }, []);

  // Nothing loaded after 20 s: empty screen. The timer stops once the page is loaded.
  React.useEffect(() => {
    if (isLoaded) return;
    const timeoutId = setTimeout(() => setIsTimeout(true), LOADING_TIMEOUT_MS);
    return () => clearTimeout(timeoutId);
  }, [isLoaded]);

  const onShouldStartLoadWithRequest = React.useCallback<NonNullable<WebViewProps['onShouldStartLoadWithRequest']>>(request => {
    if (firstLoadRef.current) return true;
    openUrl(request.url);
    return false;
  }, []);

  const onLoadEnd = React.useCallback(() => setIsLoaded(true), []);

  const onError = React.useCallback(({ nativeEvent }: WebViewErrorEvent) => {
    console.error('SplashAds::onError => ', nativeEvent);
    setIsTimeout(true);
  }, []);

  const onHttpError = React.useCallback(({ nativeEvent }: WebViewHttpErrorEvent) => {
    console.error('SplashAds::onHttpError => ', nativeEvent.statusCode);
  }, []);

  const webViewSource = React.useMemo(
    () => platformURISource(session.platform, toURISource<WebViewSourceUri>(source)),
    [session.platform, source],
  );

  return isTimeout ? (
    <EmptyContentScreen />
  ) : (
    <WebView
      javaScriptEnabled
      scalesPageToFit
      setSupportMultipleWindows={false}
      showsHorizontalScrollIndicator={false}
      source={webViewSource}
      startInLoadingState
      style={[styles.splashads, bottomStyle]}
      webviewDebuggingEnabled={__DEV__}
      onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
      onLoadEnd={onLoadEnd}
      bounces={false}
      onLoad={onLoad}
      incognito
      onHttpError={onHttpError}
      onError={onError}
      testID="splash-ads-view"
    />
  );
});
SplashadsScreen.displayName = 'SplashadsScreen';

export default defineModal({
  options: () => ({
    headerShadowVisible: false,
    headerStyle: { backgroundColor: theme.palette.grey.white?.toString() },
    headerTintColor: theme.palette.grey.black?.toString(),
    headerTitle: () => '',
    presentation: 'fullScreenModal',
    statusBarStyle: 'dark',
  }),
  screen: SplashadsScreen,
});
