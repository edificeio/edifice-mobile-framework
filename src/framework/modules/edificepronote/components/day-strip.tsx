import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { BodyBoldText, CaptionText } from '~/framework/components/text';
import { formatDayNumber, formatShortWeekday, formatStripDay, localDayKey } from '~/framework/modules/edificepronote/utils/format';
import type { TimetableDay } from '~/framework/modules/edificepronote/utils/timetable';

import { sharedStyles } from './styles';

const styles = StyleSheet.create({
  day: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: UI_SIZES.radius.medium,
    borderWidth: UI_SIZES.border.thin,
    flex: 1,
    paddingVertical: UI_SIZES.spacing.minor,
  },
  selected: {
    backgroundColor: theme.palette.primary.pale,
  },
  strip: {
    flexDirection: 'row',
    gap: UI_SIZES.spacing.tiny,
    padding: UI_SIZES.spacing.tiny,
  },
  today: {
    borderColor: theme.palette.primary.regular,
  },
  withoutLessons: {
    color: theme.palette.grey.stone,
  },
});

type DayButtonProps = {
  day: TimetableDay;
  isSelected: boolean;
  isToday: boolean;
  onSelect: (key: string) => void;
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
      style={[styles.day, isSelected ? styles.selected : undefined, isToday ? styles.today : undefined]}>
      <CaptionText style={sharedStyles.muted}>{formatShortWeekday(day.date)}</CaptionText>
      <BodyBoldText style={hasLessons ? undefined : styles.withoutLessons}>{formatDayNumber(day.date)}</BodyBoldText>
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
