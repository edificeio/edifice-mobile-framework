/**
 * API of the splashads: the page of the day, on the server given by the platform (`splashads`), not on the ENT.
 * No account signs the request: `deviceFetch` (headers of the device and language, as the WebView of the modal).
 */
import { deviceFetch } from '~/framework/util/transport';
import { abortWith } from '~/framework/util/transport/abort';
import { HTTPError } from '~/framework/util/transport/error';

/** The page must answer quickly: it is shown in passing, after the login. */
const PAGE_TIMEOUT_MS = 2000;

/** 4xx statuses that ask to try again later (timeout, too early, too many requests): they don't mean there is no page. */
const RETRY_LATER_STATUSES: ReadonlySet<number> = new Set([408, 425, 429]);

/** Whether an error means that the page doesn't exist: a 4xx, unless it asks to try again later. */
const isMissingPage = (error: unknown) =>
  error instanceof HTTPError && error.status >= 400 && error.status < 500 && !RETRY_LATER_STATUSES.has(error.status);

export const splashadsService = {
  page: {
    /**
     * Whether the page exists (HTTP 200): `false` for another 2xx or a 4xx (no page), except the 4xx that ask to try again later
     * (408, 425, 429).
     * The request stops after 2 s, or when `signal` aborts (the session ended).
     * Throws if the request fails, stops, or gives another status (5xx, 408, 425, 429: `HTTPError`): the page may exist.
     */
    exists: async (url: string, signal: AbortSignal) => {
      const controller = new AbortController();
      const stopListening = abortWith(signal, controller);
      const timeout = setTimeout(() => controller.abort(), PAGE_TIMEOUT_MS);
      try {
        const response = await deviceFetch(url, { signal: controller.signal });
        return response.status === 200;
      } catch (error) {
        if (isMissingPage(error)) return false;
        throw error;
      } finally {
        clearTimeout(timeout);
        stopListening();
      }
    },
  },
};
