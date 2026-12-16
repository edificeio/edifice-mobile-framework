/**
 * Hosts of the players that platform pages embed in frames (videos of a scrapbook…), with their subdomains.
 * Other frames are opened outside of the app.
 */
const EMBED_FRAME_HOSTS = [
  'apps.education.fr',
  'dailymotion.com',
  'imasdk.googleapis.com',
  'learningapps.org',
  'vimeo.com',
  'youtube-nocookie.com',
  'youtube.com',
];

const parseUrl = (url: string): URL | undefined => {
  try {
    return new URL(url);
  } catch {
    return undefined;
  }
};

/** Same origin as the platform, whose url is an origin (`session.platform.url`) */
export const isPlatformUrl = (url: string, platformUrl: string | undefined): boolean =>
  !!platformUrl && parseUrl(url)?.origin === platformUrl;

const isEmbedFrameUrl = (url: string): boolean => {
  const parsedUrl = parseUrl(url);
  if (parsedUrl?.protocol !== 'https:') return false;
  const { hostname } = parsedUrl;
  return EMBED_FRAME_HOSTS.some(host => hostname === host || hostname.endsWith(`.${host}`));
};

/**
 * Url loaded by the viewer. Only a platform url gets the queryparam_token, that the platform swaps for the session:
 * the token never goes to another origin.
 */
export const withQueryParamToken = (uri: string, platformUrl: string | undefined, token: string | undefined): string => {
  const url = new URL(uri);
  if (token && isPlatformUrl(url.href, platformUrl)) url.searchParams.append('queryparam_token', token);
  return url.href;
};

/**
 * Navigations allowed in the viewer after its first load. The page shows content written by users, so its own
 * navigations stay on the platform. Frames (only iOS asks for them) may also come from known players.
 * Anything else is opened outside of the app.
 */
export const isAllowedInViewer = (request: { isTopFrame?: boolean; url: string }, platformUrl: string | undefined): boolean => {
  const { isTopFrame, url } = request;
  if (url === 'about:blank' || isPlatformUrl(url, platformUrl)) return true;
  return isTopFrame === false && (url === 'about:srcdoc' || isEmbedFrameUrl(url));
};
