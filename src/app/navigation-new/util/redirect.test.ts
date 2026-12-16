import type { NavigationAction, NavigationState } from '@react-navigation/native';

import { createRedirect } from './redirect';
import { TABS_SCREEN_NAME } from '../navigators/names';

// The actions of react-navigation, as its routers build them (the package is not loaded by Jest: ES module)
jest.mock('@react-navigation/native', () => ({
  CommonActions: {
    navigate: (name: string, params?: object) => ({ payload: { name, params }, type: 'NAVIGATE' }),
    reset: (state: object) => ({ payload: state, type: 'RESET' }),
  },
  StackActions: {
    pop: (count: number) => ({ payload: { count }, type: 'POP' }),
    popToTop: () => ({ type: 'POP_TO_TOP' }),
    push: (name: string, params?: object) => ({ payload: { name, params }, type: 'PUSH' }),
  },
}));

type Route = { key: string; name: string; params?: object };

/**
 * A navigation container with the tabs open on `$tab/mails`, whose stack has `routes`. It only applies the `reset` of that stack (the
 * redirection to the current tab), giving a key to the routes added.
 */
const createNavigation = (routes: Route[]) => {
  let addedKeys = 0;
  const stateWith = (stackRoutes: Route[]) =>
    ({
      index: 0,
      key: 'root',
      routeNames: [TABS_SCREEN_NAME],
      routes: [
        {
          key: 'tabs-route',
          name: TABS_SCREEN_NAME,
          state: {
            index: 0,
            key: 'tabs',
            routeNames: ['$tab/mails'],
            routes: [
              {
                key: 'tab-mails',
                name: '$tab/mails',
                state: { index: stackRoutes.length - 1, key: 'stack', routeNames: [], routes: stackRoutes, type: 'stack' },
              },
            ],
            type: 'tab',
          },
        },
      ],
      type: 'stack',
    }) as unknown as NavigationState;
  let state = stateWith(routes);
  const dispatch = jest.fn((action: NavigationAction & { target?: string }) => {
    if (action.type !== 'RESET' || action.target !== 'stack') return;
    const payload = action.payload as { routes: Partial<Route>[] };
    state = stateWith(payload.routes.map(route => ({ ...route, key: route.key ?? `added-${++addedKeys}` }) as Route));
  });
  const getStack = () => (state.routes[0].state!.routes[0].state as NavigationState).routes as Route[];
  return { dispatch, getStack, navigation: { dispatch, getState: () => state } };
};

const redirectToMails = (navigation: object, routes: object[]) =>
  createRedirect(navigation)('$tab/mails', { state: { routes } } as never);

describe('redirect to the current tab', () => {
  it('keeps the first screen of the same name, with the params given', async () => {
    const { getStack, navigation } = createNavigation([
      { key: 'home', name: 'mails', params: { from: 'inbox' } },
      { key: 'details', name: 'mails/details', params: { id: '1' } },
    ]);
    await expect(redirectToMails(navigation, [{ name: 'mails', params: { from: 'trash', reload: true } }])).resolves.toBe(true);
    expect(getStack()).toEqual([{ key: 'home', name: 'mails', params: { from: 'trash', reload: true } }]);
  });

  it('keeps the next screens that match, and replaces the others', async () => {
    const { getStack, navigation } = createNavigation([
      { key: 'home', name: 'mails' },
      { key: 'folder', name: 'mails/folder', params: { id: 'a' } },
      { key: 'details', name: 'mails/details', params: { id: '1' } },
    ]);
    await redirectToMails(navigation, [
      { name: 'mails', params: { from: 'trash' } },
      { name: 'mails/folder', params: { id: 'a' } },
      { name: 'mails/details', params: { id: '2' } },
    ]);
    expect(getStack()).toEqual([
      { key: 'home', name: 'mails', params: { from: 'trash' } },
      { key: 'folder', name: 'mails/folder', params: { id: 'a' } },
      { key: 'added-1', name: 'mails/details', params: { id: '2' } },
    ]);
  });

  it('dispatches nothing when the stack is the one given', async () => {
    const { dispatch, navigation } = createNavigation([{ key: 'home', name: 'mails', params: { from: 'inbox' } }]);
    await expect(redirectToMails(navigation, [{ name: 'mails', params: { from: 'inbox' } }])).resolves.toBe(true);
    expect(dispatch).not.toHaveBeenCalled();
  });
});
