/**
 * Types of the splashads: what is kept of the page of the day, per platform.
 */

/**
 * The splashads shown on a platform.
 * - `date`: the start of the local day they were shown, as an ISO instant with milliseconds (`2026-12-04T23:00:00.000Z` for the 5th
 *   in Paris). This format is stored: it must not change.
 * - `url`: the page shown.
 */
export type SplashadsEntry = { date: string; url: string };

/** The splashads shown, by name of platform. */
export type SplashadsData = Record<string, SplashadsEntry>;
