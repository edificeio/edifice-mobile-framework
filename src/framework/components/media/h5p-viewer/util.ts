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
 * Resource that shows the activity (the wiki being read), from which the Exercices service takes the rights and
 * the version to play: an activity linked from another resource plays the version pinned by this one.
 * Same format as `parseHostRef` of the Exercices REST client: `<application>:<resourceId>`.
 */
export interface H5PHost {
  application: string;
  resourceId: string;
}

export const H5P_HOST_APPLICATION_PATTERN = /^[a-z][a-z0-9-]{0,31}$/;
export const H5P_HOST_RESOURCE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/;

/** True for a host whose two parts are well formed: neither can end the value of the query nor add another one. */
export const isH5PHost = (value: unknown): value is H5PHost => {
  if (typeof value !== 'object' || value === null) return false;
  const { application, resourceId } = value as Partial<Record<keyof H5PHost, unknown>>;
  return (
    typeof application === 'string' &&
    typeof resourceId === 'string' &&
    H5P_HOST_APPLICATION_PATTERN.test(application) &&
    H5P_HOST_RESOURCE_ID_PATTERN.test(resourceId)
  );
};

/**
 * The id is encoded, so the URL stays on the platform whatever the value: it can name neither another host,
 * nor a query, nor a fragment. Check the id with `isH5PActivityId` first, so that it also stays on the embed page.
 * The surface is added only when it is a known one, and the host (`host=wiki:<id>`) only when it is well formed
 * (`isH5PHost`), so the query holds no other value; the embed page keeps them when it redirects to drop the
 * queryparam_token.
 */
export const h5pEmbedPath = (activityId: string, surface?: H5PSurface, host?: H5PHost) => {
  const path = `${H5P_EMBED_PATH}${encodeURIComponent(activityId)}`;
  const query = [
    ...(isH5PSurface(surface) ? [`surface=${surface}`] : []),
    ...(isH5PHost(host) ? [`host=${host.application}:${host.resourceId}`] : []),
  ];
  return query.length ? `${path}?${query.join('&')}` : path;
};
