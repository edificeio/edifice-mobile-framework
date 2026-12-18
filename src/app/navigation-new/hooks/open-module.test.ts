import { Module } from '~/app/module-toolkit';
import type { AuthActiveAccount } from '~/modules/auth/model';

import { getModuleTarget, type ModuleTargetContext } from './open-module';

// The class loads the navigation (not read by Jest): only its symbol of the home is used here
jest.mock('~/app/module-toolkit', () => ({ Module: { HomeRoute: Symbol('HomeRoute') } }));
jest.mock('~/framework/util/linking', () => ({ setUrlHandler: jest.fn() }));
jest.mock('~/modules/auth/store/accounts', () => ({ useSession: jest.fn() }));
jest.mock('./navigation', () => ({ useNavigation: jest.fn() }));

const tab = { iconActive: 'ui-mails', iconInactive: 'ui-mails', testId: 'tab' } as const;

/** Modules with fictitious routes: `withtab` has a tab, `notab` opens in « Mes applis », `nohome` has none. */
const context: ModuleTargetContext = {
  modules: [
    { entries: { home: { route: 'myapps/home', tab } }, name: 'myapps' },
    { entries: { home: { route: 'withtab/home', tab } }, name: 'withtab' },
    { entries: { home: { route: 'notab/home' } }, name: 'notab' },
    { name: 'nohome' },
    { entries: { home: { route: 'denied/home' } }, hasRight: () => false, name: 'denied' },
  ],
  session: {} as AuthActiveAccount,
  tabModules: [
    { entries: { home: { route: 'myapps/home', tab } }, name: 'myapps' },
    { entries: { home: { route: 'withtab/home', tab } }, name: 'withtab' },
  ],
};

/** The tested routes are fictitious: given as routes of any module named (`never`: assignable to all of them). */
const routes = (...list: object[]) => list as never;

describe('getModuleTarget', () => {
  it('opens a module with a tab on its home, in its tab', () => {
    expect(getModuleTarget(context, 'withtab')).toEqual(['$tab/withtab', { state: { routes: [{ name: 'withtab/home' }] } }]);
  });

  it('opens a module without tab in the tab of « Mes applis », above its first screen', () => {
    expect(getModuleTarget(context, 'notab', routes({ name: 'notab/details' }))).toEqual([
      '$tab/myapps',
      { state: { routes: [{ name: 'myapps/home' }, { name: 'notab/home' }, { name: 'notab/details' }] } },
    ]);
  });

  it('gives its params to the home given first (Module.HomeRoute)', () => {
    expect(
      getModuleTarget(context, 'withtab', routes({ name: Module.HomeRoute, params: { from: 'x' } }, { name: 'withtab/details' })),
    ).toEqual([
      '$tab/withtab',
      { state: { routes: [{ name: 'withtab/home', params: { from: 'x' } }, { name: 'withtab/details' }] } },
    ]);
    expect(getModuleTarget(context, 'notab', routes({ name: Module.HomeRoute }))).toEqual([
      '$tab/myapps',
      { state: { routes: [{ name: 'myapps/home' }, { name: 'notab/home' }] } },
    ]);
  });

  it('stacks a route that has the name of the home above it', () => {
    expect(getModuleTarget(context, 'withtab', routes({ name: 'withtab/home', params: { folder: 'f' } }))).toEqual([
      '$tab/withtab',
      { state: { routes: [{ name: 'withtab/home' }, { name: 'withtab/home', params: { folder: 'f' } }] } },
    ]);
  });

  it('gives nothing for a module without home (with a warning), unavailable, or unknown', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    expect(getModuleTarget(context, 'nohome')).toBeUndefined();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
    expect(getModuleTarget(context, 'denied')).toBeUndefined();
    expect(getModuleTarget(context, 'unknown')).toBeUndefined();
  });
});
