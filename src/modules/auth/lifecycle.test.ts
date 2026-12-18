import type { ModuleWithSessionLifecycle, SessionNavigation } from '~/app/module-toolkit/types';
import type { AuthSavedLoggedInAccount } from '~/modules/auth/model';
import { SessionSetupError } from '~/modules/auth/model/error';
import { createActiveAccount, createSavedAccount } from '~/test-utils/auth-accounts';

import { createSessionLifecycle, runSetupOnSuccess, type SessionLifecycle } from './lifecycle';

const loaded: ModuleWithSessionLifecycle[] = [];
/** A module that is loaded, with these session callbacks. */
const registerModule = (name: string, callbacks: Omit<ModuleWithSessionLifecycle, 'name'>) => {
  loaded.push({ name, ...callbacks });
};
/** A navigation of the app, as given by the navigation container once ready. */
const fakeNavigation = (): SessionNavigation => ({}) as SessionNavigation;
/** The lifecycle of the modules registered until now, with the navigation of the app already ready (unless `withoutNavigation`). */
const sessionLifecycle = ({ withoutNavigation = false } = {}): SessionLifecycle => {
  const lifecycle = createSessionLifecycle(loaded, []);
  if (!withoutNavigation) lifecycle.attachNavigation(fakeNavigation());
  return lifecycle;
};

const flush = () => new Promise(resolve => setImmediate(resolve));

beforeEach(() => {
  loaded.length = 0;
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('session lifecycle', () => {
  const session = (id = 'x') => createActiveAccount({ id });

  describe('sessionEffect', () => {
    it('is called with the session and a signal, in the order of registration', () => {
      const calls: string[] = [];
      registerModule('a', {
        sessionEffect: () => {
          calls.push('a');
        },
      });
      registerModule('b', {
        sessionEffect: (_s, { signal }) => {
          calls.push(`b:${signal.aborted}`);
        },
      });
      sessionLifecycle().start(session());
      expect(calls).toEqual(['a', 'b:false']);
    });

    it('logs a failure (sync or not) without breaking the others or the session', async () => {
      const ok = jest.fn();
      registerModule('sync', {
        sessionEffect: () => {
          throw new Error('sync');
        },
      });
      registerModule('async', { sessionEffect: async () => Promise.reject(new Error('async')) });
      registerModule('ok', { sessionEffect: ok });
      sessionLifecycle().start(session());
      await flush();
      expect(ok).toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledTimes(2);
    });

    it('does not log the failure of a canceled request', async () => {
      registerModule('req', {
        sessionEffect: async (_s, { signal }) => {
          await flush();
          expect(signal.aborted).toBe(true);
          throw new Error('aborted request');
        },
      });
      const lifecycle = sessionLifecycle();
      const x = session();
      lifecycle.start(x);
      lifecycle.end(x);
      await flush();
      await flush();
      expect(console.warn).not.toHaveBeenCalled();
    });
  });

  describe('cleanup of sessionEffect', () => {
    it('is called when the session ends, not before', async () => {
      const cleanup = jest.fn();
      registerModule('m', { sessionEffect: () => cleanup });
      const lifecycle = sessionLifecycle();
      const x = session();
      lifecycle.start(x);
      await flush();
      expect(cleanup).not.toHaveBeenCalled();
      lifecycle.end(x);
      expect(cleanup).toHaveBeenCalledTimes(1);
    });

    it('is called at once when given by a promise after the session ended', async () => {
      const cleanup = jest.fn();
      registerModule('m', {
        sessionEffect: async () => {
          await flush();
          return cleanup;
        },
      });
      const lifecycle = sessionLifecycle();
      const x = session();
      lifecycle.start(x);
      lifecycle.end(x);
      expect(cleanup).not.toHaveBeenCalled();
      await flush();
      await flush();
      expect(cleanup).toHaveBeenCalledTimes(1);
    });

    it('is only logged when it throws, without stopping the other cleanups nor the teardown', async () => {
      const otherCleanup = jest.fn();
      const sessionTeardown = jest.fn();
      registerModule('broken', {
        sessionEffect: () => () => {
          throw new Error('cleanup');
        },
      });
      registerModule('other', { sessionEffect: () => otherCleanup, sessionTeardown });
      const lifecycle = sessionLifecycle();
      const x = session();
      lifecycle.start(x);
      await flush();
      lifecycle.end(x);
      expect(otherCleanup).toHaveBeenCalledTimes(1);
      expect(sessionTeardown).toHaveBeenCalledTimes(1);
      expect(console.warn).toHaveBeenCalledTimes(1);
      expect(console.warn).toHaveBeenCalledWith('[Auth] broken.sessionEffect cleanup failed:', expect.any(Error));
    });
  });

  describe('sessionEffect and the navigation', () => {
    it('is given the navigation of the app', () => {
      const navigation = fakeNavigation();
      const start = jest.fn();
      registerModule('m', { sessionEffect: start });
      const lifecycle = sessionLifecycle({ withoutNavigation: true });
      lifecycle.attachNavigation(navigation);
      lifecycle.start(session());
      expect(start).toHaveBeenCalledWith(session(), expect.objectContaining({ navigation }));
    });

    it('waits for the navigation when the session starts before it is ready, then is called once', () => {
      const navigation = fakeNavigation();
      const start = jest.fn();
      registerModule('m', { sessionEffect: start });
      const lifecycle = sessionLifecycle({ withoutNavigation: true });
      lifecycle.start(session());
      expect(start).not.toHaveBeenCalled();
      lifecycle.attachNavigation(navigation);
      expect(start).toHaveBeenCalledTimes(1);
      expect(start).toHaveBeenCalledWith(session(), expect.objectContaining({ navigation }));
      lifecycle.attachNavigation(fakeNavigation());
      expect(start).toHaveBeenCalledTimes(1);
    });

    it('is never called for a session that ended before the navigation was ready, whose account is still torn down', () => {
      const start = jest.fn();
      const sessionTeardown = jest.fn();
      registerModule('m', { sessionEffect: start, sessionTeardown });
      const lifecycle = sessionLifecycle({ withoutNavigation: true });
      const x = session();
      lifecycle.start(x);
      lifecycle.end(x);
      lifecycle.attachNavigation(fakeNavigation());
      expect(start).not.toHaveBeenCalled();
      expect(sessionTeardown).toHaveBeenCalledTimes(1);
    });

    it('only tells the last session, when another one started while waiting', () => {
      const started: string[] = [];
      registerModule('m', {
        sessionEffect: s => {
          started.push(s.user.id);
        },
      });
      const lifecycle = sessionLifecycle({ withoutNavigation: true });
      lifecycle.start(session('a'));
      lifecycle.start(session('b'));
      lifecycle.attachNavigation(fakeNavigation());
      expect(started).toEqual(['b']);
    });

    it('waits again once the navigation is taken back, but not after another one is given', () => {
      const start = jest.fn();
      registerModule('m', { sessionEffect: start });
      const lifecycle = sessionLifecycle({ withoutNavigation: true });
      const detachFirst = lifecycle.attachNavigation(fakeNavigation());
      const second = fakeNavigation();
      lifecycle.attachNavigation(second);
      // The first navigation is taken back after the second one was given: the second one stays
      detachFirst();
      lifecycle.start(session('a'));
      expect(start).toHaveBeenLastCalledWith(session('a'), expect.objectContaining({ navigation: second }));
      lifecycle.end(session('a'));
      lifecycle.attachNavigation(second)();
      lifecycle.start(session('b'));
      expect(start).toHaveBeenCalledTimes(1);
    });

    it('forgets the navigation when a session ends: the next one waits for the navigation to be given again', () => {
      const start = jest.fn();
      registerModule('m', { sessionEffect: start });
      const lifecycle = sessionLifecycle();
      lifecycle.start(session('a'));
      expect(start).toHaveBeenCalledTimes(1);
      lifecycle.end(session('a'));
      // The navigation still attached showed the previous session: the next one is shown by screens mounted again
      lifecycle.start(session('b'));
      expect(start).toHaveBeenCalledTimes(1);
      const next = fakeNavigation();
      lifecycle.attachNavigation(next);
      expect(start).toHaveBeenCalledTimes(2);
      expect(start).toHaveBeenLastCalledWith(session('b'), expect.objectContaining({ navigation: next }));
    });
  });

  describe('end of the session', () => {
    it('aborts the signal, then tears down the account that leaves, as it was given', () => {
      const order: string[] = [];
      let signal!: AbortSignal;
      registerModule('m', {
        sessionEffect: (_s, options) => {
          signal = options.signal;
        },
        sessionTeardown: account => {
          order.push(`teardown:${account.user.id}:${signal.aborted}`);
        },
      });
      const lifecycle = sessionLifecycle();
      const x = session();
      lifecycle.start(x);
      lifecycle.end(x);
      expect(order).toEqual(['teardown:x:true']);
    });

    it('does nothing for an account that has no session running', () => {
      const sessionTeardown = jest.fn();
      registerModule('m', { sessionTeardown });
      sessionLifecycle().end(session());
      expect(sessionTeardown).not.toHaveBeenCalled();
    });

    it('does nothing for another account than the one of the session', () => {
      const sessionTeardown = jest.fn();
      registerModule('m', { sessionTeardown });
      const lifecycle = sessionLifecycle();
      lifecycle.start(session('a'));
      lifecycle.end(session('b'));
      expect(sessionTeardown).not.toHaveBeenCalled();
    });

    it('ends only once', () => {
      const sessionTeardown = jest.fn();
      registerModule('m', { sessionTeardown });
      const lifecycle = sessionLifecycle();
      const x = session();
      lifecycle.start(x);
      lifecycle.end(x);
      lifecycle.end(x);
      expect(sessionTeardown).toHaveBeenCalledTimes(1);
    });
  });

  describe('sessionTeardown', () => {
    it('is directly available for any account with tokens, with a failure only logged', async () => {
      const failing = jest.fn(async () => Promise.reject(new Error('offline')));
      registerModule('m', { sessionTeardown: failing });
      sessionLifecycle().runSessionTeardowns(createSavedAccount({ id: 'y' }) as AuthSavedLoggedInAccount);
      await flush();
      expect(failing).toHaveBeenCalledTimes(1);
      expect(console.warn).toHaveBeenCalledTimes(1);
    });
  });
});

describe('session setup', () => {
  const session = createActiveAccount({ id: 'x' });

  it('gives the `onSuccess` of the modules in the order of registration, ignoring the ones with nothing to write', async () => {
    const order: string[] = [];
    registerModule('a', {
      sessionSetup: async () => ({
        onSuccess: () => {
          order.push('a');
        },
      }),
    });
    registerModule('none', { sessionSetup: () => undefined });
    registerModule('b', {
      sessionSetup: () => ({
        onSuccess: () => {
          order.push('b');
        },
      }),
    });
    const onSuccessCallbacks = await sessionLifecycle().runSetups(session);
    expect(order).toEqual([]);
    runSetupOnSuccess(onSuccessCallbacks);
    expect(order).toEqual(['a', 'b']);
  });

  it('fails the whole with the module that failed, and cancels the others', async () => {
    let signal!: AbortSignal;
    registerModule('slow', {
      sessionSetup: async (_s, options) => {
        signal = options.signal;
        return new Promise(() => {});
      },
    });
    registerModule('broken', { sessionSetup: async () => Promise.reject(new Error('network')) });
    const error = await sessionLifecycle()
      .runSetups(session)
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(SessionSetupError);
    expect(error).toMatchObject({ moduleName: 'broken' });
    expect(signal.aborted).toBe(true);
  });

  it('gives nothing when no module has a setup', async () => {
    expect(await sessionLifecycle().runSetups(session)).toEqual([]);
  });

  it('does not stop at an `onSuccess` that throws, nor at one that gives a promise', () => {
    const next = jest.fn();
    runSetupOnSuccess([
      () => {
        throw new Error('bug');
      },
      (async () => {}) as () => void,
      next,
    ]);
    expect(next).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledTimes(1);
  });
});
