/**
 * Resolution of `Module.HomeRoute` (the home of a module, as the first of its routes: see the class), for the framework only
 * (`getModuleTarget`, the `run…Intents`). Not exported by `~/app/module-toolkit`.
 */
import { Module } from '.';

/** Whether a route is the home of the module (`Module.HomeRoute`). */
export const isHomeRoute = (route: { name: unknown } | undefined): route is { name: typeof Module.HomeRoute; params?: object } =>
  route?.name === Module.HomeRoute;

/**
 * The routes, the first one resolved if it is the home of the module (`Module.HomeRoute`): the screen of its home (`homeRoute`, its
 * `entries.home.route`), with the params given. The other routes are kept as they are.
 * @returns the routes, of the same type: a resolved home is one of the screens of the module.
 */
export const resolveHomeRoute = <Routes extends readonly { name: unknown; params?: object }[]>(
  routes: Routes,
  homeRoute: string,
): Routes => {
  const [first, ...rest] = routes;
  if (!isHomeRoute(first)) return routes;
  const home = first.params === undefined ? { name: homeRoute } : { name: homeRoute, params: first.params };
  return [home, ...rest] as unknown as Routes;
};
