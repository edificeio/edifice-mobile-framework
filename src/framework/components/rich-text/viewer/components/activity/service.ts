import { sessionFetch } from '~/framework/util/transport';

import type { Activity } from './types';

export const getActivity = (activityId: string): Promise<Activity> =>
  sessionFetch.json<Activity>(`/exercices/api/activities/${encodeURIComponent(activityId)}`);
