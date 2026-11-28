import * as React from 'react';
import { View } from 'react-native';

import { BodyBoldText, CaptionText } from '~/framework/components/text';
import { useWeekQuery } from '~/framework/modules/edificepronote/hooks/use-week-query';
import { formatDay } from '~/framework/modules/edificepronote/utils/format';
import { formatRelativeDay } from '~/framework/modules/edificepronote/utils/relative-day';
import { defaultDayKey, TimetableDay, timetableDays, withBreaks } from '~/framework/modules/edificepronote/utils/timetable';

import { BreakItem } from './break-item';
import { DayStrip } from './day-strip';
import { LessonItem } from './lesson-item';
import { sharedStyles } from './styles';
import { IntegratedEmpty, IntegratedErrorState, IntegratedLoader } from './tab-states';
import { WeekNav } from './week-nav';

const TimetableDayView = ({ day }: { day: TimetableDay }) => (
  <View style={[sharedStyles.card, sharedStyles.cardPadded]}>
    <View>
      <BodyBoldText accessibilityRole="header">{formatDay(day.date)}</BodyBoldText>
      <CaptionText style={sharedStyles.muted}>{formatRelativeDay(day.date)}</CaptionText>
    </View>
    {day.lessons.length === 0 ? <IntegratedEmpty kind="day" /> : null}
    {withBreaks(day.lessons).map(entry =>
      entry.kind === 'lesson' ? (
        <LessonItem key={entry.lesson.id} lesson={entry.lesson} />
      ) : (
        <BreakItem key={`break-${entry.start}`} start={entry.start} end={entry.end} moment={entry.moment} />
      ),
    )}
  </View>
);

export const TimetableTab = ({ child }: { child: number }) => {
  const { changeWeek, data, error, isCurrentWeek, isPending, weekNumber } = useWeekQuery('timetable', child);
  const [selectedKey, setSelectedKey] = React.useState<string>();
  const days = React.useMemo(() => timetableDays(data?.lessons ?? []), [data]);
  const fallbackKey = defaultDayKey(days);
  const day = days.find(({ key }) => key === selectedKey) ?? days.find(({ key }) => key === fallbackKey);

  const handleWeekChange = React.useCallback(
    (next?: number) => {
      changeWeek(next);
      setSelectedKey(undefined);
    },
    [changeWeek],
  );

  return (
    <View style={sharedStyles.stack}>
      {weekNumber !== undefined ? (
        <WeekNav weekNumber={weekNumber} weekStart={data?.weekStart} isCurrentWeek={isCurrentWeek} onChange={handleWeekChange} />
      ) : null}
      {isPending ? <IntegratedLoader /> : null}
      {error ? <IntegratedErrorState error={error} /> : null}
      {data && !day ? <IntegratedEmpty kind="timetable" /> : null}
      {day ? (
        <>
          <DayStrip days={days} selectedKey={day.key} onSelect={setSelectedKey} />
          <TimetableDayView day={day} />
        </>
      ) : null}
    </View>
  );
};
