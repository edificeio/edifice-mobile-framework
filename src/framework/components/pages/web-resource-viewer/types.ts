import { WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

export interface WebResourceViewerProps {
  source: WebViewSourceUri;
  fetchResource?: () => Promise<void>;
}
