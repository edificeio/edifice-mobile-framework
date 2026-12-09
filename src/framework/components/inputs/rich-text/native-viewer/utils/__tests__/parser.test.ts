import { encode } from 'html-entities';

import { RichContentSegment, RichContentSegmentType } from '~/framework/components/inputs/rich-text/native-viewer/types';
import { hasNonTextContent, splitRichContent } from '~/framework/components/inputs/rich-text/native-viewer/utils/parser';

jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));
jest.mock('~/framework/modules/workspace/service', () => ({ computeVideoThumbnail: jest.fn() }));
jest.mock('~/framework/util/htmlParser/content', () => ({ extractVideoResolution: jest.fn() }));

const ACTIVITY_ID = '3f2b8c1e-9a4d-4e7b-8c2f-1a2b3c4d5e6f';
const PLATFORM_URL = 'https://ent.example.org';
const FALLBACK_LINK = `<a href="/exercices/embed/${ACTIVITY_ID}">Activité interactive</a>`;

const block = (attributes: string, content = FALLBACK_LINK) => `<div ${attributes}>${content}</div>`;
const activityBlock = (activityId: string) => block(`data-type="h5p" data-activity-id="${encode(activityId)}"`);
const split = (html: string) => splitRichContent(html, PLATFORM_URL);
const activities = (segments: RichContentSegment[]) => segments.filter(segment => segment.type === RichContentSegmentType.H5P);
const htmlOf = (segments: RichContentSegment[]) =>
  segments.map(segment => (segment.type === RichContentSegmentType.HTML ? segment.html : '')).join('');

/** Values an attacker can write in `data-activity-id`: none of them is an activity id. */
const TRAPPED_IDS = [
  `${ACTIVITY_ID}" onload="alert(1)`,
  `" onload="alert(1)`,
  `${ACTIVITY_ID}'><script>alert(1)</script>`,
  // eslint-disable-next-line no-script-url -- test data, never run
  'javascript:alert(1)',
  `//evil.example/${ACTIVITY_ID}`,
  `https://evil.example/exercices/embed/${ACTIVITY_ID}`,
  '../../auth/logout',
  `${ACTIVITY_ID}/../../auth/logout`,
  `${ACTIVITY_ID}?queryparam_token=stolen`,
  `${ACTIVITY_ID}#fragment`,
  ` ${ACTIVITY_ID}`,
  `${ACTIVITY_ID}\n`,
  '３f2b8c1e-9a4d-4e7b-8c2f-1a2b3c4d5e6f',
  '..',
  '',
];

describe('splitRichContent, activity blocks', () => {
  it('gives an activity segment in place of the block and its fallback link', () => {
    const segments = split(`<p>Before</p>${activityBlock(ACTIVITY_ID)}<p>After</p>`);
    expect(segments).toEqual([
      { html: '<p>Before</p>', type: RichContentSegmentType.HTML },
      { activityId: ACTIVITY_ID, type: RichContentSegmentType.H5P },
      { html: '<p>After</p>', type: RichContentSegmentType.HTML },
    ]);
  });

  it('accepts an id written in upper case or with entities, as a browser reads it', () => {
    expect(activities(split(activityBlock(ACTIVITY_ID.toUpperCase())))).toEqual([
      { activityId: ACTIVITY_ID.toUpperCase(), type: RichContentSegmentType.H5P },
    ]);
    const encodedId = `&#x33;${ACTIVITY_ID.slice(1)}`;
    expect(activities(split(block(`data-type="h5p" data-activity-id="${encodedId}"`)))).toEqual([
      { activityId: ACTIVITY_ID, type: RichContentSegmentType.H5P },
    ]);
  });

  it('skips the whole content of the block, nested blocks included', () => {
    const content = `<div><p>${FALLBACK_LINK}</p><div>more</div></div>`;
    const segments = split(`${block(`data-type="h5p" data-activity-id="${ACTIVITY_ID}"`, content)}<p>After</p>`);
    expect(segments).toEqual([
      { activityId: ACTIVITY_ID, type: RichContentSegmentType.H5P },
      { html: '<p>After</p>', type: RichContentSegmentType.HTML },
    ]);
  });

  it('reads a self-closing block', () => {
    expect(split(`<div data-type="h5p" data-activity-id="${ACTIVITY_ID}" />`)).toEqual([
      { activityId: ACTIVITY_ID, type: RichContentSegmentType.H5P },
    ]);
  });

  it('reads blocks inside a pane', () => {
    const [pane] = split(`<div data-information-pane data-type="info">${activityBlock(ACTIVITY_ID)}</div>`);
    expect(pane).toEqual({
      paneType: 'info',
      segments: [{ activityId: ACTIVITY_ID, type: RichContentSegmentType.H5P }],
      type: RichContentSegmentType.PANE,
    });
  });

  it('keeps only the id when the attribute is broken out of', () => {
    const html = block(`data-type="h5p" data-activity-id="${ACTIVITY_ID}" onclick="alert(1)" data-src="https://evil.example"`);
    expect(split(html)).toEqual([{ activityId: ACTIVITY_ID, type: RichContentSegmentType.H5P }]);
  });

  it.each(TRAPPED_IDS)('shows the fallback link as text when the id is %j', trappedId => {
    const segments = split(activityBlock(trappedId));
    expect(activities(segments)).toEqual([]);
    expect(htmlOf(segments)).toContain(FALLBACK_LINK);
  });

  it('ignores blocks that are not activity blocks', () => {
    for (const html of [
      block(`class="h5p-activity" data-h5p-id="${ACTIVITY_ID}"`),
      block(`data-type="H5P" data-activity-id="${ACTIVITY_ID}"`),
      block(`data-type="h5p"`),
      block(`data-activity-id="${ACTIVITY_ID}"`),
      `<span data-type="h5p" data-activity-id="${ACTIVITY_ID}">${FALLBACK_LINK}</span>`,
    ]) {
      const segments = split(html);
      expect(activities(segments)).toEqual([]);
      expect(htmlOf(segments)).toContain(FALLBACK_LINK);
    }
  });

  it('shows an unclosed block as text', () => {
    const segments = split(`<div data-type="h5p" data-activity-id="${ACTIVITY_ID}">${FALLBACK_LINK}`);
    expect(activities(segments)).toEqual([]);
    expect(htmlOf(segments)).toContain(FALLBACK_LINK);
  });
});

describe('hasNonTextContent', () => {
  it('tells contents with an activity from plain text', () => {
    expect(hasNonTextContent(`<p>Hello</p>${activityBlock(ACTIVITY_ID)}`)).toBe(true);
    expect(hasNonTextContent('<p>Hello</p>')).toBe(false);
  });
});
