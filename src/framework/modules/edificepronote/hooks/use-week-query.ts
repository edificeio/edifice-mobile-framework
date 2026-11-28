import * as React from 'react';

import { useIntegratedQuery } from './use-integrated-query';

type WeekResource = 'timetable' | 'homework' | 'menus';

export const useWeekQuery = <R extends WeekResource>(resource: R, child: number) => {
  const [week, setWeek] = React.useState<number>();
  const [currentWeek, setCurrentWeek] = React.useState<number>();
  const result = useIntegratedQuery(resource, { child, week });
  const loadedWeek = result.data?.weekNumber;

  // Asked without a week, the server answers with the current one.
  if (week === undefined && loadedWeek !== undefined && loadedWeek !== currentWeek) setCurrentWeek(loadedWeek);

  const changeWeek = React.useCallback((next?: number) => setWeek(next === currentWeek ? undefined : next), [currentWeek]);

  return { ...result, changeWeek, isCurrentWeek: week === undefined, weekNumber: week ?? loadedWeek };
};
