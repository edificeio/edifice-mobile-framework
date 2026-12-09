/**
 * Activity block of a rich content, as written by the `h5p` node of the web editor:
 * `<div data-type="h5p" data-activity-id="…">`, which holds a fallback link to the embed page.
 * The native viewer and the page of the rich text editor read blocks with these values.
 * Neither shows a preview of the activity: its card opens the player.
 */
export const H5P_BLOCK_SELECTOR = 'div[data-type="h5p"][data-activity-id]';
export const H5P_ACTIVITY_ID_ATTRIBUTE = 'data-activity-id';

/** Activity ids are UUIDs, so that they cannot be guessed. No other value is read from the page HTML. */
export const H5P_ACTIVITY_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isH5PActivityId = (value: unknown): value is string =>
  typeof value === 'string' && H5P_ACTIVITY_ID_PATTERN.test(value);

/**
 * Standalone page of an activity on the platform, served by the Exercices service.
 * The app opens it with the queryparam_token of the session, that the server swaps for the session cookies
 * before redirecting to the same URL without it.
 */
export const H5P_EMBED_PATH = '/exercices/embed/';

/**
 * Applications that show the activities of a wiki, as the Exercices service lists them (`HOST_SURFACES.wiki`).
 * The surface sorts the results of an activity by the application where it was played. The app is not a surface:
 * it gives the one of the module that opens the activity, or none, and the service then takes the host's own.
 */
export const H5P_SURFACES = ['wiki', 'communities'] as const;
export type H5PSurface = (typeof H5P_SURFACES)[number];

export const isH5PSurface = (value: unknown): value is H5PSurface =>
  typeof value === 'string' && (H5P_SURFACES as readonly string[]).includes(value);

/**
 * The id is encoded, so the URL stays on the platform whatever the value: it can name neither another host,
 * nor a query, nor a fragment. Check the id with `isH5PActivityId` first, so that it also stays on the embed page.
 * The surface is added only when it is a known one, so the query holds no other value; the embed page keeps it
 * when it redirects to drop the queryparam_token.
 */
export const h5pEmbedPath = (activityId: string, surface?: H5PSurface) => {
  const path = `${H5P_EMBED_PATH}${encodeURIComponent(activityId)}`;
  return isH5PSurface(surface) ? `${path}?surface=${surface}` : path;
};
