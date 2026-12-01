/**
 * Activity block of a rich content, as written by the `h5p` node of the web editor:
 * `<div data-type="h5p" data-activity-id="…">`, which holds a fallback link to the embed page.
 * The rich text viewer injects these values in its page, so the page and the app read blocks the same way.
 */
export const H5P_BLOCK_SELECTOR = 'div[data-type="h5p"][data-activity-id]';
export const H5P_ACTIVITY_ID_ATTRIBUTE = 'data-activity-id';

/** Activity ids are UUIDs, so that they cannot be guessed. No other value is read from the page HTML. */
export const H5P_ACTIVITY_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isH5PActivityId = (value: unknown): value is string =>
  typeof value === 'string' && H5P_ACTIVITY_ID_PATTERN.test(value);

/** Standalone page of an activity on the platform. */
export const H5P_EMBED_PATH = '/h5p/embed/';

export const h5pEmbedPath = (activityId: string) => `${H5P_EMBED_PATH}${encodeURIComponent(activityId)}`;

/** Frames of an H5P preview: the embed page of the platform, then the about:blank frame where H5P plays the activity. */
export const isH5PPreviewFrameUrl = (url: string, platformUrl: string) =>
  url === 'about:blank' || (!!platformUrl && url.startsWith(`${platformUrl}${H5P_EMBED_PATH}`));
