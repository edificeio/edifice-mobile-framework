import * as React from 'react';

import { I18n } from '~/app/i18n';
import { useIntegratedQuery } from '~/framework/modules/edificepronote/hooks/use-integrated-query';
import { useNow } from '~/framework/modules/edificepronote/hooks/use-now';
import type { IntegratedCapability } from '~/framework/modules/edificepronote/service/types';
import { formatPoints, formatStripDay, formatTime } from '~/framework/modules/edificepronote/utils/format';
import { homeworkToDo, nextLesson, unjustifiedCount } from '~/framework/modules/edificepronote/utils/summary';

import { StatCard, StatGrid } from './stat-card';

const NO_VALUE = '—';

type IntegratedOverviewProps = {
  child: number;
  capabilities: IntegratedCapability[];
};

export const IntegratedOverview = ({ capabilities, child }: IntegratedOverviewProps) => {
  const now = useNow();
  const has = (capability: IntegratedCapability) => capabilities.includes(capability);
  const timetable = useIntegratedQuery('timetable', { child }, has('timetable'));
  const homework = useIntegratedQuery('homework', { child }, has('homework'));
  const grades = useIntegratedQuery('grades', { child }, has('grades'));
  const notebook = useIntegratedQuery('notebook', { child }, has('notebook'));
  const lesson = timetable.data && nextLesson(timetable.data.lessons, now);
  const unjustified = notebook.data ? unjustifiedCount(notebook.data) : null;
  const overall = grades.data?.overall ?? null;
  const classOverall = grades.data?.classOverall ?? null;

  return (
    <StatGrid>
      {has('timetable') ? (
        <StatCard
          icon="ui-clock"
          tone="info"
          label={I18n.get('edificepronote-integrated-stat-next-lesson')}
          isLoading={timetable.isPending}
          value={lesson ? (lesson.subject ?? I18n.get('edificepronote-integrated-lesson-unknown')) : NO_VALUE}
          caption={
            lesson
              ? `${formatStripDay(lesson.start)} · ${formatTime(lesson.start)}`
              : timetable.data && I18n.get('edificepronote-integrated-stat-next-none')
          }
        />
      ) : null}
      {has('homework') ? (
        <StatCard
          icon="ui-checklist"
          tone="warning"
          label={I18n.get('edificepronote-integrated-stat-homework')}
          isLoading={homework.isPending}
          value={homework.data ? String(homeworkToDo(homework.data.items)) : NO_VALUE}
          caption={
            homework.data && I18n.get('edificepronote-integrated-stat-homework-total', { total: homework.data.items.length })
          }
        />
      ) : null}
      {has('grades') ? (
        <StatCard
          icon="ui-star-outline"
          tone="success"
          label={I18n.get('edificepronote-integrated-grades-overall')}
          isLoading={grades.isPending}
          value={overall !== null ? formatPoints(overall) : NO_VALUE}
          caption={
            classOverall !== null
              ? I18n.get('edificepronote-integrated-stat-average-class', { value: formatPoints(classOverall) })
              : undefined
          }
        />
      ) : null}
      {has('notebook') ? (
        <StatCard
          icon="ui-alert-triangle"
          tone={unjustified ? 'danger' : 'neutral'}
          label={I18n.get('edificepronote-integrated-stat-unjustified')}
          isLoading={notebook.isPending}
          value={unjustified !== null ? String(unjustified) : NO_VALUE}
          caption={I18n.get('edificepronote-integrated-stat-unjustified-caption')}
        />
      ) : null}
    </StatGrid>
  );
};
