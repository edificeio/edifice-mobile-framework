/**
 * Opens urls outside of the app (browser, other apps), with a confirmation and the auto-login on the platform of the connected account.
 * An url of the platform may open in the app instead, if the url handler of the session takes it (`setUrlHandler`). This file knows
 * neither the modules nor the navigation: the handler does (`useUrlOpening`).
 */
import { Alert, Linking } from 'react-native';

import { decode } from 'html-entities';

import Toast from '~/framework/components/toast';
import appConf from '~/framework/util/appConf';
import { refreshQueryParamToken } from '~/modules/auth/flows/refresh-query-param-token';
import { getActiveAccount } from '~/modules/auth/store/accounts';
import { I18n } from '~/util/i18n';

import type { OpenUrlAsyncOptions, OpenUrlConfirmation, OpenUrlOptions } from './types';

export type { OpenUrlAsyncOptions, OpenUrlConfirmation, OpenUrlOptions };

/**
 * Opens in the app an url of the platform (absolute). Gives `false` to let it open in the browser; else it takes it, and gives a
 * promise of whether it opened: `false` if the user chose to stay where they were (a screen that asks before it is left).
 */
export type UrlHandler = (url: URL) => false | Promise<boolean>;

/**
 * An exception, accepted on purpose: a global and mutable handler, set from outside, instead of reading the modules (their intents)
 * directly. Elsewhere this is an anti-pattern: what a module brings goes through the module system, read from where it is used.
 * The gain: `openUrl` depends on no React component (no hook, no navigation), so it stays callable from anywhere (services,
 * notification handlers, `sessionEffect`), and none of its callers had to change. Reading the modules and navigating here would need
 * a hook (`useOpenUrl`), so a change of every caller, and those outside React can't call one.
 * What keeps it safe: there is only one handler at a time, set by the layout of the tabs (`useUrlOpening`) while a session is shown,
 * and removed when it unmounts. This file still knows neither the modules nor the navigation.
 */
let urlHandler: UrlHandler | undefined;

/**
 * Sets the url handler, tried by `openUrlAsync` before the browser for the urls of the platform of the connected account. One at a
 * time: it replaces the previous one. Set by the session (`useUrlOpening`): without session, the urls open in the browser.
 * @returns the function that removes it (if it is still the one set).
 */
export const setUrlHandler = (handler: UrlHandler) => {
  urlHandler = handler;
  return () => {
    if (urlHandler === handler) urlHandler = undefined;
  };
};

/** Asks the user to confirm. Resolves `true` if they did, `false` if they cancelled or dismissed the alert. */
const confirm = (confirmation: OpenUrlConfirmation) =>
  new Promise<boolean>(resolve => {
    Alert.alert(
      confirmation.title ?? I18n.get('linking-redirectbrowser-title'),
      confirmation.message ?? I18n.get('linking-redirectbrowser-message'),
      [
        { onPress: () => resolve(false), style: 'cancel', text: confirmation.cancel ?? I18n.get('common-cancel') },
        { onPress: () => resolve(true), style: 'default', text: confirmation.continue ?? I18n.get('common-continue') },
      ],
      { cancelable: true, ...confirmation.options, onDismiss: () => resolve(false) },
    );
  });

/**
 * Opens the url outside of the app, after a confirmation (unless `confirmation` is `false`). In order:
 *
 * 1. An url without domain (`/workspace/document/123`) is the one of the platform of the connected account.
 * 2. An url of the platform of the connected account (same origin) is given to the url handler (`setUrlHandler`), if there is one:
 *    if it takes it, it opens in the app and nothing is asked.
 * 3. Else, it is open in the browser logged in: a query param token is added. If the token can't be obtained, the url is open anyway,
 *    without it. The other urls are open as they are.
 *
 * Resolves `true` if the url is open (in the app or outside), `false` if the user cancelled: the confirmation, or, in the app, a
 * screen they chose not to leave. Rejects if the url can't be open: use `openUrl` to
 * have the error shown to the user.
 */
export async function openUrlAsync(_url: string, { confirmation = {} }: OpenUrlAsyncOptions = {}): Promise<boolean> {
  let url = normalizeYoutubeUrl(decode(_url));

  // The account is only needed for the urls of its platform (relative ones included), so nothing is required for the other urls.
  const account = getActiveAccount();
  const platform = account ? appConf.getExpandedPlatform(account.platform) : undefined;
  if (url.startsWith('/')) {
    if (!platform) throw new Error(`[openUrl] no platform to resolve the relative url ${url}`);
    url = new URL(url, platform.url).href;
  }
  // Throws if the url is not valid. Same origin, not just the same beginning: `https://ent.fr.evil.com` starts like `https://ent.fr`.
  const { origin } = new URL(url);
  const isUrlInternal = !!platform && origin === new URL(platform.url).origin;

  const opening = isUrlInternal ? urlHandler?.(new URL(url)) : undefined;
  if (opening) return opening;

  if (confirmation && !(await confirm(confirmation))) return false;

  if (account && isUrlInternal) {
    try {
      const queryParamToken = await refreshQueryParamToken(account);
      const urlObj = new URL(url);
      urlObj.searchParams.append('queryparam_token', queryParamToken.value);
      url = urlObj.href;
    } catch (e) {
      console.warn('[openUrl] - unable to get the query param token, the url is open without it: ', e);
    }
  }

  console.debug(`[openUrl] - open ${url}`);
  await Linking.openURL(url);
  return true;
}

/**
 * Same as `openUrlAsync`, for the callers that don't wait for it: shows an error toast if the url can't be open, and tells how it went
 * through the callbacks.
 */
export function openUrl(url: string, { errorText, onCancel, onError, onSuccess, ...options }: OpenUrlOptions = {}): void {
  openUrlAsync(url, options).then(
    opened => (opened ? onSuccess : onCancel)?.(),
    e => {
      console.error(`[openUrl] - unable to open ${url}: `, e);
      Toast.showError(errorText ?? I18n.get('linking-redirectbrowser-error'));
      onError?.(e);
    },
  );
}

const normalizeYoutubeUrl = (url: string) => {
  try {
    const urlObj = new URL(url);

    const hostname = urlObj.hostname.toLowerCase();
    const isYoutubeDomain = hostname.includes('youtube.com') || hostname.includes('youtu.be');

    if (!isYoutubeDomain) {
      return url;
    }

    // Extract video ID (/embed/BLvzDXtn-bo)
    const videoId = urlObj.pathname.split('/embed/')[1];
    if (!videoId) return url;

    // Extract timestamp if provided
    const startTime = urlObj.searchParams.get('start') || urlObj.searchParams.get('t');

    // Build watch url
    const watchUrl = new URL(`https://www.youtube.com/watch?v=${videoId}`);
    if (startTime) {
      watchUrl.searchParams.append('start', startTime);
    }

    return watchUrl.toString();
  } catch {
    return url;
  }
};
