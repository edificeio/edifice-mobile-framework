/**
 * Rules of « Aide aux devoirs »: who can send a request, for whom, and when the service can call back.
 */
import type { Moment } from 'moment';

import type { ModuleParameters, RequestIdentity } from '~/framework/modules/homework-assistance/model';
import { AccountType, type AuthActiveAccount, getFlattenedChildren, type UserChild } from '~/modules/auth/model';

/** Workflow right that sends a request of callback. */
export const SEND_REQUEST_RIGHT = 'fr.openent.homeworkAssistance.controller.CallbackController|send';

/** Whether the user can send a request: he has its workflow right (`authorizedActions` of the session). */
export const canSendHomeworkAssistanceRequest = (authorizedActions: readonly { name: string }[]): boolean =>
  authorizedActions.some(action => action.name === SEND_REQUEST_RIGHT);

/**
 * Whether the service calls back at this date and time: an opening day, out of every exclusion (days included), and in the opening
 * hours (bounds included).
 */
export const getIsDateValid = (parameters: ModuleParameters, date: Moment, time: Moment): boolean => {
  const { exclusions, openingDays, openingTime } = parameters.settings;
  if (!date.isValid()) return false;
  // English name of the day, as the keys of `openingDays` (same as `getDayOfTheWeek` of `~/framework/util/date`, that loads React Native)
  const weekday = date.clone().locale('en').format('dddd').toLowerCase() as keyof typeof openingDays;

  if (!openingDays[weekday]) return false;
  for (const exclusion of exclusions) {
    if (date.isSameOrAfter(exclusion.start, 'day') && date.isSameOrBefore(exclusion.end, 'day')) return false;
  }
  if (!time.isBetween(openingTime.start, openingTime.end, undefined, '[]')) return false;
  return true;
};

/** A child the request can be for, in the picker: its full name, its id. */
export type ChildChoice = UserChild & { label: string; value: string };

/** The children a parent can make the request for; `undefined` for any other user (the request is for him). */
export const getChildChoices = (user: AuthActiveAccount['user']): ChildChoice[] | undefined =>
  user.type === AccountType.Relative
    ? getFlattenedChildren(user.children)?.map(child => ({
        label: `${child.firstName} ${child.lastName}`,
        value: child.id,
        ...child,
      }))
    : undefined;

/**
 * Who the request is for: the child, if one is given, else the user. The class and the structure are always the first ones of the
 * user (fiche, backlog 15).
 */
export const getRequestIdentity = (
  user: Pick<AuthActiveAccount['user'], 'classes' | 'firstName' | 'lastName' | 'structures'>,
  child?: Pick<UserChild, 'firstName' | 'lastName'>,
): RequestIdentity => ({
  className: user.classes?.[0] ?? '',
  firstName: child?.firstName ?? user.firstName,
  lastName: child?.lastName ?? user.lastName,
  structureName: user.structures?.[0]?.name ?? '',
});
