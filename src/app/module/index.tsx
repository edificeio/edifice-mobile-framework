/**
 * Module handler
 * Defines module logic & handle loading
 */

import { createNativeStackScreen } from '@react-navigation/native-stack';
import type { Action } from 'redux';

import type { ScreenComponent } from '~/app/navigation-new';

import {
  ConfigForIntents,
  CoreModuleConfig,
  EntModuleConfig,
  ModuleConfig,
  ModuleConfigForEntries,
  ModuleScreensConfig,
  ModuleStaticScreens,
  StrictModuleScreens,
} from './types';

export * from './types';
export * from './hooks';
export * from './loader';
export * from './entries';
export * from './intents';
export * from './rights';

// ToDo: does the hasRight must check token scope too ?

export abstract class Module<
  Name extends string,
  Screens extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Screens> = {},
  Modals extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Modals> = {},
  ReduxState = undefined,
  ReduxAction extends Action = never,
  Entries extends ModuleConfigForEntries<Screens, Modals> = {},
  Scope extends string = never,
> {
  /**
   * The home of a module, as the first of its routes, with optional params: `{ name: Module.HomeRoute, params }`. Given to
   * `getModuleTarget` (`getTarget('mails', [{ name: Module.HomeRoute, params: { from } }])`) or by an intent, it is replaced by the
   * screen of the home (`entries.home.route`): the caller doesn't need to know its name. Without it, `getModuleTarget` adds the home
   * without params. Only the first route.
   */
  static readonly HomeRoute: unique symbol = Symbol('Module.HomeRoute');

  name: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['name'];
  entTrackingName: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['entTrackingName'];
  scope: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['scope'];
  /** The entries given to the module, `{}` without any. */
  entries: ModuleConfigForEntries<Screens, Modals> & Entries;
  /** The intents given to the module, `{}` without any. */
  intents: ConfigForIntents;
  redux: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['redux'];
  storages: NonNullable<ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['storages']>;
  fileManager: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['fileManager'];
  sessionSetup: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['sessionSetup'];
  sessionEffect: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['sessionEffect'];
  sessionTeardown: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['sessionTeardown'];
  screens: ModuleStaticScreens<Screens>;
  modals: ModuleStaticScreens<Modals>;
  /** Routes (screens and modals) that only host another navigation container, which tracks them itself (`delegatesTelemetry`). */
  telemetryDelegatedRoutes: ReadonlySet<string>;

  constructor(opts: ModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>) {
    this.name = opts.name;
    this.entTrackingName = opts.entTrackingName;
    this.scope = opts.scope;
    this.entries = opts.entries ?? ({} as Entries);
    this.intents = opts.intents ?? {};
    this.redux = opts.redux;
    this.storages = opts.storages ?? [];
    this.fileManager = opts.fileManager;
    this.screens = Module.createScreens(opts.screens);
    this.modals = Module.createScreens(opts.modals);
    this.telemetryDelegatedRoutes = new Set([
      ...Module.getDelegatedRoutes(opts.screens),
      ...Module.getDelegatedRoutes(opts.modals),
    ]);
    this.sessionSetup = opts.sessionSetup;
    this.sessionEffect = opts.sessionEffect;
    this.sessionTeardown = opts.sessionTeardown;
  }

  // Screens and modals will always be added to a native stack navigator.
  // `delegatesTelemetry` is for the app only: the navigator doesn't get it.
  private static createScreens<Components extends Record<string, ScreenComponent>>(
    configs: ModuleScreensConfig<Components> | undefined,
  ) {
    return Object.fromEntries(
      Object.entries(configs ?? {}).map(([route, config]) => {
        const { delegatesTelemetry: _delegatesTelemetry, ...navigatorConfig } = config;
        return [route, createNativeStackScreen(navigatorConfig)];
      }),
    ) as ModuleStaticScreens<Components>;
  }

  private static getDelegatedRoutes<Components extends Record<string, ScreenComponent>>(
    configs: ModuleScreensConfig<Components> | undefined,
  ) {
    return Object.entries(configs ?? {})
      .filter(([, config]) => config.delegatesTelemetry)
      .map(([route]) => route);
  }
}

export class CoreModule<
  Name extends string,
  Screens extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Screens> = {},
  Modals extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Modals> = {},
  ReduxState = undefined,
  ReduxAction extends Action = never,
  Entries extends ModuleConfigForEntries<Screens, Modals> = {},
  Scope extends string = never,
>
  extends Module<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>
  implements Omit<CoreModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>, 'screens' | 'modals'> {}

export class EntModule<
  Name extends string,
  Screens extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Screens> = {},
  Modals extends Record<string, ScreenComponent> & StrictModuleScreens<Name, Modals> = {},
  ReduxState = undefined,
  ReduxAction extends Action = never,
  Entries extends ModuleConfigForEntries<Screens, Modals> = {},
  Scope extends string = never,
>
  extends Module<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>
  implements Omit<EntModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>, 'screens' | 'modals'>
{
  matchEntcoreApp: EntModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['matchEntcoreApp'];
  matchEntcoreWidget: EntModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['matchEntcoreWidget'];
  hasRight: EntModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>['hasRight'];

  constructor(config: EntModuleConfig<Name, Screens, Modals, ReduxState, ReduxAction, Entries, Scope>) {
    super(config);
    this.matchEntcoreApp = config.matchEntcoreApp;
    this.matchEntcoreWidget = config.matchEntcoreWidget;
    this.hasRight = config.hasRight;
  }
}
