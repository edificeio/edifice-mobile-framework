/**
 * Types of the splashads: what is kept of the page of the day, per platform.
 */

/**
 * The last check of the splashads on a platform. The page is not stored: it is computed again (`getCurrentSplashadsUrl`).
 * - `date`: the start of the local day of the check, as an ISO instant with milliseconds (`2026-12-04T23:00:00.000Z` for the 5th
 *   in Paris). This format is stored: it must not change.
 * - `available`: whether the page was found (then shown), or not. Absent from the entries written before 2026-12 (`{ date, url }`):
 *   they were only written when the page was shown, so they read as `true` (`isAvailableToday`), without migration.
 */
export type SplashadsEntry = { date: string; available?: boolean };

/** The splashads shown, by name of platform. */
export type SplashadsData = Record<string, SplashadsEntry>;
