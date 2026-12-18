import type { ParamListBase, RouteProp, StaticParamList } from '@react-navigation/native';
import type {
  createNativeStackNavigator,
  createNativeStackScreen,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';

import type { AllModulesNavigationParams } from '~/app/module-toolkit';

import type { useRootStackNavigation } from './navigators/root-stack';
import type { createTabStackNavigation } from './navigators/tab-stack';
import type { useTabNavigation } from './navigators/tabs';

/**
 * Type of the root navigator, built from all modules screens and modals.
 * It's the same as the one created in `useModulesNavigation` but it must be known statically for the global navigation types.
 */
type RootStackType = ReturnType<typeof createNativeStackNavigator<AllModulesNavigationParams>>;

declare module '@react-navigation/native' {
  interface RootNavigator extends RootStackType {}
}

/**
 * Component rendered by a screen (or a modal).
 * A static screen only declares the `route` prop (see `StaticScreenProps`): navigation is done through hooks (`useNavigation`).
 * Screens that need the `navigation` prop (dynamic navigation) are rejected on purpose.
 * Name and params are `any` here as they are inferred from the component props at each screen.
 */
export type ScreenComponent = React.ComponentType<{
  route: Omit<RouteProp<ParamListBase>, 'name' | 'params'> & { name: any; params: any };
}>;

export type ScreenConfig<Component extends ScreenComponent> = Parameters<typeof createNativeStackScreen<Component>>[0];
/**
 * What a screen tells the telemetry about itself (read by the module that declares it, never given to the navigator).
 */
export type ScreenTelemetryConfig = {
  /**
   * The screen only hosts another navigation container (an independent one): the screens inside it are tracked by their own
   * container, which also tracks this route, first. So the navigation of the app must not track it.
   */
  delegatesTelemetry?: boolean;
};

export type ScreenOptionsProps = Parameters<Extract<ScreenConfig<ScreenComponent>['options'], Function>>[0];

type TabStackParamList = StaticParamList<ReturnType<typeof createTabStackNavigation>>;
export type StackNavigation = NativeStackNavigationProp<TabStackParamList, keyof TabStackParamList>;

type RootStackParamList = StaticParamList<ReturnType<typeof useRootStackNavigation>>;
export type RootNavigation = NativeStackNavigationProp<RootStackParamList, keyof RootStackParamList>;

type TabsParamList = StaticParamList<ReturnType<typeof useTabNavigation>>;
export type TabNavigation = NativeStackNavigationProp<TabsParamList, keyof TabsParamList>;

/**
 * Key that carries the type of what a screen gives back to `navigateAsync` (see `ScreenPromiseParams`).
 * Type only: no value has this key at runtime, so it is never exported.
 */
declare const screenPromiseBrand: unique symbol;

type ScreenPromiseKeys<Result, Handlers> = {
  // Boxed: the key is optional, and reading the type of an optional key loses (or adds) `undefined`. Boxed, `Result` stays as
  // declared, `undefined` included (a screen that can be cancelled declares `File | undefined`).
  [screenPromiseBrand]?: { handlers: Handlers; result: Result };
} & ([Handlers] extends [never]
  ? {
      /** Set by `navigateAsync`: the promise that `useScreenPromise` settles. */
      screenPromiseId?: string;
    }
  : {
      /**
       * Set by `navigateAsync`: the promise that `useScreenPromise` settles, and the handlers it gives.
       * Required: a screen with handlers can't be opened by a plain `navigate`, which could not give them.
       */
      screenPromiseId: string;
    });

/**
 * Params of a screen (a modal or not) that gives back a result to the screen that opened it with `navigation.navigateAsync`.
 * Declared in the props of the screen: `StaticScreenProps<ScreenPromiseParams<{ source: FileSource }, LocalFile[]>>`.
 * A screen without params is declared with `ScreenPromiseParams<undefined, Result>`.
 *
 * `Handlers`: functions the screen needs from the screen that opens it (an uploader...). Functions can't go in params (they must stay
 * serializable): they are given to `navigateAsync` apart (`navigateAsync(name, params, handlers)`, required as soon as one of them is),
 * and read with `useScreenPromise(route).handlers`. A screen with handlers can only be opened by `navigateAsync`.
 * ```ts
 * StaticScreenProps<ScreenPromiseParams<{ source: FileSource }, LocalFile[], { upload: (file: LocalFile) => Promise<string> }>>
 * ```
 */
export type ScreenPromiseParams<Params extends object | undefined, Result, Handlers extends object = never> = [Handlers] extends [
  never,
]
  ? | ([NonNullable<Params>] extends [never]
        ? ScreenPromiseKeys<Result, Handlers>
        : NonNullable<Params> & ScreenPromiseKeys<Result, Handlers>)
    | Extract<Params, undefined>
  : // Never `undefined`: the id of the promise is required.
    ([NonNullable<Params>] extends [never] ? unknown : NonNullable<Params>) & ScreenPromiseKeys<Result, Handlers>;

/**
 * Whether params are built with `ScreenPromiseParams`.
 * Params that are only `undefined` are ruled out first: their object part is `never`, and `keyof never` holds every key, the brand too.
 */
type HasScreenPromise<Params> = [NonNullable<Params>] extends [never]
  ? false
  : typeof screenPromiseBrand extends keyof NonNullable<Params>
    ? true
    : false;

/** Result declared by params built with `ScreenPromiseParams` (`never` for other params). */
export type ScreenPromiseResult<Params> =
  HasScreenPromise<Params> extends true
    ? NonNullable<Params> extends { [screenPromiseBrand]?: { result: infer Result } }
      ? Result
      : never
    : never;

/** Handlers declared by params built with `ScreenPromiseParams` (`never` when the screen declares none). */
export type ScreenPromiseHandlers<Params> =
  HasScreenPromise<Params> extends true
    ? NonNullable<Params> extends { [screenPromiseBrand]?: { handlers: infer Handlers } }
      ? Handlers
      : never
    : never;

/** Screens and modals that give back a result: the ones `navigateAsync` can open. */
export type ScreenPromiseName = {
  [Name in keyof AllModulesNavigationParams]: HasScreenPromise<AllModulesNavigationParams[Name]> extends true ? Name : never;
}[keyof AllModulesNavigationParams];
