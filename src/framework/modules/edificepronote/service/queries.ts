import moduleConfig from '~/framework/modules/edificepronote/module-config';
import { sessionApi } from '~/framework/util/transport';

import { IntegratedClient } from './client';
import type {
  IntegratedAccount,
  IntegratedEvaluations,
  IntegratedGrades,
  IntegratedHomeworkList,
  IntegratedMenus,
  IntegratedNews,
  IntegratedNotebook,
  IntegratedQuery,
  IntegratedStatus,
  IntegratedTimetable,
} from './types';

export type IntegratedData = {
  account: IntegratedAccount;
  evaluations: IntegratedEvaluations;
  grades: IntegratedGrades;
  homework: IntegratedHomeworkList;
  menus: IntegratedMenus;
  news: IntegratedNews;
  notebook: IntegratedNotebook;
  status: IntegratedStatus;
  timetable: IntegratedTimetable;
};

export type IntegratedResource = keyof IntegratedData;

const FETCHERS: { [R in IntegratedResource]: (client: IntegratedClient, query: IntegratedQuery) => Promise<IntegratedData[R]> } = {
  account: (client, query) => client.account(query),
  evaluations: (client, query) => client.evaluations(query),
  grades: (client, query) => client.grades(query),
  homework: (client, query) => client.homework(query),
  menus: (client, query) => client.menus(query),
  news: (client, query) => client.news(query),
  notebook: (client, query) => client.notebook(query),
  status: client => client.status(),
  timetable: (client, query) => client.timetable(query),
};

export const integratedClient = () => sessionApi(moduleConfig, IntegratedClient);

export const fetchIntegrated = <R extends IntegratedResource>(resource: R, query: IntegratedQuery): Promise<IntegratedData[R]> =>
  FETCHERS[resource](integratedClient(), query);

// Each profile is its own PRONOTE account: it belongs to every cache key.
export const queryKey = (resource: IntegratedResource, { child, period, profile, week }: IntegratedQuery = {}) =>
  [resource, profile, child, week, period].map(part => part ?? '').join('|');
