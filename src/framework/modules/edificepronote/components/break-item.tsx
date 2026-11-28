import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { CaptionText } from '~/framework/components/text';
import { formatDuration, minutesBetween } from '~/framework/modules/edificepronote/utils/format';
import type { BreakMoment } from '~/framework/modules/edificepronote/utils/timetable';

import { LESSON_TIME_WIDTH } from './lesson-item';

const BREAK_EMOJIS: Record<BreakMoment, string> = {
  afternoon: '☀️',
  evening: '🌙',
  lunch: '🍽️',
  morning: '🌅',
};

const styles = StyleSheet.create({
  break: {
    backgroundColor: theme.palette.grey.pearl,
    borderRadius: UI_SIZES.radius.medium,
    marginLeft: LESSON_TIME_WIDTH + UI_SIZES.spacing.small,
    paddingHorizontal: UI_SIZES.spacing.small,
    paddingVertical: UI_SIZES.spacing.minor,
  },
  text: {
    color: theme.ui.text.light,
    textAlign: 'center',
  },
});

type BreakItemProps = {
  start: string;
  end: string;
  moment: BreakMoment;
};

export const BreakItem = ({ end, moment, start }: BreakItemProps) => (
  <View style={styles.break}>
    <CaptionText style={styles.text}>
      {`${BREAK_EMOJIS[moment]} ${I18n.get(`edificepronote-integrated-break-${moment}`)} · ${formatDuration(minutesBetween(start, end))}`}
    </CaptionText>
  </View>
);
