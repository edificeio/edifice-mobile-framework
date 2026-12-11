import { Trackers } from '~/framework/util/tracker';
import { getCallsAtLogin } from '~/modules/auth/calls-at-login';
import type { SessionLifecycle } from '~/modules/auth/lifecycle';
import { accountIsLoggable, type AuthActiveAccount, type AuthSavedLoggedInAccount } from '~/modules/auth/model';
import { useAccountsStore } from '~/modules/auth/store/accounts';

/**
 * Gives `startSession`: sets up everything that depends on the session. Not a flow of its own: it ends `setActiveAccount`.
 * Called AFTER the session is committed to the store.
 * `tornDownId` is the account that was just torn down (it was the previous session), so not again.
 */
export const createStartSession = (lifecycle: SessionLifecycle) => {
  /** The accounts other than the one of the session, that may have left something: the ones that still can sign a request. */
  const accountsToTearDown = (sessionId: string, exceptId?: string) =>
    Object.values(useAccountsStore.getState().accounts).filter(
      (account): account is AuthSavedLoggedInAccount =>
        account.user.id !== sessionId && account.user.id !== exceptId && accountIsLoggable(account),
    );

  return async (session: AuthActiveAccount, tornDownId?: string) => {
    // ToDo(auth-migration): the telemetry of the session (user, profile, project) is written here, like elsewhere in the app. It
    // could rather be plugged in by the session hooks of a module (`sessionSetup` / `sessionEffect`), whose cleanup would also
    // forget the user when the session ends (nothing does it today). Postponed, see `later.md` of `/migrate-module`
    // ("Télémétrie par le cycle de session").
    Trackers.setUserId(session.user.id);
    Trackers.setCustomDimension(1, 'Profile', session.user.type.toString());
    Trackers.setCustomDimension(3, 'Project', new URL(session.platform.url).hostname);

    // Tell the modules (`sessionEffect`)
    lifecycle.start(session);
    // @todo remove this in favor of lifecycle.start (usage with sessionEffect)
    // @deprecated `callAtLogin`, for the code that is not a module (not ordered, not awaited, failures only logged)
    for (const callback of getCallsAtLogin()) {
      Promise.resolve()
        .then(callback)
        .catch(e => console.warn('[Auth] callAtLogin failed:', e));
    }
    // The other accounts that may have left something are torn down (a teardown that failed or never ran, because the app was killed,
    // is replayed here)
    for (const account of accountsToTearDown(session.user.id, tornDownId)) lifecycle.runSessionTeardowns(account);
  };
};

export type StartSession = ReturnType<typeof createStartSession>;
