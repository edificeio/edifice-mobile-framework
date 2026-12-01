import {
  H5P_ACTIVITY_ID_ATTRIBUTE,
  H5P_ACTIVITY_ID_PATTERN,
  H5P_BLOCK_SELECTOR,
  H5P_EMBED_PATH,
  h5pEmbedPath,
  isH5PActivityId,
  isH5PPreviewFrameUrl,
} from '~/framework/components/media/h5p-viewer/util';

const ACTIVITY_ID = '3f2b8c1e-9a4d-4e7b-8c2f-1a2b3c4d5e6f';
const PLATFORM_URL = 'https://ent.example.org';

/** Values an attacker can write in `data-activity-id`, as `getAttribute` returns them (entities decoded). */
const INJECTED_ATTRIBUTE_VALUES = [
  `${ACTIVITY_ID}" onload="alert(1)`,
  `" onload="alert(1)`,
  `${ACTIVITY_ID}'><script>alert(1)</script>`,
  `<img src=x onerror=alert(1)>`,
  // eslint-disable-next-line no-script-url -- test data, never run
  `javascript:alert(1)`,
  `//evil.example/${ACTIVITY_ID}`,
  `https://evil.example/exercices/embed/${ACTIVITY_ID}`,
  `../../auth/logout`,
  `../${ACTIVITY_ID}`,
  `${ACTIVITY_ID}/../../auth/logout`,
  `${ACTIVITY_ID}?queryparam_token=stolen`,
  `${ACTIVITY_ID}#fragment`,
  `${ACTIVITY_ID}%2F..`,
  `%33f2b8c1e-9a4d-4e7b-8c2f-1a2b3c4d5e6f`,
  `${ACTIVITY_ID}\n`,
  `\n${ACTIVITY_ID}`,
  ` ${ACTIVITY_ID}`,
  `${ACTIVITY_ID} `,
  `${ACTIVITY_ID}\u0000`,
  `{${ACTIVITY_ID}}`,
  `urn:uuid:${ACTIVITY_ID}`,
  // Full width digits and a Cyrillic "е": they look like an id but are not hexadecimal
  '３f2b8c1e-9a4d-4e7b-8c2f-1a2b3c4d5e6f',
  '3f2b8c1е-9a4d-4e7b-8c2f-1a2b3c4d5e6f',
  '.',
  '..',
];

describe('H5P block selector', () => {
  it('matches the HTML of the `h5p` node of the web editor', () => {
    expect(H5P_BLOCK_SELECTOR).toBe('div[data-type="h5p"][data-activity-id]');
    expect(H5P_ACTIVITY_ID_ATTRIBUTE).toBe('data-activity-id');
  });

  it('reads the id from an attribute the selector requires', () => {
    expect(H5P_BLOCK_SELECTOR).toContain(`[${H5P_ACTIVITY_ID_ATTRIBUTE}]`);
  });

  it('no longer matches the former H5P blocks', () => {
    expect(H5P_BLOCK_SELECTOR).not.toContain('data-h5p-id');
    expect(H5P_BLOCK_SELECTOR).not.toContain('h5p-activity');
  });

  it('can be injected as is in the style and the script of the rich text page', () => {
    expect(H5P_BLOCK_SELECTOR).not.toMatch(/[<>\n\r\\`$]/);
    expect(JSON.parse(JSON.stringify(H5P_BLOCK_SELECTOR))).toBe(H5P_BLOCK_SELECTOR);
  });
});

describe('isH5PActivityId', () => {
  it('accepts a UUID, whatever its case', () => {
    expect(isH5PActivityId(ACTIVITY_ID)).toBe(true);
    expect(isH5PActivityId(ACTIVITY_ID.toUpperCase())).toBe(true);
    expect(isH5PActivityId('00000000-0000-0000-0000-000000000000')).toBe(true);
  });

  it('rejects values that are not strings', () => {
    expect(isH5PActivityId(undefined)).toBe(false);
    expect(isH5PActivityId(null)).toBe(false);
    expect(isH5PActivityId(42)).toBe(false);
    expect(isH5PActivityId([ACTIVITY_ID])).toBe(false);
    expect(isH5PActivityId({ toString: () => ACTIVITY_ID })).toBe(false);
  });

  it('rejects strings that are not a UUID', () => {
    expect(isH5PActivityId('')).toBe(false);
    expect(isH5PActivityId('42')).toBe(false);
    expect(isH5PActivityId(ACTIVITY_ID.replace(/-/g, ''))).toBe(false);
    expect(isH5PActivityId(ACTIVITY_ID.slice(0, -1))).toBe(false);
    expect(isH5PActivityId(`${ACTIVITY_ID}0`)).toBe(false);
    expect(isH5PActivityId(ACTIVITY_ID.replace('f', 'g'))).toBe(false);
  });

  it.each(INJECTED_ATTRIBUTE_VALUES)('rejects the injected value %j', value => {
    expect(isH5PActivityId(value)).toBe(false);
  });

  it('gives the same answer on every call, so the page can reuse the pattern', () => {
    expect(H5P_ACTIVITY_ID_PATTERN.flags).toBe('i');
    expect([1, 2, 3].map(() => H5P_ACTIVITY_ID_PATTERN.test(ACTIVITY_ID))).toEqual([true, true, true]);
  });
});

/** Same resolution as `platformURISource` (`getUrlWithBase`) for a path that starts with `/`. */
const embedUrl = (activityId: string) => new URL(h5pEmbedPath(activityId), PLATFORM_URL);

describe('h5pEmbedPath', () => {
  it('is the embed page of the Exercices service', () => {
    expect(H5P_EMBED_PATH).toBe('/exercices/embed/');
    expect(h5pEmbedPath(ACTIVITY_ID)).toBe(`/exercices/embed/${ACTIVITY_ID}`);
  });

  it('no longer opens the former H5P page', () => {
    expect(h5pEmbedPath(ACTIVITY_ID)).not.toContain('/h5p/');
  });

  it('gives a platform URL without query nor fragment, to which the viewer adds the token', () => {
    const url = embedUrl(ACTIVITY_ID);
    expect(url.href).toBe(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`);
    // WebResourceViewer adds queryparam_token only when this origin is the platform URL
    expect(url.origin).toBe(PLATFORM_URL);
    expect(url.search).toBe('');
    expect(url.hash).toBe('');
  });

  it.each(INJECTED_ATTRIBUTE_VALUES)('keeps the injected value %j on the platform origin', value => {
    const url = embedUrl(value);
    expect(url.origin).toBe(PLATFORM_URL);
    expect(url.username).toBe('');
    expect(url.search).toBe('');
    expect(url.hash).toBe('');
  });

  it.each(INJECTED_ATTRIBUTE_VALUES.filter(value => value !== '.' && value !== '..'))(
    'keeps the injected value %j in a single segment of the embed path',
    value => {
      const { pathname } = embedUrl(value);
      expect(pathname.startsWith(H5P_EMBED_PATH)).toBe(true);
      expect(pathname.slice(H5P_EMBED_PATH.length)).not.toContain('/');
    },
  );

  it('leaves the embed page for dot segments, which isH5PActivityId rejects first', () => {
    expect(embedUrl('..').pathname).toBe('/exercices/');
    expect(isH5PActivityId('..')).toBe(false);
    expect(isH5PActivityId('.')).toBe(false);
  });
});

describe('isH5PPreviewFrameUrl', () => {
  it('accepts the embed page of the platform and the blank frame of the player', () => {
    expect(isH5PPreviewFrameUrl(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`, PLATFORM_URL)).toBe(true);
    expect(isH5PPreviewFrameUrl('about:blank', PLATFORM_URL)).toBe(true);
  });

  it('rejects the former H5P page', () => {
    expect(isH5PPreviewFrameUrl(`${PLATFORM_URL}/h5p/embed/${ACTIVITY_ID}`, PLATFORM_URL)).toBe(false);
  });

  it('rejects other pages of the platform', () => {
    expect(isH5PPreviewFrameUrl(`${PLATFORM_URL}/exercices/embedded/${ACTIVITY_ID}`, PLATFORM_URL)).toBe(false);
    expect(isH5PPreviewFrameUrl(`${PLATFORM_URL}/exercices/`, PLATFORM_URL)).toBe(false);
    expect(isH5PPreviewFrameUrl(`${PLATFORM_URL}/auth/login`, PLATFORM_URL)).toBe(false);
    expect(isH5PPreviewFrameUrl(PLATFORM_URL, PLATFORM_URL)).toBe(false);
  });

  it('rejects other origins, lookalikes included', () => {
    for (const url of [
      `https://evil.example/exercices/embed/${ACTIVITY_ID}`,
      `${PLATFORM_URL}.evil.example/exercices/embed/${ACTIVITY_ID}`,
      `https://ent.example.org@evil.example/exercices/embed/${ACTIVITY_ID}`,
      `http://ent.example.org/exercices/embed/${ACTIVITY_ID}`,
      `${PLATFORM_URL}:8443/exercices/embed/${ACTIVITY_ID}`,
      `/exercices/embed/${ACTIVITY_ID}`,
      'about:srcdoc',
      'data:text/html,<p>hello</p>',
    ]) {
      expect(isH5PPreviewFrameUrl(url, PLATFORM_URL)).toBe(false);
    }
  });

  it('accepts no platform page without a platform', () => {
    expect(isH5PPreviewFrameUrl(`/exercices/embed/${ACTIVITY_ID}`, '')).toBe(false);
    expect(isH5PPreviewFrameUrl(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`, '')).toBe(false);
    expect(isH5PPreviewFrameUrl('about:blank', '')).toBe(true);
  });
});
