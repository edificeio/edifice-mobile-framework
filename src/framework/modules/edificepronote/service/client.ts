import { ApiClientOptions, BaseApiClient } from '@edifice.io/community-client-rest-rn';

import type {
  IntegratedAccount,
  IntegratedEvaluations,
  IntegratedGrades,
  IntegratedHomeworkList,
  IntegratedMenus,
  IntegratedNews,
  IntegratedNotebook,
  IntegratedProfileQuery,
  IntegratedQuery,
  IntegratedStatus,
  IntegratedTimetable,
} from './types';

const BASE_PATH = '/api/integrated';

const toQueryParams = (query: IntegratedQuery): URLSearchParams => {
  const params = new URLSearchParams();
  if (query.profile !== undefined) params.append('profile', query.profile);
  if (query.child !== undefined) params.append('child', String(query.child));
  if (query.week !== undefined) params.append('week', String(query.week));
  if (query.period !== undefined) params.append('period', query.period);
  return params;
};

/**
 * Client of the integrated view API: PRONOTE data of a pupil or of a parent's child.
 *
 * Local copy of `IntegratedClient` (edifice-pronote, client/rest/src/clients/integrated.client.ts).
 * TODO: replace it with the one of @edifice.io/edificepronote-client-rest-rn once that package is published.
 */
export class IntegratedClient extends BaseApiClient {
  constructor(options: ApiClientOptions = {}) {
    super(options);
  }

  async status(): Promise<IntegratedStatus> {
    return this.get<IntegratedStatus>(`${BASE_PATH}/status`);
  }

  async account(query: IntegratedProfileQuery = {}): Promise<IntegratedAccount> {
    return this.get<IntegratedAccount>(`${BASE_PATH}/account`, toQueryParams(query));
  }

  async timetable(query: IntegratedQuery = {}): Promise<IntegratedTimetable> {
    return this.get<IntegratedTimetable>(`${BASE_PATH}/timetable`, toQueryParams(query));
  }

  async homework(query: IntegratedQuery = {}): Promise<IntegratedHomeworkList> {
    return this.get<IntegratedHomeworkList>(`${BASE_PATH}/homework`, toQueryParams(query));
  }

  async markHomeworkDone(id: string, query: IntegratedQuery = {}): Promise<void> {
    return this.put<void>(`${BASE_PATH}/homework/${encodeURIComponent(id)}/done`, undefined, toQueryParams(query));
  }

  async markHomeworkToDo(id: string, query: IntegratedQuery = {}): Promise<void> {
    return this.delete(`${BASE_PATH}/homework/${encodeURIComponent(id)}/done`, toQueryParams(query));
  }

  async grades(query: IntegratedQuery = {}): Promise<IntegratedGrades> {
    return this.get<IntegratedGrades>(`${BASE_PATH}/grades`, toQueryParams(query));
  }

  async evaluations(query: IntegratedQuery = {}): Promise<IntegratedEvaluations> {
    return this.get<IntegratedEvaluations>(`${BASE_PATH}/evaluations`, toQueryParams(query));
  }

  async notebook(query: IntegratedQuery = {}): Promise<IntegratedNotebook> {
    return this.get<IntegratedNotebook>(`${BASE_PATH}/notebook`, toQueryParams(query));
  }

  async news(query: IntegratedQuery = {}): Promise<IntegratedNews> {
    return this.get<IntegratedNews>(`${BASE_PATH}/news`, toQueryParams(query));
  }

  async menus(query: IntegratedQuery = {}): Promise<IntegratedMenus> {
    return this.get<IntegratedMenus>(`${BASE_PATH}/menus`, toQueryParams(query));
  }
}
