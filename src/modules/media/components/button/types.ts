import { ColorValue, ImageURISource, ViewStyle } from 'react-native';

import type { ReactVideoSourceProperties } from 'react-native-video';
import { WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

import type { SvgIconName } from '~/framework/components/picture';
import type { AudienceParameter } from '~/modules/audience/model';
import { MediaType } from '~/modules/media/types';

export type IPlayerProps = (
  | { type: MediaType.AUDIO | MediaType.VIDEO; source: ReactVideoSourceProperties }
  | { type: MediaType.EMBEDDED; source: WebViewSourceUri }
) & {
  onPreviewPress?: () => void;
  posterSource?: ImageURISource;
  ratio?: number;
  style?: ViewStyle;
  referer: AudienceParameter;
};

export interface MediaIconProps {
  color?: ColorValue;
  icon: SvgIconName;
  iconSize?: number;
  style?: object;
}
