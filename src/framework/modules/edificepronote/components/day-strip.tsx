import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { BodyBoldText, CaptionText } from '~/framework/components/text';
import { formatDayNumber, formatShortWeekday, formatStripDay, localDayKey } from '~/framework/modules/edificepronote/utils/format';
import type { TimetableDay } from '~/framework/modules/edificepronote/utils/timetable';

import { sharedStyles } from './styles';

const BUBBLE_SIZE = UI_SIZES.elements.icon.xlarge;
const DOT_SIZE = UI_SIZES.spacing.tiny;

const styles = StyleSheet.create({
  bubble: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: BUBBLE_SIZE / 2,
    borderWidth: UI_SIZES.border.small,
    height: BUBBLE_SIZE,
    justifyContent: 'center',
    width: BUBBLE_SIZE,
  },
  bubbleSelected: {
    backgroundColor: theme.palette.primary.regular,
    borderColor: theme.palette.primary.regular,
  },
  bubbleToday: {
    borderColor: theme.palette.primary.regular,
  },
  day: {
    alignItems: 'center',
    flex: 1,
    gap: UI_SIZES.spacing.tiny,
  },
  dot: {
    backgroundColor: theme.palette.primary.regular,
    borderRadius: DOT_SIZE / 2,
    height: DOT_SIZE,
    width: DOT_SIZE,
  },
  dotHidden: {
    backgroundColor: 'transparent',
  },
  numberEmpty: {
    color: theme.palette.grey.stone,
  },
  numberSelected: {
    color: theme.ui.text.inverse,
  },
  numberToday: {
    color: theme.palette.primary.regular,
  },
  strip: {
    flexDirection: 'row',
    paddingHorizontal: UI_SIZES.spacing.tiny,
    paddingVertical: UI_SIZES.spacing.small,
  },
  weekdaySelected: {
    color: theme.palette.primary.regular,
  },
});

type DayButtonProps = {
  day: TimetableDay;
  isSelected: boolean;
  isToday: boolean;
  onSelect: (key: string) => void;
};

const numberStyle = ({ hasLessons, isSelected, isToday }: { hasLessons: boolean; isSelected: boolean; isToday: boolean }) => {
  if (isSelected) return styles.numberSelected;
  if (isToday) return styles.numberToday;
  return hasLessons ? undefined : styles.numberEmpty;
};

const DayButton = ({ day, isSelected, isToday, onSelect }: DayButtonProps) => {
  const hasLessons = day.lessons.length > 0;
  const label = hasLessons
    ? formatStripDay(day.date)
    : `${formatStripDay(day.date)}, ${I18n.get('edificepronote-integrated-day-none')}`;
  const handlePress = React.useCallback(() => onSelect(day.key), [day.key, onSelect]);

  return (
    <TouchableOpacity
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={handlePress}
      style={styles.day}>
      <CaptionText style={isSelected ? styles.weekdaySelected : sharedStyles.muted}>{formatShortWeekday(day.date)}</CaptionText>
      <View style={[styles.bubble, isToday ? styles.bubbleToday : undefined, isSelected ? styles.bubbleSelected : undefined]}>
        <BodyBoldText style={numberStyle({ hasLessons, isSelected, isToday })}>{formatDayNumber(day.date)}</BodyBoldText>
      </View>
      <View style={[styles.dot, hasLessons ? undefined : styles.dotHidden]} />
    </TouchableOpacity>
  );
};

type DayStripProps = {
  days: TimetableDay[];
  selectedKey: string;
  onSelect: (key: string) => void;
};

export const DayStrip = ({ days, onSelect, selectedKey }: DayStripProps) => {
  const today = localDayKey(new Date());

  return (
    <View style={[sharedStyles.card, styles.strip]}>
      {days.map(day => (
        <DayButton key={day.key} day={day} isSelected={day.key === selectedKey} isToday={day.key === today} onSelect={onSelect} />
      ))}
    </View>
  );
};
