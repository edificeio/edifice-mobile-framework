import * as React from 'react';
import { View } from 'react-native';

import { I18n } from '~/app/i18n';
import { useHomeworkDone } from '~/framework/modules/edificepronote/hooks/use-homework-done';
import { useWeekQuery } from '~/framework/modules/edificepronote/hooks/use-week-query';
import type { IntegratedHomework } from '~/framework/modules/edificepronote/service/types';
import { formatLongDay, groupByDay } from '~/framework/modules/edificepronote/utils/format';
import { formatRelativeDay } from '~/framework/modules/edificepronote/utils/relative-day';

import { HomeworkItem } from './homework-item';
import { IntegratedSegmented } from './integrated-segmented';
import { SectionCard } from './section-card';
import { SoftLabel } from './soft-label';
import { sharedStyles } from './styles';
import { IntegratedEmpty, IntegratedErrorState, IntegratedLoader } from './tab-states';
import { WeekNav } from './week-nav';

type HomeworkFilter = 'all' | 'todo';

const FILTERS: HomeworkFilter[] = ['all', 'todo'];

const byDueDate = (left: IntegratedHomework, right: IntegratedHomework) =>
  new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime();

export const HomeworkTab = ({ child }: { child: number }) => {
  const { changeWeek, data, error, isCurrentWeek, isPending, query, queryKey, weekNumber } = useWeekQuery('homework', child);
  const [filter, setFilter] = React.useState<HomeworkFilter>('all');
  const setHomeworkDone = useHomeworkDone(queryKey, query);
  const filterOptions = React.useMemo(
    () => FILTERS.map(value => ({ label: I18n.get(`edificepronote-integrated-homework-filter-${value}`), value })),
    [],
  );
  const days = React.useMemo(() => {
    const items = [...(data?.items ?? [])].sort(byDueDate);
    return groupByDay(filter === 'todo' ? items.filter(({ done }) => !done) : items, ({ dueDate }) => dueDate);
  }, [data, filter]);
  const hasHomework = (data?.items.length ?? 0) > 0;

  return (
    <View style={sharedStyles.stack}>
      <IntegratedSegmented options={filterOptions} value={filter} onChange={setFilter} />
      {weekNumber !== undefined ? (
        <WeekNav weekNumber={weekNumber} weekStart={data?.weekStart} isCurrentWeek={isCurrentWeek} onChange={changeWeek} />
      ) : null}
      {isPending ? <IntegratedLoader /> : null}
      {error ? <IntegratedErrorState error={error} /> : null}
      {data && !hasHomework ? <IntegratedEmpty kind="homework" /> : null}
      {hasHomework && days.length === 0 ? <IntegratedEmpty kind="todo" /> : null}
      {days.map(day => (
        <SectionCard
          key={day.key}
          title={I18n.get('edificepronote-integrated-homework-due', { day: formatLongDay(day.date) })}
          subtitle={formatRelativeDay(day.date)}
          aside={<SoftLabel tone="neutral" text={String(day.items.length)} />}>
          {day.items.map(homework => (
            <HomeworkItem key={homework.id} homework={homework} onDoneChange={setHomeworkDone} />
          ))}
        </SectionCard>
      ))}
    </View>
  );
};
