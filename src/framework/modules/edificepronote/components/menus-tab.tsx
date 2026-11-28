import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { CaptionBoldText, CaptionText, SmallText } from '~/framework/components/text';
import { useWeekQuery } from '~/framework/modules/edificepronote/hooks/use-week-query';
import type { IntegratedFood, IntegratedMenuDay } from '~/framework/modules/edificepronote/service/types';
import { formatDay } from '~/framework/modules/edificepronote/utils/format';

import { SectionCard } from './section-card';
import { sharedStyles } from './styles';
import { IntegratedEmpty, IntegratedErrorState, IntegratedLoader } from './tab-states';
import { WeekNav } from './week-nav';

const MEALS = ['lunch', 'dinner'] as const;
const COURSE_LABEL_WIDTH = getScaleWidth(104);
const LABEL_DOT_SIZE = getScaleWidth(8);

const styles = StyleSheet.create({
  course: {
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
  },
  courseLabel: {
    width: COURSE_LABEL_WIDTH,
  },
  foods: {
    flex: 1,
    gap: UI_SIZES.spacing.tiny,
  },
  labelDot: {
    borderRadius: LABEL_DOT_SIZE / 2,
    height: LABEL_DOT_SIZE,
    width: LABEL_DOT_SIZE,
  },
  meal: {
    alignItems: 'stretch',
    flexDirection: 'column',
  },
});

const FoodLabel = ({ color, name }: { color: string; name: string }) => {
  const dotStyle = React.useMemo(() => [styles.labelDot, { backgroundColor: color }], [color]);

  return (
    <View style={sharedStyles.wrap}>
      <View style={dotStyle} />
      <CaptionText style={sharedStyles.muted}>{name}</CaptionText>
    </View>
  );
};

const FoodRow = ({ food }: { food: IntegratedFood }) => (
  <View style={sharedStyles.wrap}>
    <SmallText>{food.name}</SmallText>
    {food.labels.map(label => (
      <FoodLabel key={label.name} color={label.color} name={label.name} />
    ))}
  </View>
);

const MenuDayCard = ({ day }: { day: IntegratedMenuDay }) => (
  <SectionCard title={formatDay(day.date)}>
    {MEALS.map(name => {
      const meal = day[name];
      if (!meal) return null;
      return (
        <View key={name} style={[sharedStyles.row, styles.meal]}>
          <CaptionBoldText style={sharedStyles.overline}>{I18n.get(`edificepronote-integrated-menu-${name}`)}</CaptionBoldText>
          {meal.courses.map(course => (
            <View key={course.kind} style={styles.course}>
              <CaptionText style={[sharedStyles.muted, styles.courseLabel]}>
                {I18n.get(`edificepronote-integrated-menu-course-${course.kind}`)}
              </CaptionText>
              <View style={styles.foods}>
                {course.foods.map((food, index) => (
                  <FoodRow key={`${food.name}-${index}`} food={food} />
                ))}
              </View>
            </View>
          ))}
        </View>
      );
    })}
  </SectionCard>
);

export const MenusTab = ({ child }: { child: number }) => {
  const { changeWeek, data, error, isCurrentWeek, isPending, weekNumber } = useWeekQuery('menus', child);
  const days = (data?.days ?? []).filter(({ dinner, lunch }) => lunch || dinner);

  return (
    <View style={sharedStyles.stack}>
      {weekNumber !== undefined ? (
        <WeekNav weekNumber={weekNumber} weekStart={data?.weekStart} isCurrentWeek={isCurrentWeek} onChange={changeWeek} />
      ) : null}
      {isPending ? <IntegratedLoader /> : null}
      {error ? <IntegratedErrorState error={error} /> : null}
      {data && days.length === 0 ? <IntegratedEmpty kind="menus" /> : null}
      {days.map(day => (
        <MenuDayCard key={day.date} day={day} />
      ))}
    </View>
  );
};
