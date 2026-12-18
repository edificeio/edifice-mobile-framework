/**
 * The three things that modules attach to the life of a session: `sessionSetup` (before the session), `sessionEffect` (and the
 * cleanup it gives back, at the end of the session) and `sessionTeardown`. See `app/module-toolkit/types.ts` for what a module can do with
 * them.
 *
 * Only that is here: calling the modules, with their `signal`, isolating their failures. What else comes with the start or the end of
 * a session (canceling the requests, emptying the stores, deciding whose account is torn down...) belongs to the flows, see
 * `flows/end-session.ts` and `flows/start-session.ts`.
 * The flows call it (see `createAuthFlows`), with the modules given by the `AuthSessionProvider`.
 */

import { isModuleAvailableForUser } from '~/app/module-toolkit/rights';
import type { ModuleWithSessionLifecycle, ModuleWithTab, SessionNavigation } from '~/app/module-toolkit/types';
import type { AuthActiveAccount, AuthSavedLoggedInAccount } from '~/modules/auth/model';
import { SessionSetupError } from '~/modules/auth/model/error';

/**
 * Runs a method without waiting for it: its failure, thrown or rejected, is logged (unless its `signal` aborted: a canceled request
 * fails on purpose). The method is called at once, before the first `await`.
 * @returns a promise of what it gives back, `undefined` if it failed.
 */
const runLifecycleMethod = async <Result>(
  label: string,
  signal: AbortSignal,
  hook: () => Result | Promise<Result>,
): Promise<Result | undefined> => {
  try {
    return await hook();
  } catch (e) {
    if (!signal.aborted) console.warn(`[Auth] ${label} failed:`, e);
    return undefined;
  }
};

/**
 * Calls the cleanup that `sessionEffect` gave back, if any, when the session ends (`signal`): at once if it already ended (the
 * cleanup was given by a promise). A cleanup that throws is only logged.
 */
const cleanupOnSessionEnd = (label: string, signal: AbortSignal, cleanup: unknown) => {
  if (typeof cleanup !== 'function') return;
  const runCleanup = () => {
    try {
      cleanup();
    } catch (e) {
      console.warn(`[Auth] ${label} cleanup failed:`, e);
    }
  };
  if (signal.aborted) runCleanup();
  else signal.addEventListener('abort', runCleanup, { once: true });
};

const abortSession = (controller: AbortController) => {
  try {
    controller.abort();
  } catch (e) {
    // A listener of the signal must not prevent the session from ending
    console.warn('[Auth] A session abort listener failed:', e);
  }
};

/**
 * Gives the function that runs the `sessionSetup` of the given modules, together, before the session is created. Nothing is written here: it gives the
 * `onSuccess` functions to call afterwards (see `runSetupOnSuccess`). All or nothing: if one setup fails, the others are canceled
 * (`signal`) and no `onSuccess` is given. There is no delay of its own: the requests are limited by the timeout of every network call.
 * @throws a `SessionSetupError`
 */
const createSessionSetupRunner = (modules: readonly ModuleWithSessionLifecycle[]) => async (session: AuthActiveAccount) => {
  const setups = modules.filter(({ sessionSetup }) => sessionSetup);
  if (setups.length === 0) return [];
  const controller = new AbortController();
  try {
    const results = await Promise.all(
      setups.map(async ({ name, sessionSetup }) => {
        try {
          return await sessionSetup!(session, { signal: controller.signal });
        } catch (e) {
          throw new SessionSetupError(name, e);
        }
      }),
    );
    return results.flatMap(result => (result && typeof result.onSuccess === 'function' ? [result.onSuccess] : []));
  } catch (e) {
    controller.abort();
    throw e;
  }
};

/**
 * Calls the `onSuccess` functions of the setups in order. One that throws does not stop the sign-in nor the next ones: it is a
 * programming error, not an operational case (the network part is over). In debug it shows in the LogBox, else it is only logged.
 */
export const runSetupOnSuccess = (onSuccessCallbacks: (() => void)[]) => {
  for (const onSuccess of onSuccessCallbacks) {
    try {
      const result: unknown = onSuccess();
      if (result instanceof Promise)
        console.warn('[Auth] `onSuccess` of a session setup must be synchronous: its promise is ignored.');
    } catch (e) {
      (__DEV__ ? console.error : console.warn)('[Auth] `onSuccess` of a session setup failed:', e);
    }
  }
};

/**
 * Calls what the modules attach to the life of a session, for the flows that start and end it (see `createAuthFlows`).
 * Without waiting for them, their failure is only logged.
 * `sessionEffect` is given the navigation of the app: it is only called once the navigation shows the session (`attachNavigation`).
 */
export const createSessionLifecycle = (modules: readonly ModuleWithSessionLifecycle[], tabModules: readonly ModuleWithTab[]) => {
  /** The session running. `pending`: the `sessionEffect` of the modules wait for the navigation to show it (`attachNavigation`). */
  let current: { controller: AbortController; pending: boolean; session: AuthActiveAccount; sessionId: string } | undefined;
  /**
   * The navigation that shows the session, given by `attachNavigation`. An object of its own for each time it is given: it is only
   * taken back by the one who gave it (the same container is given again for each session). Forgotten when a session ends.
   */
  let attached: { navigation: SessionNavigation } | undefined;

  /**
   * Calls `sessionEffect` of every module, with the `signal` of the session and the modules available for its user. The cleanup that
   * each one gives back is called when the session ends.
   */
  const runSessionEffects = (session: AuthActiveAccount, signal: AbortSignal, nav: SessionNavigation) => {
    const available = modules.filter(module => isModuleAvailableForUser(module, session));
    for (const { name, sessionEffect } of modules) {
      if (!sessionEffect) continue;
      const label = `${name}.sessionEffect`;
      runLifecycleMethod(label, signal, () =>
        sessionEffect(session, { modules: available, navigation: nav, signal, tabModules }),
      ).then(cleanup => cleanupOnSessionEnd(label, signal, cleanup));
    }
  };

  /**
   * Calls `sessionTeardown` of every module for the account: they undo what the sessions of the account left, durably.
   * No `signal` of its own: each request is already limited in time, and nothing cancels the teardown of an account.
   */
  const runSessionTeardowns = (account: AuthActiveAccount | AuthSavedLoggedInAccount) => {
    const signal = new AbortController().signal;
    for (const { name, sessionTeardown } of modules) {
      if (sessionTeardown) runLifecycleMethod(`${name}.sessionTeardown`, signal, () => sessionTeardown(account));
    }
  };

  return {
    /**
     * Gives the navigation once it shows the session: the app calls it each time the screens of a user are ready (the tabs,
     * `onUserScreensReady` of `AppNavigation`), so once per session. The session running, if it waits for it, gets its
     * `sessionEffect` now; a session that starts while it is attached, at once (the screens were ready first).
     * @returns what takes it back (when these screens are unmounted). Without effect once another one was given, or a session ended.
     */
    attachNavigation(navigation: SessionNavigation) {
      const own = { navigation };
      attached = own;
      if (current?.pending) {
        current.pending = false;
        runSessionEffects(current.session, current.controller.signal, navigation);
      }
      return () => {
        if (attached === own) attached = undefined;
      };
    },

    /**
     * The session of the account ends, if it is the one running (otherwise nothing started, nothing to end): what the modules do
     * locally stops (`signal`, and the cleanups given back by `sessionEffect`), then they tear down what the session set up
     * (`sessionTeardown`).
     * To call BEFORE the accounts store changes: the account still has its tokens.
     */
    end(account: AuthActiveAccount | AuthSavedLoggedInAccount) {
      if (!current || current.sessionId !== account.user.id) return;
      const { controller } = current;
      current = undefined;
      // The navigation showed this session: the next one waits until the navigation shows it (the tabs are mounted again)
      attached = undefined;
      abortSession(controller);
      runSessionTeardowns(account);
    },

    runSessionTeardowns,

    /**
     * Runs the `sessionSetup` of the modules before the session is created, see below.
     * @throws a `SessionSetupError`
     */
    runSetups: createSessionSetupRunner(modules),

    /**
     * The session of the account starts: modules are told (`sessionEffect`, with a `signal` that aborts when it ends), as soon as the
     * navigation shows it (`attachNavigation`), at once if it already does. A session that ends before is never told.
     */
    start(session: AuthActiveAccount) {
      // Defensive: a session is always ended before the next one starts
      if (current) abortSession(current.controller);
      const controller = new AbortController();
      current = { controller, pending: attached === undefined, session, sessionId: session.user.id };
      if (attached) runSessionEffects(session, controller.signal, attached.navigation);
    },
  };
};

export type SessionLifecycle = ReturnType<typeof createSessionLifecycle>;
