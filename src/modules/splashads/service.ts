/**
 * API of the splashads: the page of the day, on the server given by the platform (`splashads`), not on the ENT.
 * No account signs the request: `deviceFetch` (headers of the device and language, as the WebView of the modal).
 */
import { deviceFetch } from '~/framework/util/transport';
import { abortWith } from '~/framework/util/transport/abort';

/** The page must answer quickly: it is shown in passing, after the login. */
const PAGE_TIMEOUT_MS = 2000;

export const splashadsService = {
  page: {
    /**
     * Whether the page exists (HTTP 200).
     * The request stops after 2 s, or when `signal` aborts (the session ended).
     * Throws if the request fails, stops, or gives a status out of 2xx (`HTTPError`).
     */
    exists: async (url: string, signal: AbortSignal) => {
      const controller = new AbortController();
      const stopListening = abortWith(signal, controller);
      const timeout = setTimeout(() => controller.abort(), PAGE_TIMEOUT_MS);
      try {
        const response = await deviceFetch(url, { signal: controller.signal });
        return response.status === 200;
      } finally {
        clearTimeout(timeout);
        stopListening();
      }
    },
  },
};
