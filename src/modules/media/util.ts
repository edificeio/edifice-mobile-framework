import { ImageRequireSource, ImageSourcePropType, ImageURISource } from 'react-native';

import { ReactVideoSourceProperties } from 'react-native-video';
import { WebViewSourceUri } from 'react-native-webview/lib/WebViewTypes';

import { assertSession } from '~/modules/auth/store/accounts';

import { Media } from './types';

export function isRequireSource(input: ImageSourcePropType): input is ImageRequireSource {
  return typeof input === 'number';
}

/**
 * Convert any source information to a shiny well-formated URISource object.
 * Use type parameter to narrow what type of URISource you expect to get.
 * @param src
 * @returns
 */
export const toURISource = <SourceType extends ImageURISource | ReactVideoSourceProperties | WebViewSourceUri>(
  src: Media['src'],
): typeof src extends undefined ? undefined : Pick<SourceType, 'uri'> =>
  src instanceof URL ? { uri: src.href } : typeof src === 'string' ? { uri: src } : src;

export const toImageURISourceArray = (srcs: Media['src'][]) => srcs.map(toURISource);

export const injectImageSource = (input: ImageSourcePropType, init: ImageURISource) => {
  if (isRequireSource(input)) return input;
  if (Array.isArray(input)) return input.map(i => ({ ...i, ...init }) as ImageURISource);
  else return { ...input, ...init } as ImageURISource;
};

/**
 * The url of the thumbnail of a video of the workspace, on the platform of the session (`size`: width and height; without it, the
 * one the server gives).
 */
export const computeVideoThumbnail = (id: string, size?: number[]) => {
  const session = assertSession();
  return `${session.platform.url}/workspace/document/${id}${size && size[0] && size[1] ? `?thumbnail=${size[0]}x${size[1]}` : ''}`;
};
