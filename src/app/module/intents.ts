/**
 * Intents of the modules (`intents` of their config): what they open when it is asked from elsewhere.
 */
import type { IAbstractNotification } from '~/framework/util/notifications';
import type { ResourceMedia } from '~/modules/media/types';

import type { ConfigForIntents, IntentRoute, NotificationIntent } from './types';

/** What `runResourceIntents` and `runNotificationIntents` read of a module. */
type ModuleWithIntents = { intents?: ConfigForIntents };

/**
 * The first route given by the intents (`getRoutes`), tried in order. An intent that throws gives no route: the next one is tried.
 * @returns that route, `undefined` if none gives one.
 */
const findRoute = <Intent>(
  intents: readonly Intent[],
  getRoute: (intent: Intent) => IntentRoute | undefined,
): IntentRoute | undefined => {
  for (const intent of intents) {
    try {
      const route = getRoute(intent);
      if (route !== undefined) return route;
    } catch (error) {
      console.error('[Intents] An intent failed, the next one is tried', error);
    }
  }
  return undefined;
};

/**
 * The route that opens a resource, given by the intents of the modules (`intents.resource`) whose `resourceType` is the one of the
 * resource: they are tried in the order of the modules, then of their lists, until one gives a route. The caller opens it
 * (`useOpenMedia`: `push`).
 * @param modules the modules available for the user.
 * @returns the route, `undefined` if no intent is compatible or none gives one.
 */
export const runResourceIntents = (modules: readonly ModuleWithIntents[], resource: ResourceMedia): IntentRoute | undefined =>
  findRoute(
    modules.flatMap(module => module.intents?.resource ?? []).filter(intent => intent.resourceType === resource.resourceType),
    intent => intent.getRoutes(resource),
  );

/**
 * The route that opens a notification, given by the intents of the modules (`intents.notification`) whose `type` and `eventType`
 * are the ones of the notification: they are tried in the order of the modules, then of their lists, until one gives a route.
 * The caller opens it: a redirection for a push notification (`push-opening.ts`), a plain `navigate` from the timeline.
 * @param modules the modules available for the user.
 * @returns the route, `undefined` if no intent is compatible or none gives one.
 */
export const runNotificationIntents = (
  modules: readonly ModuleWithIntents[],
  notification: IAbstractNotification,
): IntentRoute | undefined =>
  findRoute(
    modules
      .flatMap(module => module.intents?.notification ?? [])
      .filter(intent => {
        if (intent.type !== notification.type) return false;
        const eventTypes: readonly string[] = typeof intent.eventType === 'string' ? [intent.eventType] : intent.eventType;
        return eventTypes.includes(notification['event-type']);
      }),
    intent => intent.getRoutes(notification),
  );

/**
 * Declares an intent of notification (`intents.notification`) with the `type` and `event-type` of the notification given to its
 * `getRoutes`: the ones it declares. Gives back the intent as is.
 */
export const notificationIntent = <const Type extends string, const EventType extends string>(
  intent: NotificationIntent<Type, EventType>,
): NotificationIntent<Type, EventType> => intent;
