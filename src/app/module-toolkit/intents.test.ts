import { AccountType, type AuthActiveAccount } from '~/modules/auth/model';

import { hasUserIntent, runUrlIntents, runUserIntents } from './intents';
import type { IntentRoutes, IntentUser, UrlIntent, UserIntent } from './types';

import { Module } from '.';

// The class loads the navigation (not read by Jest): only its symbol of the home is used here
jest.mock('.', () => ({ Module: { HomeRoute: Symbol('HomeRoute') } }));

/** The tested modules have fictitious routes: they are given as any routes. */
const routes = (name: string) => [{ name }] as unknown as IntentRoutes;

const users: readonly IntentUser[] = [{ displayName: 'Ada', id: 'u1', type: AccountType.Student }];

const session = { user: { id: 'me' } } as AuthActiveAccount;

const messageIntent = (getRoutes: UserIntent['getRoutes'], isAvailable?: UserIntent['isAvailable']): UserIntent => ({
  action: 'message',
  getRoutes,
  isAvailable,
});

describe('hasUserIntent', () => {
  it('is false when no module declares the action', () => {
    expect(hasUserIntent([{ name: 'a' }, { intents: { user: [] }, name: 'b' }], session, 'message')).toBe(false);
  });

  it('is false when the only intent of the action is not available for the session', () => {
    const isAvailable = jest.fn(() => false);
    expect(
      hasUserIntent([{ intents: { user: [messageIntent(() => routes('a/edit'), isAvailable)] }, name: 'a' }], session, 'message'),
    ).toBe(false);
    expect(isAvailable).toHaveBeenCalledWith(session);
  });

  it('is true when a module declares the action, whatever it gives', () => {
    expect(
      hasUserIntent([{ name: 'a' }, { intents: { user: [messageIntent(() => undefined)] }, name: 'b' }], session, 'message'),
    ).toBe(true);
  });
});

describe('runUserIntents', () => {
  it('gives the routes of the first intent that gives some, with its module', () => {
    const getRoutes = jest.fn(() => routes('b/edit'));
    const modules = [
      { intents: { user: [messageIntent(() => undefined)] }, name: 'a' },
      {
        intents: {
          user: [
            messageIntent(() => {
              throw new Error('unexpected user');
            }),
            messageIntent(getRoutes),
          ],
        },
        name: 'b',
      },
    ];
    expect(runUserIntents(modules, session, 'message', users, 'navigate')).toEqual({ module: 'b', routes: routes('b/edit') });
    expect(getRoutes).toHaveBeenCalledWith(users, 'navigate');
  });

  it('gives nothing when no intent gives routes', () => {
    expect(
      runUserIntents([{ intents: { user: [messageIntent(() => undefined)] }, name: 'a' }], session, 'message', users, 'navigate'),
    ).toBe(undefined);
  });

  it('skips the intents not available for the session', () => {
    const unavailable = jest.fn(() => routes('a/edit'));
    const modules = [
      { intents: { user: [messageIntent(unavailable, () => false)] }, name: 'a' },
      {
        intents: {
          user: [
            messageIntent(
              () => routes('b/edit'),
              () => true,
            ),
          ],
        },
        name: 'b',
      },
    ];
    expect(runUserIntents(modules, session, 'message', users, 'navigate')).toEqual({ module: 'b', routes: routes('b/edit') });
    expect(unavailable).not.toHaveBeenCalled();
  });
});

describe('the home of the module (Module.HomeRoute)', () => {
  const urlIntent = (getRoutes: () => unknown): UrlIntent => ({ getRoutes: getRoutes as UrlIntent['getRoutes'] });
  const url = new URL('https://ent.test/a');
  const fromHome = [{ name: Module.HomeRoute, params: { from: 'x' } }, { name: 'a/details' }] as unknown as IntentRoutes;

  it('is the screen of the home of the module in mode navigate, with its params', () => {
    const modules = [{ entries: { home: { route: 'a/home' } }, intents: { url: [urlIntent(() => fromHome)] }, name: 'a' }];
    expect(runUrlIntents(modules, url, 'navigate')?.routes).toEqual([
      { name: 'a/home', params: { from: 'x' } },
      { name: 'a/details' },
    ]);
  });

  it('is left for getModuleTarget in mode redirect', () => {
    const modules = [{ entries: { home: { route: 'a/home' } }, intents: { url: [urlIntent(() => fromHome)] }, name: 'a' }];
    expect(runUrlIntents(modules, url, 'redirect')?.routes).toBe(fromHome);
  });

  it('gives no route in mode navigate for a module without home: the next intent is tried', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const modules = [
      { intents: { url: [urlIntent(() => fromHome)] }, name: 'a' },
      { intents: { url: [urlIntent(() => routes('b/home'))] }, name: 'b' },
    ];
    expect(runUrlIntents(modules, url, 'navigate')).toEqual({ module: 'b', routes: routes('b/home') });
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
