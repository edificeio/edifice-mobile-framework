import * as React from 'react';
import { View } from 'react-native';

import CookieManager from '@preeternal/react-native-cookie-manager';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import Orientation, {
  LANDSCAPE_LEFT,
  LANDSCAPE_RIGHT,
  OrientationLocker,
  OrientationLockerProps,
  OrientationType,
  PORTRAIT,
} from 'react-native-orientation-locker';
import { OnShouldStartLoadWithRequest } from 'react-native-webview/lib/WebViewTypes';

import { transparentHeaderOptions, useFocusEffect } from '~/app/navigation-new';
import theme from '~/app/theme';
import IconButton from '~/framework/components/buttons/icon';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyConnectionScreen, EmptyContentScreen } from '~/framework/components/empty-screens';
import { LoadingIndicator } from '~/framework/components/loading';
import WebView from '~/framework/components/webview';
import { useConstructor } from '~/framework/hooks/constructor';
import { ContentLoader } from '~/framework/hooks/loader';
import { openUrl } from '~/framework/util/linking';
import { refreshQueryParamToken } from '~/modules/auth/flows/refresh-query-param-token';
import { useSession } from '~/modules/auth/store/accounts';

import styles from './styles';
import { WebResourceViewerProps } from './types';

/**
 * Options of the modal that shows the viewer (`defineModal`): full screen, without header (the viewer has its own close button).
 */
export const webResourceViewerOptions = (): NativeStackNavigationOptions => ({
  headerTitle: () => '',
  ...transparentHeaderOptions,
  presentation: 'fullScreenModal',
});

const renderLoading = () => <LoadingIndicator />;

const useScreenUnlockOrientation = () => {
  const [orientation, setOrientation] = React.useState<OrientationLockerProps['orientation']>(PORTRAIT);

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        Orientation.lockToPortrait();
      };
    }, []),
  );

  const onDeviceOrientationChange = React.useCallback((o: OrientationType) => {
    if (o === OrientationType.PORTRAIT) {
      setOrientation(PORTRAIT);
    } else if (o === OrientationType['LANDSCAPE-LEFT']) {
      setOrientation(LANDSCAPE_LEFT);
    } else if (o === OrientationType['LANDSCAPE-RIGHT']) {
      setOrientation(LANDSCAPE_RIGHT);
    } else {
      // do not change orientation.
    }
  }, []);

  const orientationElement = <OrientationLocker orientation={orientation} onDeviceChange={onDeviceOrientationChange} />;

  const toggleOrientation = React.useCallback(() => {
    if (orientation !== PORTRAIT) {
      setOrientation(PORTRAIT);
    } else {
      setOrientation(LANDSCAPE_LEFT);
    }
  }, [orientation]);
  return [orientationElement, orientation, toggleOrientation] as const;
};

export default function WebviewResourceViewer({ fetchResource, source: _source }: WebResourceViewerProps) {
  const session = useSession();
  const sourceOrigin = new URL(_source.uri).origin;
  const isUrlInternal = session && sourceOrigin === session.platform.url;
  const source = React.useMemo(() => {
    const url = new URL(_source.uri);
    if (isUrlInternal && session.tokens.queryParam) url.searchParams.append('queryparam_token', session.tokens.queryParam.value);
    return { ..._source, uri: url.href };
  }, [_source, isUrlInternal, session?.tokens.queryParam]);

  const checkResourceAvailability = React.useCallback(async () => {
    if (isUrlInternal) {
      await refreshQueryParamToken(session);
    }
    return fetchResource?.();
  }, [fetchResource, isUrlInternal, session]);

  const [orientationElement, orientation, toggleOrientation] = useScreenUnlockOrientation();

  const [webviewError, setWebviewError] = React.useState(false);
  const onError = React.useCallback(() => setWebviewError(true), []);

  const firstLoadRef = React.useRef(true);
  const onLoad = React.useCallback(() => {
    firstLoadRef.current = false;
  }, []);

  const onShouldStartLoadWithRequest: OnShouldStartLoadWithRequest = React.useCallback(
    request => {
      if (firstLoadRef.current) return true;
      const reqUrl = request.url;

      if (
        !(session && reqUrl.startsWith(session.platform.url)) &&
        !reqUrl.includes('embed') &&
        !reqUrl.includes('imasdk.googleapis.com') &&
        !reqUrl.includes('player.vimeo.com') &&
        !reqUrl.includes('learningapps.org') &&
        reqUrl !== 'about:blank'
      ) {
        openUrl(reqUrl);
        return false;
      }
      return true;
    },
    [session],
  );

  useConstructor(() => {
    CookieManager.clearAll(true);
  });

  const webviewElement = React.useMemo(
    () => (
      <WebView
        javaScriptEnabled
        renderLoading={renderLoading}
        scalesPageToFit
        setSupportMultipleWindows={false}
        showsHorizontalScrollIndicator={false}
        source={source}
        startInLoadingState
        style={styles.webview}
        webviewDebuggingEnabled={__DEV__}
        onError={onError}
        onHttpError={onError}
        onLoad={onLoad}
        onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
      />
    ),
    [onError, onLoad, onShouldStartLoadWithRequest, source],
  );

  const renderContent = React.useCallback(
    () => (
      <View style={styles.page}>
        {orientationElement}
        {webviewElement}
        <IconButton
          style={styles.button}
          icon={orientation === OrientationType.PORTRAIT ? 'ui-fullScreen' : 'ui-closeFullScreen'}
          action={toggleOrientation}
          color={theme.palette.grey.black}
          size={UI_SIZES.elements.icon.small}
        />
      </View>
    ),
    [orientation, orientationElement, toggleOrientation, webviewElement],
  );

  const renderEmpty = React.useCallback(
    () => (
      <View style={styles.page}>
        <OrientationLocker orientation={OrientationType.PORTRAIT} />
        <View style={styles.error}>{webviewError ? <EmptyConnectionScreen /> : <EmptyContentScreen />}</View>
      </View>
    ),
    [webviewError],
  );

  return (
    <ContentLoader
      loadContent={checkResourceAvailability}
      renderContent={webviewError ? renderEmpty : renderContent}
      renderError={renderEmpty}
    />
  );
}
