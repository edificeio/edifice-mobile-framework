import type React from 'react';

import type { createNativeStackScreen } from '@react-navigation/native-stack';
import type { Action, Reducer } from 'redux';

import type importModules from '~/app/config/modules';
import type {
  RedirectRoute,
  RedirectRoutes,
  RedirectScreenRoute,
  RootNavigation,
  ScreenComponent,
  ScreenTelemetryConfig,
} from '~/app/navigation-new';
import type { SvgIconName } from '~/framework/components/picture';
import type { IModuleFileManagerConfig } from '~/framework/util/fileHandler/types';
import type { IAbstractNotification } from '~/framework/util/notifications';
import type { StorageHandler } from '~/framework/util/storage/storage-handler';
import type { AccountType, AuthActiveAccount, AuthLoggedAccount } from '~/modules/auth/model';
import type { ResourceMedia } from '~/modules/media/types';

import type { Module } from '.';

/**
 * Entcore data
 */

export namespace Entcore {
  export interface App {
    name: string;
  }

  export interface Connector {
    name: string;
  }

  export interface Widget {
    name: string;
  }
}

/**
 * Screens (or modals) of a module, indexed by route name.
 * Route names must be prefixed by the module name : keys that don't match are resolved to `never`.
 */
export type StrictModuleScreens<Name extends string, T> = {
  [K in keyof T]: K extends `${Name}` | `${Name}/${string}` ? T[K] : never;
};

/**
 * Navigation params of a screen, inferred from the props of its component.
 */
export type NavigationParamsOfScreen<C> = C extends React.ComponentType<{ route: { params: infer P } }> ? P : undefined;

/**
 * Navigation params of each route, inferred from the components given to the module.
 */
export type NavigationParamsOfScreens<Components> = {
  [RouteName in keyof Components]: NavigationParamsOfScreen<Components[RouteName]>;
};

/**
 * Routes of the screens that open without params: the ones a module can give in its `entries`.
 * An entry opens its screen with no params at all (`route.params` is `undefined`, not `{}`): `undefined` must be one of its params.
 * - `StaticScreenProps<undefined>`: qualifies.
 * - `StaticScreenProps<{ a?: string } | undefined>`: qualifies (optional params, read with `route.params?.a`).
 * - `StaticScreenProps<{ a?: string }>`: doesn't qualify, its params say there is always an object. Add `| undefined`.
 */
export type EntryRoute<Components> = {
  [RouteName in keyof Components]: undefined extends NavigationParamsOfScreen<Components[RouteName]> ? RouteName : never;
}[keyof Components];

/**
 * Config of each screen (or modal) given to a module : same as the config given to `createNativeStackScreen`.
 * `Components` (route name -> screen component) is inferred from it.
 */
export type ModuleScreensConfig<Components extends Record<string, ScreenComponent>> = {
  [RouteName in keyof Components]: Parameters<typeof createNativeStackScreen<Components[RouteName]>>[0] & ScreenTelemetryConfig;
};

/**
 * Screens (or modals) of a module as returned by `createNativeStackScreen`,
 * ready to be given to `createNativeStackNavigator({ screens })`.
 */
export type ModuleStaticScreens<Components extends Record<string, ScreenComponent>> = {
  [RouteName in keyof Components]: ReturnType<typeof createNativeStackScreen<Components[RouteName]>>;
};

/**
 * ModuleConfig
 */

export interface ConfigForRights {
  // Name that matches to an Entcore App `name` field.
  matchEntcoreApp?: string;

  // Name that matches to an Entcore Widget `name` field.
  matchEntcoreWidget?: string;

  // Additionnal verifications needed to consider have right to access this module.
  // This logic will be cumulated with the default one (based on matchEntcoreApp/Widget) and both needs to return true to show the module to the user.
  hasRight?: (session: AuthActiveAccount) => boolean;
}

/**
 * How the tab of a module looks in the tab bar. Whether it is shown, and where, is chosen by the app (`~/app/config/tabs`); it opens
 * on the home of the module (`entries.home.route`).
 */
export interface ConfigForTab {
  // Visible icon when the tab is not active
  iconInactive: SvgIconName;

  // Visible icon when the tab is active
  iconActive: SvgIconName;

  // TestID of the tab bar button
  testId: string;

  // Key (i18n) of the label of the tab. Without it, the label is the one of the app of the module (`appName`, loaded by `myapps`),
  // else the name of the module (see `getTabLabel`).
  labelI18n?: string;
}

/** Section of the home of the module `user` where a link of `entries.userMenu` is shown. */
export type UserMenuSection = 'configuration' | 'others';

/**
 * A link that a module adds to the home of the module `user` (« Mon compte »), which knows nothing of the module.
 */
export interface ConfigForUserMenuEntry<Route extends PropertyKey> {
  // Route that the link opens: one of the screens or modals of the module, that needs no params.
  route: Route;

  // Key (i18n) of the label of the link.
  labelI18n: string;

  // Icon shown before the label.
  icon: SvgIconName;

  // TestID of the link.
  testID: string;

  // Section of the home where the link is shown.
  section: UserMenuSection;

  // Order of the link in its section, among the links of all modules, `user` included (ascending; links without one come last, in the
  // order of the modules).
  order?: number;

  // Whether the link is shown, for the session (without it, it is). Synchronous, called on each render of the home of `user` (and
  // when it gets the focus back): it reads what is already known. What depends on a request is written beforehand (by a
  // `sessionEffect`, in a store or a storage) and read here.
  if?: (session: AuthActiveAccount) => boolean;
}

/**
 * Home of a module: the screen that opens it from everywhere. « Mes applis » opens it for the app of the module
 * (`matchEntcoreApp`), its tab shows it first, `getModuleTarget` (`useOpenModule`: notifications, redirections after a creation,
 * links...) stacks the screens of the module above it.
 */
export interface ConfigForHomeEntry<Route extends PropertyKey> {
  // Route of the home: one of the screens of the module, that opens without params (optional ones are allowed, see `EntryRoute`).
  route: Route;

  // Its tab in the tab bar, if it has one: how the tab looks. Opening the module (`getModuleTarget`) shows its tab when the tab bar
  // has it, else the tab of « Mes applis ».
  tab?: ConfigForTab;
}

/**
 * Places where a module can be opened from. Each entry has a `route`: one of the screens of the module that opens without params
 * (`EntryRoute`); a link of `userMenu` can also open a modal that opens without params. A module without any can only be reached by
 * the navigation of other screens (and by its intents that push screens in the current tab).
 */
export interface ConfigForEntries<Route extends PropertyKey, MenuRoute extends PropertyKey = Route> {
  // The home of the module: « Mes applis », the tab bar, `getModuleTarget`.
  home?: ConfigForHomeEntry<Route>;

  // Links in the home of the module `user` (« Mon compte »).
  userMenu?: readonly ConfigForUserMenuEntry<MenuRoute>[];
}

/**
 * The entries a module can declare, from its screens and its modals. `NoInfer`: in the config of a module, the screens and modals
 * are inferred from `screens` and `modals` only, not from the routes of `userMenu`.
 */
export type ModuleConfigForEntries<Screens, Modals> = ConfigForEntries<
  EntryRoute<Screens>,
  EntryRoute<NoInfer<Screens> & NoInfer<Modals>>
>;

/**
 * How the caller opens the routes of an intent, given to `getRoutes`:
 * - `'redirect'`: they are stacked after the home of the module, in its tab (a push notification, a link of the platform, after a
 *   resource is created): `redirect(...getModuleTarget(module, routes))`. Give the screens the user goes back to (a post: the list
 *   of its blog, then the post);
 * - `'navigate'`: they are pushed above the current screen (a resource in a content, the notifications of the timeline). Give only
 *   the screen to show, most of the time.
 */
export type IntentMode = 'navigate' | 'redirect';

/**
 * Routes that start with the home of a module (`Module.HomeRoute`, with the params of its home): then screens, the last one may be
 * a modal (see `RedirectRoutes`).
 */
export type RoutesFromHome<Home, Screen, Route> = readonly [Home] | readonly [Home, ...Screen[], Route];

/**
 * The screens an intent gives back, in order, never empty: routes of a stack (`{ name, params }`, `params` optional only when the
 * screen accepts `undefined`), the ones `redirect` and `getModuleTarget` take. Only the last one may be a modal (see
 * `RedirectRoutes`). The first one may be the home of the module (`{ name: Module.HomeRoute, params? }`): `getModuleTarget` (mode
 * `'redirect'`) or the `run…Intents` (mode `'navigate'`) give it the name of the screen of the home. Its params are the ones of the
 * home of any module: the intents are not typed by their module.
 */
export type IntentRoutes = RedirectRoutes | RoutesFromHome<AnyModuleHomeRoute, RedirectScreenRoute, RedirectRoute>;

/**
 * Opens a resource (`ResourceMedia`, a link to a blog in a rich content...) whose `resourceType` is the one of the intent
 * (`useOpenMedia`). `getRoutes` is written as a method: see `NotificationIntent`.
 */
export interface ResourceIntent {
  // Technical name of the app of the resource (`'blog'`, `'wiki'`...), compared to `ResourceMedia.resourceType`.
  resourceType: string;

  // Gives the screens that open the resource: the search stops. `undefined` lets the next compatible intent try, then the browser.
  // It only reads the resource: no navigation, no side effect (a throw counts as `undefined`). A resource opens above the current
  // screen: `mode` can be left out.
  getRoutes(resource: ResourceMedia, mode: IntentMode): IntentRoutes | undefined;
}

/** The notification given to a `NotificationIntent`: its `type` and `event-type` are the ones the intent declares. */
export type IntentNotification<Type extends string, EventType extends string> = IAbstractNotification & {
  'type': Type;
  'event-type': EventType;
};

/**
 * Opens a notification of a `type` and one of the `eventType` (`notification['event-type']`). Read when a push notification is opened
 * (`runNotificationIntents`, mode `'redirect'`); from the notifications of the timeline, it will be mode `'navigate'`.
 * Declare it with `notificationIntent`, so that the notification given to `getRoutes` has the `type` and `event-type` of the intent.
 */
export interface NotificationIntent<Type extends string = string, EventType extends string = string> {
  type: Type;
  eventType: EventType | readonly EventType[];

  // Gives the screens that open the notification, for the mode (see `IntentMode`): the search stops. `undefined` lets the next
  // compatible intent try. It only reads the notification: no navigation, no side effect (a throw counts as `undefined`).
  // A method, not a property: its parameters are then bivariant, so that an intent of a given type (`'WIKI'`) is a
  // `NotificationIntent` (with a property, the parameter of a narrower `getRoutes` would be refused).
  getRoutes(notification: IntentNotification<Type, EventType>, mode: IntentMode): IntentRoutes | undefined;
}

/**
 * Opens in the app an url of the platform of the connected account, instead of the browser (`openUrl`, through the url handler of
 * the session: `useUrlOpening`). `getRoutes` is written as a method: see `NotificationIntent`.
 */
export interface UrlIntent {
  // Gives the screens that open the url, for the mode (see `IntentMode`; `'redirect'` from `openUrl`): the search stops, and the url
  // opens in the app without confirmation. `undefined` lets the next intent try, then the browser. There is no filter: read the url
  // (absolute, always of the platform) and give `undefined` when it isn't one of the module. No navigation, no side effect (a throw
  // counts as `undefined`).
  getRoutes(url: URL, mode: IntentMode): IntentRoutes | undefined;
}

/** A user given to a `UserIntent`. */
export interface IntentUser {
  id: string;
  displayName: string;
  type: AccountType;
}

/** What can be done with users, from elsewhere than their module (`UserIntent`). */
export type UserIntentAction =
  // Write a message to the users.
  'message';

/**
 * Does an `action` with users (write them a message...), for a module that doesn't know the one that does it (the profile of
 * `user`). Read by `runUserIntents` (`useUserIntent`). `getRoutes` is written as a method: see `NotificationIntent`.
 */
export interface UserIntent {
  action: UserIntentAction;

  // Whether the intent can be used by the session (a messaging of the platform that has no screens in the app...). Without it, it
  // can. Read before `getRoutes`, and by `hasUserIntent`: an intent not available is skipped. Written as a method: see `getRoutes`.
  isAvailable?(session: AuthActiveAccount): boolean;

  // Gives the screens that do the action with the users (never empty), for the mode (see `IntentMode`; `'navigate'` from
  // `useUserIntent`): the search stops. `undefined` lets the next intent of the action try. It only reads the users: no navigation,
  // no side effect (a throw counts as `undefined`).
  getRoutes(users: readonly IntentUser[], mode: IntentMode): IntentRoutes | undefined;
}

/**
 * What the module opens when it is asked from elsewhere: lists of intents, tried in order (see each intent). Unlike `entries`, they
 * don't open a route of the module but take the hand on an object (a resource, a notification, users).
 */
export interface ConfigForIntents {
  // The resources of the module (`useOpenMedia`). A resource without a compatible intent that gives routes opens in the browser.
  resource?: readonly ResourceIntent[];

  // The notifications of the module (`runNotificationIntents`: opening of a push notification).
  notification?: readonly NotificationIntent[];

  // The urls of the platform the module opens in the app (`runUrlIntents`: `openUrl`). Any other url opens in the browser.
  url?: readonly UrlIntent[];

  // The actions the module does with users (`useUserIntent`: « Envoyer un message » of a profile).
  user?: readonly UserIntent[];
}

interface ConfigForRedux<State = undefined, ActionType extends Action = never> {
  // Reducer instance of this module
  reducer: Reducer<State, ActionType>;
}

export interface SessionHookOptions {
  signal: AbortSignal;
}

/**
 * The navigation given to `sessionEffect`: the navigation container of the app (the root of every navigator), not the one of a
 * screen. So it only has what the container has: navigate, dispatch, reset, go back, read the state and listen to its changes
 * (`state` event). Its routes are the ones of the root stack (screens and modals of the modules). An interface, not a `Pick` of
 * `RootNavigation` used inline: `RootNavigation` is computed from the types of all modules, and a module that uses it in its config
 * would make them circular. TypeScript only reads the members of an interface when they are used.
 */
export interface SessionNavigation extends Pick<
  RootNavigation,
  'addListener' | 'canGoBack' | 'dispatch' | 'getState' | 'goBack' | 'navigate' | 'reset'
> {
  /**
   * The state of every navigator, the ones inside included. `getState` only has the state that the container stores: a navigator
   * inside is missing from it until it changes (the tabs and the stack of their tab, at the start of a session).
   */
  getRootState: () => ReturnType<RootNavigation['getState']>;
}

/**
 * A module of the tab bar, as the framework gives it outside React: its name and its home, with its tab (`entries.home.tab`). Not
 * `AnyTabModule`: computed from the types of all modules, it would make them circular (see `SessionNavigation`).
 */
export interface ModuleWithTab {
  name: string;
  entries: { home: Required<ConfigForHomeEntry<string>> };
}

export interface SessionEffectOptions extends SessionHookOptions {
  // The navigation of the app, ready: `sessionEffect` is only called once it is (see there).
  navigation: SessionNavigation;

  // The modules the user of the session can use (`isModuleAvailableForUser`), in the order they are loaded: to read their config
  // outside React (their `intents`...).
  modules: readonly ModuleWithSessionLifecycle[];

  // The modules of the tab bar, for the level of the theme (`useTabModules`): with `modules`, where a module opens
  // (`createModuleTarget`).
  tabModules: readonly ModuleWithTab[];
}

/** What `sessionSetup` gives back: `onSuccess` writes what it loaded, once every setup succeeded and the session is created. */
export type SessionSetupResult = void | { onSuccess: () => void };

/** What `sessionEffect` gives back: the cleanup of what it started, called when the session ends (like the one of `useEffect`). */
export type SessionEffectResult = void | (() => void);

/**
 * What a module can do when sessions start and end. A session starts when an account becomes usable (signed in, nothing left to
 * fulfil) and ends when it stops being (switch, logout, deletion, new requirement).
 */
export interface ConfigForSession {
  /**
   * Sets up what the session needs to work, before it is created: loads what the app can't show without (the sign-in waits for
   * it). It runs on an account that is not connected yet, maybe while the previous session still runs: write nothing, give the
   * `onSuccess` that writes it (synchronous), which the framework calls once the setups of every module succeeded and the session
   * exists (before `sessionEffect`). Use `accountFetch(session, …)`, not `sessionFetch`.
   * A failure makes the sign-in fail (`SessionSetupError`) and no `onSuccess` is called, for any module. It has no delay of its own:
   * the timeout of each request applies.
   * What it sets up durably (a registration on a server) is undone by `sessionTeardown`. Everything that can be shown while loading
   * belongs in `sessionEffect`, and so does what needs the screens of the user (a permission asked to the user, like the one of the
   * push notifications: here, it would show over the sign-in).
   */
  sessionSetup?: (session: AuthActiveAccount, options: SessionHookOptions) => SessionSetupResult | Promise<SessionSetupResult>;

  /**
   * The effect of the session, like the one of `useEffect`: called when a session starts, once the navigation shows it, and gives
   * back its cleanup, called when the session ends. Not awaited: modules are independent and a failure is only logged.
   * Not called when a restore fails.
   * The navigation shows a session once its tabs are mounted, with the stack of their tab: they give it to the session (at launch,
   * once the container is ready). At a sign-in or an account switch, the session starts before React renders them: it waits. It is
   * never called for a session that ends before.
   * `navigation` opens what the session needs to show by itself, without a screen (a modal after the sign-in...).
   * What it starts that lasts the session (subscriptions, timers) is stopped by the cleanup it gives back. Given by a promise, the
   * cleanup is called as soon as it is given if the session ended in between. A cleanup that throws is only logged. `signal`,
   * aborted when the session ends, cancels the work still running (requests).
   * Neither says anything about what happens when the app is killed: for what must be undone anyway (a registration on a server), use
   * `sessionTeardown`.
   */
  sessionEffect?: (session: AuthActiveAccount, options: SessionEffectOptions) => SessionEffectResult | Promise<SessionEffectResult>;

  /**
   * Tears down what the sessions of an account set up durably (a registration on a server), by `sessionSetup` or by `sessionEffect`
   * (the push notifications: their registration may ask the user for a permission). Not the cleanup of `sessionEffect`, which stops
   * what is local to one session.
   * Not one call for each session: it is given an account, not a session, and is called more often. Called by the framework
   * when the session of the account ends, when another session starts (for every other account with tokens: it catches up what was
   * missed or failed, maybe in a previous launch of the app), and before an account with tokens is deleted. Never at launch. Must do
   * nothing when there is nothing to undo, and must not rely on what was set up in the same launch of the app.
   * The requests it makes with `accountFetch(account, …)` work although the session is over (the account given carries its tokens,
   * even if the store has dropped them), and are only limited by the timeout of a request. A teardown that fails is not retried
   * before the next session starts.
   */
  sessionTeardown?: (account: AuthLoggedAccount) => void | Promise<void>;
}

/**
 * What the framework needs to know of a loaded module to run the sessions: its callbacks, its rights (to give `sessionEffect` the
 * modules available for the user), its intents (read by the ones that use these modules) and its home (where it opens, see
 * `getModuleTarget`).
 */
export type ModuleWithSessionLifecycle = {
  name: string;
  intents?: ConfigForIntents;
  entries?: Pick<ConfigForEntries<string>, 'home'>;
} & ConfigForSession &
  ConfigForRights;

export interface ModuleConfig<
  Name extends string,
  Screens extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Screens> = {},
  Modals extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Modals> = {},
  ReduxState = undefined,
  ReduxAction extends Action = never,
  Entries extends ModuleConfigForEntries<Screens, Modals> = {},
  Scope extends string = never,
> extends ConfigForSession {
  // Technical name of this module. Needs to be the same as its folder name.
  name: Name;

  // Name of the module in the reports of the ENT tracker (the access of the user to the module): without it, no report.
  entTrackingName?: string;

  // Scopes of the OAuth2 token that the APIs of this module need (`timeline`, `userbook`...): the token asks for those of every module.
  // A scope is most often the first segment of the paths it covers (`/timeline/...`): `getModuleTransport` relies on it.
  scope?: readonly Scope[];

  // Where the module can be opened from: its home (`home`: « Mes applis », its tab, `getModuleTarget`), the home of `user`
  // (`userMenu`). Without `home`, the module can't be opened from elsewhere (`useOpenModule`: « Mes applis », notifications...).
  // `& ConfigForEntries`: the keys of the object complete from the config itself (the inferred `Entries` doesn't give them).
  entries?: Entries & ModuleConfigForEntries<Screens, Modals>;

  // What the module opens when it is asked from elsewhere: its resources, its notifications (see `ConfigForIntents`).
  // Not generic on purpose: the type of the module doesn't hold the intents (see `IntentRoute`).
  intents?: ConfigForIntents;

  // Screens and Modals, each one configured like with `createNativeStackScreen`.
  screens?: ModuleScreensConfig<Screens>;
  modals?: ModuleScreensConfig<Modals>;

  // Redux configuration
  redux?: ConfigForRedux<ReduxState, ReduxAction>;

  // The storages of this module that have migrations (given to `Storage.device` / `Storage.account`). They must be declared here:
  // the migrations run at the app startup for the declared ones, and a storage with migrations that is not declared throws when used.
  storages?: readonly StorageHandler<any>[];

  // What the user can pick (camera, gallery, documents...) in this module, by use case: `FileManager.pick({ module, usecase })` reads it.
  fileManager?: IModuleFileManagerConfig;
}

export interface CoreModuleConfig<
  Name extends string,
  Screens extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Screens> = {},
  Modals extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Modals> = {},
  ReduxState = undefined,
  ReduxAction extends Action = never,
  Entries extends ModuleConfigForEntries<Screens, Modals> = {},
  Scope extends string = never,
> extends ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope> {}

export interface EntModuleConfig<
  Name extends string,
  Screens extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Screens> = {},
  Modals extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Modals> = {},
  ReduxState = undefined,
  ReduxAction extends Action = never,
  Entries extends ModuleConfigForEntries<Screens, Modals> = {},
  Scope extends string = never,
>
  extends ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>, ConfigForRights {}

export type TabModule<
  Name extends string,
  Screens extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Screens> = {},
  Modals extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Modals> = {},
  ReduxState = undefined,
  ReduxAction extends Action = never,
  Entries extends ModuleConfigForEntries<Screens, Modals> = {},
  Scope extends string = never,
> = Omit<Module<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>, 'entries'> & {
  entries: Module<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['entries'] & {
    home: Required<NonNullable<Module<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['entries']['home']>>;
  };
};

export type ModuleScreens<T> =
  T extends Module<infer _Name, infer Screens, infer _Modals, infer _State, infer _Action, any, any> ? Screens : never;

export type ModuleModals<T> =
  T extends Module<infer _Name, infer _Screens, infer Modals, infer _State, infer _Action, any, any> ? Modals : never;

export type ModuleReduxReducer<T> =
  T extends Module<infer Name, any, any, infer State, infer A, any, any> ? (Name extends any ? Reducer<State, A> : never) : never;

export type ModuleReduxState<T> =
  T extends Module<infer Name, any, any, infer State, any, any, any> ? (Name extends any ? State : never) : never;

export type ModuleReduxAction<T> =
  T extends Module<infer Name, any, any, any, infer ReduxAction, any, any> ? (Name extends any ? ReduxAction : never) : never;

/** The entries of a module, as it reads them: each key it was given is required, the other ones optional. */
export type ModuleEntries<T> = T extends { entries: infer Entries } ? Entries : never;

/** Scopes declared by a module (`never` without any). */
export type ModuleScope<T> = T extends { scope?: readonly (infer Scope extends string)[] } ? Scope : never;

/**
 * Static strongly-typed modules collection
 */

type AllModulesImports = Awaited<ArrayElement<typeof importModules>>[];
export type AllModulesArray = ArrayElement<AllModulesImports>['default'][];
export type AnyModule = ArrayElement<AllModulesArray>;
export type AllModulesNames = AnyModule['name'];

/**
 * `{ name: Module.HomeRoute, params? }` of a module: the params are the ones of its home (`entries.home.route`). `never` for a
 * module without home.
 */
type HomeRouteOfModule<M> = M extends { entries: { home: { route: infer Route extends keyof AllModulesScreensParams } } }
  ? { name: typeof Module.HomeRoute; params?: Exclude<AllModulesScreensParams[Route], undefined> }
  : never;

/** The home of any module of the app, as a route (`Module.HomeRoute`): the params of the home of one of them. */
export type AnyModuleHomeRoute = HomeRouteOfModule<AnyModule>;

/** The home of the module `Name`, as a route (`Module.HomeRoute`); for a name that is not one of the app, the one of any module. */
export type ModuleHomeRoute<Name extends string> = Name extends AllModulesNames
  ? HomeRouteOfModule<AllModulesRecord[Name]>
  : AnyModuleHomeRoute;

// Modules of the collection, typed as modules that have a tab (a module that has no tab is filtered at runtime).
export type AnyTabModule = AnyModule extends infer M
  ? M extends Module<infer Name, infer Screens, infer Modals, infer State, infer ReduxAction, infer Entries, infer Scope>
    ? TabModule<Name, Screens, Modals, State, ReduxAction, Entries, Scope>
    : never
  : never;

/** Each module of the app, by its name: the type of the object given by `useModulesRecord`. */
export type AllModulesRecord = {
  [name in AllModulesNames]: Extract<AnyModule, { name: name }>;
};

// Names of the modules that provide a redux configuration (a module without it has `undefined` as state).
export type AllModulesWithReduxNames = {
  [Name in AllModulesNames]: [ModuleReduxState<AllModulesRecord[Name]>] extends [undefined] ? never : Name;
}[AllModulesNames];

export type AllModulesReducers = {
  [Name in AllModulesWithReduxNames]: ModuleReduxReducer<AllModulesRecord[Name]>;
};

export type AllModulesState = {
  [Name in AllModulesWithReduxNames]: ModuleReduxState<AllModulesRecord[Name]>;
};

export type AllModulesActions = {
  [Name in AllModulesNames]: ModuleReduxAction<AllModulesRecord[Name]>;
}[AllModulesNames];

type UnionToIntersection<U> = (U extends unknown ? (k: U) => void : never) extends (k: infer I) => void ? I : never;

export type AllModulesScreensParams = UnionToIntersection<
  {
    [Name in AllModulesNames]: NavigationParamsOfScreens<ModuleScreens<AllModulesRecord[Name]>>;
  }[AllModulesNames]
>;

export type AllModulesModalsParams = UnionToIntersection<
  {
    [Name in AllModulesNames]: NavigationParamsOfScreens<ModuleModals<AllModulesRecord[Name]>>;
  }[AllModulesNames]
>;

// Across modules, the lists are merged (`&`, not `|`) so that every route of every module is a valid route key.
// Route names are prefixed by the module name (see `StrictModuleScreens`) so there can't be any conflict.
// Screens and modals are kept in separate types.

// Screens and modals of all modules, as returned by `createNativeStackScreen`, ready to be given to `createNativeStackNavigator({ screens })`.
export type AllModulesStaticScreens = UnionToIntersection<
  {
    [Name in AllModulesNames]: ModuleStaticScreens<ModuleScreens<AllModulesRecord[Name]>>;
  }[AllModulesNames]
>;

export type AllModulesStaticModals = UnionToIntersection<
  {
    [Name in AllModulesNames]: ModuleStaticScreens<ModuleModals<AllModulesRecord[Name]>>;
  }[AllModulesNames]
>;

// Navigation params of all routes (screens and modals) : only used to type the global navigation.
export type AllModulesNavigationParams = AllModulesScreensParams & AllModulesModalsParams;
