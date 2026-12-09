import {
  H5P_ACTIVITY_ID_ATTRIBUTE,
  H5P_ACTIVITY_ID_PATTERN,
  H5P_BLOCK_SELECTOR,
  H5P_EMBED_PATH,
  H5P_SURFACES,
  h5pEmbedPath,
  isH5PActivityId,
  isH5PHost,
  isH5PSurface,
} from '~/framework/components/media/h5p-viewer/util';
import { withQueryParamToken } from '~/framework/components/pages/web-resource-viewer/util';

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

  it('can be injected as is in the style and the script of the rich text editor page', () => {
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

  it('gives the same answer on every call (no global flag)', () => {
    expect(H5P_ACTIVITY_ID_PATTERN.flags).toBe('i');
    expect([1, 2, 3].map(() => H5P_ACTIVITY_ID_PATTERN.test(ACTIVITY_ID))).toEqual([true, true, true]);
  });
});

/** Same resolution as `platformURISource` (`getUrlWithBase`) for a path that starts with `/`. */
const embedUrl = (activityId: string, surface?: H5PSurfaceArg, host?: Parameters<typeof h5pEmbedPath>[2]) =>
  new URL(h5pEmbedPath(activityId, surface, host), PLATFORM_URL);

type H5PSurfaceArg = Parameters<typeof h5pEmbedPath>[1];

/** Surfaces a forged navigation param can hold: none of them may reach the query of the embed page. */
const FORGED_SURFACES: unknown[] = [
  '',
  'Communities',
  'COMMUNITIES',
  ' communities',
  'communities ',
  'communities&queryparam_token=stolen',
  'communities#fragment',
  'communities/../wiki',
  'blog',
  'hasOwnProperty',
  '__proto__',
  'constructor',
  ['communities'],
  { toString: () => 'communities' },
  42,
  null,
];

describe('h5pEmbedPath', () => {
  it('is the embed page of the Exercices service', () => {
    expect(H5P_EMBED_PATH).toBe('/exercices/embed/');
    expect(h5pEmbedPath(ACTIVITY_ID)).toBe(`/exercices/embed/${ACTIVITY_ID}`);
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

describe('isH5PSurface', () => {
  it('lists the surfaces of a wiki, as HOST_SURFACES.wiki of the Exercices service', () => {
    expect(H5P_SURFACES).toEqual(['wiki', 'communities']);
  });

  it.each(['wiki', 'communities'])('accepts %j', surface => {
    expect(isH5PSurface(surface)).toBe(true);
  });

  it('rejects no surface', () => {
    expect(isH5PSurface(undefined)).toBe(false);
  });

  it.each(FORGED_SURFACES)('rejects the forged value %j', value => {
    expect(isH5PSurface(value)).toBe(false);
  });
});

describe('h5pEmbedPath with a surface', () => {
  it('adds the surface of a community course in the query', () => {
    expect(h5pEmbedPath(ACTIVITY_ID, 'communities')).toBe(`/exercices/embed/${ACTIVITY_ID}?surface=communities`);
    expect(h5pEmbedPath(ACTIVITY_ID, 'wiki')).toBe(`/exercices/embed/${ACTIVITY_ID}?surface=wiki`);
  });

  it('adds nothing without a surface, so the service takes the one of the host', () => {
    expect(h5pEmbedPath(ACTIVITY_ID)).toBe(`/exercices/embed/${ACTIVITY_ID}`);
    expect(h5pEmbedPath(ACTIVITY_ID, undefined)).toBe(`/exercices/embed/${ACTIVITY_ID}`);
  });

  it.each(FORGED_SURFACES)('drops the forged surface %j', value => {
    const url = embedUrl(ACTIVITY_ID, value as H5PSurfaceArg);
    expect(url.href).toBe(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`);
  });

  it('gives a platform URL whose only query value is the surface', () => {
    const url = embedUrl(ACTIVITY_ID, 'communities');
    expect(url.origin).toBe(PLATFORM_URL);
    expect(url.pathname).toBe(`/exercices/embed/${ACTIVITY_ID}`);
    expect([...url.searchParams.entries()]).toEqual([['surface', 'communities']]);
    expect(url.hash).toBe('');
  });

  it.each(INJECTED_ATTRIBUTE_VALUES)('keeps the injected id %j out of the query', value => {
    const url = embedUrl(value, 'communities');
    expect(url.origin).toBe(PLATFORM_URL);
    expect([...url.searchParams.entries()]).toEqual([['surface', 'communities']]);
    expect(url.hash).toBe('');
  });

  it('keeps the surface next to the token the viewer adds, which the embed page drops when it redirects', () => {
    const uri = withQueryParamToken(embedUrl(ACTIVITY_ID, 'communities').href, PLATFORM_URL, 'token-value');
    const url = new URL(uri);
    expect(url.pathname).toBe(`/exercices/embed/${ACTIVITY_ID}`);
    expect(url.searchParams.get('surface')).toBe('communities');
    expect(url.searchParams.get('queryparam_token')).toBe('token-value');
  });
});

const WIKI_ID = '3f1c7c2a-0d4e-4c3b-9a43-111111111111';
const WIKI_HOST = { application: 'wiki', resourceId: WIKI_ID };

type H5PHostArg = Parameters<typeof h5pEmbedPath>[2];

/** Hosts a forged navigation param can hold: none of them may reach the query of the embed page. */
const FORGED_HOSTS: unknown[] = [
  null,
  undefined,
  42,
  `wiki:${WIKI_ID}`,
  ['wiki', WIKI_ID],
  {},
  { application: 'wiki' },
  { resourceId: WIKI_ID },
  { application: 'Wiki', resourceId: WIKI_ID },
  { application: '1wiki', resourceId: WIKI_ID },
  { application: 'wi:ki', resourceId: WIKI_ID },
  { application: 'wiki&queryparam_token=stolen', resourceId: WIKI_ID },
  { application: 'a'.repeat(33), resourceId: WIKI_ID },
  { application: '', resourceId: WIKI_ID },
  { application: 'wiki', resourceId: '' },
  { application: 'wiki', resourceId: `-${WIKI_ID}` },
  { application: 'wiki', resourceId: `${WIKI_ID}&queryparam_token=stolen` },
  { application: 'wiki', resourceId: `${WIKI_ID}#fragment` },
  { application: 'wiki', resourceId: `${WIKI_ID}/../x` },
  { application: 'wiki', resourceId: `${WIKI_ID} ` },
  { application: 'wiki', resourceId: `${WIKI_ID}\n` },
  { application: 'wiki', resourceId: `${WIKI_ID}%26x=1` },
  { application: 'wiki', resourceId: 'a'.repeat(65) },
  { application: 'wiki', resourceId: 42 },
  { application: { toString: () => 'wiki' }, resourceId: WIKI_ID },
];

describe('isH5PHost', () => {
  it.each([
    WIKI_HOST,
    { application: 'wiki', resourceId: 'abc' },
    { application: 'my-app2', resourceId: 'A1_b.c:d-e' },
    { application: 'a'.repeat(32), resourceId: 'a'.repeat(64) },
  ])('accepts %j, as parseHostRef of the Exercices REST client', host => {
    expect(isH5PHost(host)).toBe(true);
  });

  it.each(FORGED_HOSTS)('rejects the forged value %j', value => {
    expect(isH5PHost(value)).toBe(false);
  });
});

describe('h5pEmbedPath with a host', () => {
  it('adds the wiki being read in the query', () => {
    expect(h5pEmbedPath(ACTIVITY_ID, undefined, WIKI_HOST)).toBe(`/exercices/embed/${ACTIVITY_ID}?host=wiki:${WIKI_ID}`);
  });

  it('adds the surface then the host', () => {
    expect(h5pEmbedPath(ACTIVITY_ID, 'communities', WIKI_HOST)).toBe(
      `/exercices/embed/${ACTIVITY_ID}?surface=communities&host=wiki:${WIKI_ID}`,
    );
  });

  it('adds nothing without a host, as before', () => {
    expect(h5pEmbedPath(ACTIVITY_ID, undefined, undefined)).toBe(`/exercices/embed/${ACTIVITY_ID}`);
    expect(h5pEmbedPath(ACTIVITY_ID, 'wiki')).toBe(`/exercices/embed/${ACTIVITY_ID}?surface=wiki`);
  });

  it.each(FORGED_HOSTS)('drops the forged host %j', value => {
    expect(embedUrl(ACTIVITY_ID, undefined, value as H5PHostArg).href).toBe(`${PLATFORM_URL}/exercices/embed/${ACTIVITY_ID}`);
    const url = embedUrl(ACTIVITY_ID, 'communities', value as H5PHostArg);
    expect([...url.searchParams.entries()]).toEqual([['surface', 'communities']]);
  });

  it('gives a platform URL whose only query values are the surface and the host', () => {
    const url = embedUrl(ACTIVITY_ID, 'communities', WIKI_HOST);
    expect(url.origin).toBe(PLATFORM_URL);
    expect(url.pathname).toBe(`/exercices/embed/${ACTIVITY_ID}`);
    expect([...url.searchParams.entries()]).toEqual([
      ['surface', 'communities'],
      ['host', `wiki:${WIKI_ID}`],
    ]);
    expect(url.hash).toBe('');
  });

  it('keeps the host next to the token the viewer adds, which the embed page drops when it redirects', () => {
    const uri = withQueryParamToken(embedUrl(ACTIVITY_ID, undefined, WIKI_HOST).href, PLATFORM_URL, 'token-value');
    const url = new URL(uri);
    expect(url.pathname).toBe(`/exercices/embed/${ACTIVITY_ID}`);
    expect(url.searchParams.get('host')).toBe(`wiki:${WIKI_ID}`);
    expect(url.searchParams.get('queryparam_token')).toBe('token-value');
  });
});
