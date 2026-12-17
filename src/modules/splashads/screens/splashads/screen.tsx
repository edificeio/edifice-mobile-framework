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
import { getCurrentSplashadsUrl } from '~/modules/splashads/actions';
import { I18n } from '~/util/i18n';

import styles from './styles';

/** Without a loaded page after this time, the modal shows an empty screen. */
const LOADING_TIMEOUT_MS = 20000;

/**
 * The page of the day, for the profile of the session in the language of the app (`getCurrentSplashadsUrl`). No params: opened by
 * `checkAndShowSplashAds` and by « Mon compte ». Without a page (no splashads, no page in this language), an empty screen.
 */
const SplashadsScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const source = getCurrentSplashadsUrl(session.platform, session.user.type);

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
    () => (source ? platformURISource(session.platform, toURISource<WebViewSourceUri>(source)) : undefined),
    [session.platform, source],
  );

  return isTimeout || !webViewSource ? (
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
    // Hidden title, which names the screen in the menu of the native back button
    headerTitle: () => '',
    presentation: 'fullScreenModal',
    statusBarStyle: 'dark',
    title: I18n.get('splashads-title'),
  }),
  screen: SplashadsScreen,
});
