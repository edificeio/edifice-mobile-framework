import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { BodyBoldText, CaptionBoldText, CaptionText, SmallBoldText, SmallText } from '~/framework/components/text';
import type { IntegratedLesson } from '~/framework/modules/edificepronote/service/types';
import { formatDuration, formatTime, minutesBetween } from '~/framework/modules/edificepronote/utils/format';
import { subjectColor, subjectTint } from '~/framework/modules/edificepronote/utils/subject-style';
import { lessonTags } from '~/framework/modules/edificepronote/utils/timetable';

import { SoftLabel } from './soft-label';
import { sharedStyles } from './styles';

export const LESSON_TIME_WIDTH = getScaleWidth(52);
const CANCELED_OPACITY = 0.6;

const styles = StyleSheet.create({
  canceled: {
    opacity: CANCELED_OPACITY,
  },
  canceledLabel: {
    color: theme.palette.status.failure.dark,
  },
  canceledSubject: {
    textDecorationLine: 'line-through',
  },
  chip: {
    borderLeftWidth: UI_SIZES.border.normal,
    borderRadius: UI_SIZES.radius.medium,
    flex: 1,
    gap: UI_SIZES.spacing.tinyExtra,
    padding: UI_SIZES.spacing.small,
  },
  container: {
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
  },
  footer: {
    marginTop: UI_SIZES.spacing.tiny,
  },
  time: {
    width: LESSON_TIME_WIDTH,
  },
});

export const LessonItem = ({ lesson }: { lesson: IntegratedLesson }) => {
  const details = [...lesson.rooms, ...lesson.teachers].join(' · ');
  const tags = lessonTags(lesson, I18n.get('edificepronote-integrated-lesson-test'));
  const chipStyle = React.useMemo(
    () => [
      styles.chip,
      { backgroundColor: subjectTint(lesson.subject), borderLeftColor: subjectColor(lesson.subject) },
      lesson.canceled ? styles.canceled : undefined,
    ],
    [lesson.canceled, lesson.subject],
  );

  return (
    <View style={styles.container}>
      <View style={styles.time}>
        <SmallBoldText>{formatTime(lesson.start)}</SmallBoldText>
        <CaptionText style={sharedStyles.muted}>{formatTime(lesson.end)}</CaptionText>
      </View>
      <View style={chipStyle}>
        {lesson.canceled ? (
          <CaptionBoldText style={styles.canceledLabel}>{I18n.get('edificepronote-integrated-lesson-canceled')}</CaptionBoldText>
        ) : null}
        <BodyBoldText style={lesson.canceled ? styles.canceledSubject : undefined}>
          {lesson.subject ?? I18n.get('edificepronote-integrated-lesson-unknown')}
        </BodyBoldText>
        {details ? <SmallText>{details}</SmallText> : null}
        <View style={[sharedStyles.wrap, styles.footer]}>
          {tags.map(tag => (
            <SoftLabel key={tag} tone="neutral" text={tag} />
          ))}
          <CaptionBoldText>{formatDuration(minutesBetween(lesson.start, lesson.end))}</CaptionBoldText>
        </View>
      </View>
    </View>
  );
};
