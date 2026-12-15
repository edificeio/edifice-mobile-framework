/**
 * Intents of the modules (`intents` of their config): what they open when it is asked from elsewhere.
 */
import type { IAbstractNotification } from '~/framework/util/notifications';
import type { ResourceMedia } from '~/modules/media/types';

import type { ConfigForIntents, IntentMode, IntentRoutes, IntentUser, NotificationIntent, UserIntentAction } from './types';

/** What the `run…Intents` read of a module: its name (the one of the module whose intent gives the routes) and its intents. */
type ModuleWithIntents = { name: string; intents?: ConfigForIntents };

/** What the `run…Intents` give back: the screens given by an intent, and the module that declares it (where they open). */
export interface IntentResult {
  module: string;
  routes: IntentRoutes;
}

/**
 * The first screens given by the intents (`getRoutes`), tried in the order of the modules, then of their lists. An intent that throws
 * gives no route: the next one is tried.
 * @param getIntents the compatible intents of a module.
 * @returns those screens and their module, `undefined` if no intent gives any.
 */
const findRoutes = <Intent>(
  modules: readonly ModuleWithIntents[],
  getIntents: (intents: ConfigForIntents) => readonly Intent[],
  getRoutes: (intent: Intent) => IntentRoutes | undefined,
): IntentResult | undefined => {
  for (const module of modules) {
    for (const intent of module.intents ? getIntents(module.intents) : []) {
      try {
        const routes = getRoutes(intent);
        if (routes !== undefined) return { module: module.name, routes };
      } catch (error) {
        console.error('[Intents] An intent failed, the next one is tried', error);
      }
    }
  }
  return undefined;
};

/**
 * The screens that open a resource, given by the intents of the modules (`intents.resource`) whose `resourceType` is the one of the
 * resource: they are tried in the order of the modules, then of their lists, until one gives screens. The caller opens them
 * (`useOpenMedia`: pushed above the current screen, mode `'navigate'`).
 * @param modules the modules available for the user.
 * @returns the screens and their module, `undefined` if no intent is compatible or none gives any.
 */
export const runResourceIntents = (
  modules: readonly ModuleWithIntents[],
  resource: ResourceMedia,
  mode: IntentMode,
): IntentResult | undefined =>
  findRoutes(
    modules,
    intents => (intents.resource ?? []).filter(intent => intent.resourceType === resource.resourceType),
    intent => intent.getRoutes(resource, mode),
  );

/**
 * The screens that open a notification, given by the intents of the modules (`intents.notification`) whose `type` and `eventType`
 * are the ones of the notification: they are tried in the order of the modules, then of their lists, until one gives screens.
 * The caller opens them: after the home of the module for a push notification (mode `'redirect'`, `push-opening.ts`), above the
 * current screen from the timeline (mode `'navigate'`).
 * @param modules the modules available for the user.
 * @returns the screens and their module, `undefined` if no intent is compatible or none gives any.
 */
export const runNotificationIntents = (
  modules: readonly ModuleWithIntents[],
  notification: IAbstractNotification,
  mode: IntentMode,
): IntentResult | undefined =>
  findRoutes(
    modules,
    intents =>
      (intents.notification ?? []).filter(intent => {
        if (intent.type !== notification.type) return false;
        const eventTypes: readonly string[] = typeof intent.eventType === 'string' ? [intent.eventType] : intent.eventType;
        return eventTypes.includes(notification['event-type']);
      }),
    intent => intent.getRoutes(notification, mode),
  );

/**
 * The screens that open an url of the platform of the connected account, given by the intents of the modules (`intents.url`): they
 * are all tried, in the order of the modules, then of their lists, until one gives screens. The caller opens them: after the home of
 * the module (mode `'redirect'`, `useUrlOpening`, the url handler of `openUrl`).
 * @param modules the modules available for the user.
 * @param url the url, absolute, of the platform.
 * @returns the screens and their module, `undefined` if no intent gives any.
 */
export const runUrlIntents = (modules: readonly ModuleWithIntents[], url: URL, mode: IntentMode): IntentResult | undefined =>
  findRoutes(
    modules,
    intents => intents.url ?? [],
    intent => intent.getRoutes(url, mode),
  );

/** The intents of a module that do the action with users (`intents.user`). */
const getUserIntents = (intents: ConfigForIntents, action: UserIntentAction) =>
  (intents.user ?? []).filter(intent => intent.action === action);

/**
 * Whether one of the modules does the action with users (`intents.user`), whoever the users are: to show what does it (a button)
 * only then.
 * @param modules the modules available for the user.
 */
export const hasUserIntent = (modules: readonly ModuleWithIntents[], action: UserIntentAction): boolean =>
  modules.some(module => module.intents !== undefined && getUserIntents(module.intents, action).length > 0);

/**
 * The screens that do an action with users (write them a message...), given by the intents of the modules (`intents.user`) of the
 * action: they are tried in the order of the modules, then of their lists, until one gives screens. The caller opens them
 * (`useUserIntent`: pushed in the current tab, mode `'navigate'`).
 * @param modules the modules available for the user.
 * @returns the screens and their module, `undefined` if no intent of the action gives any.
 */
export const runUserIntents = (
  modules: readonly ModuleWithIntents[],
  action: UserIntentAction,
  users: readonly IntentUser[],
  mode: IntentMode,
): IntentResult | undefined =>
  findRoutes(
    modules,
    intents => getUserIntents(intents, action),
    intent => intent.getRoutes(users, mode),
  );

/**
 * Declares an intent of notification (`intents.notification`) with the `type` and `event-type` of the notification given to its
 * `getRoutes`: the ones it declares. Gives back the intent as is.
 */
export const notificationIntent = <const Type extends string, const EventType extends string>(
  intent: NotificationIntent<Type, EventType>,
): NotificationIntent<Type, EventType> => intent;
