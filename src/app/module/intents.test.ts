import { AccountType } from '~/modules/auth/model';

import { hasUserIntent, runUserIntents } from './intents';
import type { IntentRoutes, IntentUser, UserIntent } from './types';

/** The tested modules have fictitious routes: they are given as any routes. */
const routes = (name: string) => [{ name }] as unknown as IntentRoutes;

const users: readonly IntentUser[] = [{ displayName: 'Ada', id: 'u1', type: AccountType.Student }];

const messageIntent = (getRoutes: UserIntent['getRoutes']): UserIntent => ({ action: 'message', getRoutes });

describe('hasUserIntent', () => {
  it('is false when no module declares the action', () => {
    expect(hasUserIntent([{ name: 'a' }, { intents: { user: [] }, name: 'b' }], 'message')).toBe(false);
  });

  it('is true when a module declares the action, whatever it gives', () => {
    expect(hasUserIntent([{ name: 'a' }, { intents: { user: [messageIntent(() => undefined)] }, name: 'b' }], 'message')).toBe(
      true,
    );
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
    expect(runUserIntents(modules, 'message', users, 'navigate')).toEqual({ module: 'b', routes: routes('b/edit') });
    expect(getRoutes).toHaveBeenCalledWith(users, 'navigate');
  });

  it('gives nothing when no intent gives routes', () => {
    expect(runUserIntents([{ intents: { user: [messageIntent(() => undefined)] }, name: 'a' }], 'message', users, 'navigate')).toBe(
      undefined,
    );
  });
});
