import { h5pEmbedPath } from '~/framework/components/media/h5p-viewer/util';
import { isAllowedInViewer, isPlatformUrl, withQueryParamToken } from '~/framework/components/pages/web-resource-viewer/util';
import { platformURISource } from '~/framework/util/transport/source';

// Native and store dependencies of the transport module, unused by platformURISource
jest.mock('~/framework/modules/auth/redux/reducer', () => ({ getSession: jest.fn() }));
jest.mock('~/framework/modules/media', () => ({ isRequireSource: () => false }));
jest.mock('~/framework/util/appConf', () => ({ __esModule: true, default: {} }));
jest.mock('~/framework/util/app-info', () => ({
  __esModule: true,
  default: { app: { bundleId: 'test-app', readableVersion: '0' }, device: { modelId: 'test-device' } },
}));
jest.mock('~/framework/util/transport/error', () => ({ FetchError: class {}, FetchErrorCode: {} }));

const ACTIVITY_ID = '3f2b8c1e-9a4d-4e7b-8c2f-1a2b3c4d5e6f';
const PLATFORM_URL = 'https://ent.example.org';
const PLATFORM = { url: PLATFORM_URL } as Parameters<typeof platformURISource>[0];
const TOKEN = 'token-value';

/** Url loaded by WebResourceViewer for a source given by a screen, as the H5P viewer builds it */
const viewerUrl = (uri: string, token: string | undefined) =>
  withQueryParamToken(platformURISource(PLATFORM, { uri }).uri!, PLATFORM_URL, token);

const tokenOf = (url: string) => new URL(url).searchParams.get('queryparam_token');

describe('queryparam_token of WebResourceViewer', () => {
  it('is added to the embed page of an activity', () => {
    const url = viewerUrl(h5pEmbedPath(ACTIVITY_ID), TOKEN);
    expect(url).toBe(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}?queryparam_token=${TOKEN}`);
  });

  it('is added to any platform url, after its own query', () => {
    expect(viewerUrl('/scrapbook/print/42?mode=view', TOKEN)).toBe(
      `${PLATFORM_URL}/scrapbook/print/42?mode=view&queryparam_token=${TOKEN}`,
    );
  });

  it.each([
    'https://evil.example/exercices/embed/x',
    'https://ent.example.org.evil.example/exercices/embed/x',
    'https://ent.example.org@evil.example/exercices/embed/x',
    'http://ent.example.org/exercices/embed/x',
    'https://ent.example.org:8443/exercices/embed/x',
    'https://www.youtube.com/embed/x',
  ])('is never added to another origin: %s', uri => {
    const url = viewerUrl(uri, TOKEN);
    expect(tokenOf(url)).toBeNull();
    expect(url).toBe(new URL(uri).href);
  });

  it.each([
    `${ACTIVITY_ID}" onload="alert(1)`,
    `//evil.example/${ACTIVITY_ID}`,
    `https://evil.example/${ACTIVITY_ID}`,
    `@evil.example/${ACTIVITY_ID}`,
    `../../${ACTIVITY_ID}`,
    `${ACTIVITY_ID}?queryparam_token=stolen#x`,
  ])('goes to the platform only, whatever the activity id: %j', activityId => {
    const url = new URL(viewerUrl(h5pEmbedPath(activityId), TOKEN));
    expect(url.origin).toBe(PLATFORM_URL);
    expect(url.searchParams.getAll('queryparam_token')).toEqual([TOKEN]);
  });

  it('leaves the url unchanged without a token', () => {
    expect(viewerUrl(h5pEmbedPath(ACTIVITY_ID), undefined)).toBe(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`);
  });

  it('is never added without a platform', () => {
    expect(withQueryParamToken(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`, undefined, TOKEN)).toBe(
      `${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`,
    );
  });
});

describe('isPlatformUrl', () => {
  it('compares origins', () => {
    expect(isPlatformUrl(`${PLATFORM_URL}/exercices/player/v1/index.html`, PLATFORM_URL)).toBe(true);
    expect(isPlatformUrl(PLATFORM_URL, PLATFORM_URL)).toBe(true);
    expect(isPlatformUrl('https://ent.example.org.evil.example/', PLATFORM_URL)).toBe(false);
    expect(isPlatformUrl('/exercices/embed/x', PLATFORM_URL)).toBe(false);
    expect(isPlatformUrl('not a url', PLATFORM_URL)).toBe(false);
    expect(isPlatformUrl(`${PLATFORM_URL}/x`, undefined)).toBe(false);
  });
});

describe('isAllowedInViewer', () => {
  const topFrame = (url: string) => isAllowedInViewer({ isTopFrame: true, url }, PLATFORM_URL);
  const frame = (url: string) => isAllowedInViewer({ isTopFrame: false, url }, PLATFORM_URL);

  it('keeps the page on the platform', () => {
    expect(topFrame(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`)).toBe(true);
    expect(topFrame('about:blank')).toBe(true);
    // Android does not tell the frame: the request is handled as a top frame one
    expect(isAllowedInViewer({ url: `${PLATFORM_URL}/wiki` }, PLATFORM_URL)).toBe(true);
  });

  it.each([
    'https://evil.example/embed',
    'https://evil.example/?embed=1',
    'https://www.youtube.com/embed/x',
    'https://ent.example.org.evil.example/exercices/embed/x',
    'https://ent.example.org@evil.example/',
    'http://ent.example.org/exercices/embed/x',
    'about:srcdoc',
  ])('opens the page %s outside of the app', url => {
    expect(topFrame(url)).toBe(false);
    expect(isAllowedInViewer({ url }, PLATFORM_URL)).toBe(false);
  });

  it('lets the page load frames of the platform and of known players', () => {
    for (const url of [
      `${PLATFORM_URL}/exercices/player/v1/index.html`,
      'about:blank',
      'about:srcdoc',
      'https://www.youtube.com/embed/x',
      'https://www.youtube-nocookie.com/embed/x',
      'https://www.dailymotion.com/embed/video/x',
      'https://player.vimeo.com/video/1',
      'https://imasdk.googleapis.com/js/core/bridge.html',
      'https://learningapps.org/watch?v=x',
      'https://tube-numerique-educatif.apps.education.fr/videos/embed/x',
    ]) {
      expect(frame(url)).toBe(true);
    }
  });

  it.each([
    'https://evil.example/embed/x',
    'https://www.youtube.com.evil.example/embed/x',
    'https://evilyoutube.com/embed/x',
    'http://www.youtube.com/embed/x',
    // eslint-disable-next-line no-script-url -- test data, never run
    'javascript:alert(1)',
    'data:text/html,<p>x</p>',
  ])('opens the frame %s outside of the app', url => {
    expect(frame(url)).toBe(false);
  });
});
