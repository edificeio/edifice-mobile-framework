/**
 * @deprecated the splashads module moved to `~/modules/splashads`: use `useOpenTodaySplashads` (`~/modules/splashads/hooks`).
 * Kept for the legacy `user` module only.
 */
import type { AuthActiveAccount } from '~/modules/auth/model';
import { getTodaySplashadsUrl } from '~/modules/splashads/actions';

/** @deprecated use `useOpenTodaySplashads` (`~/modules/splashads/hooks`). */
export const showSplashadsOnUserScreen = (session: AuthActiveAccount) => getTodaySplashadsUrl(session.platform.name) !== undefined;
