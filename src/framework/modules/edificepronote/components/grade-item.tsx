import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { Svg } from '~/framework/components/picture';
import { CaptionText, SmallBoldText } from '~/framework/components/text';
import type { IntegratedGrade } from '~/framework/modules/edificepronote/service/types';
import { formatDay, formatPoints } from '~/framework/modules/edificepronote/utils/format';

import { GradeMark } from './grade-mark';
import { SoftLabel } from './soft-label';
import { sharedStyles } from './styles';

const TWENTY = 20;

const styles = StyleSheet.create({
  container: {
    alignItems: 'stretch',
    flexDirection: 'column',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
  },
  stat: {
    flexBasis: '45%',
    flexGrow: 1,
  },
});

const outOfTwenty = (grade: IntegratedGrade) =>
  grade.mark.kind === 'grade' && grade.mark.value !== null && grade.outOf && grade.outOf !== TWENTY
    ? (grade.mark.value * TWENTY) / grade.outOf
    : null;

const GradeDetails = ({ grade }: { grade: IntegratedGrade }) => {
  const stats = (
    [
      ['class', grade.classAverage],
      ['min', grade.min],
      ['max', grade.max],
      ['coefficient', grade.coefficient],
      ['normalized', outOfTwenty(grade)],
    ] as const
  ).flatMap(([key, value]) => (value === null ? [] : [{ key, value }]));

  return (
    <>
      <View style={sharedStyles.wrap}>
        {stats.map(({ key, value }) => (
          <View key={key} style={styles.stat}>
            <CaptionText style={sharedStyles.muted}>{I18n.get(`edificepronote-integrated-grades-detail-${key}`)}</CaptionText>
            <SmallBoldText>{formatPoints(value)}</SmallBoldText>
          </View>
        ))}
      </View>
      {grade.isBonus || grade.isOptional ? (
        <View style={sharedStyles.wrap}>
          {grade.isBonus ? <SoftLabel tone="success" text={I18n.get('edificepronote-integrated-grades-bonus')} /> : null}
          {grade.isOptional ? <SoftLabel tone="info" text={I18n.get('edificepronote-integrated-grades-optional')} /> : null}
        </View>
      ) : null}
    </>
  );
};

export const GradeItem = ({ grade }: { grade: IntegratedGrade }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const handleToggle = React.useCallback(() => setIsOpen(open => !open), []);
  const details = [
    formatDay(grade.date),
    grade.coefficient !== 1 && I18n.get('edificepronote-integrated-grades-coefficient', { value: formatPoints(grade.coefficient) }),
    grade.classAverage !== null && I18n.get('edificepronote-integrated-grades-class', { value: formatPoints(grade.classAverage) }),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={[sharedStyles.row, styles.container]}>
      <TouchableOpacity
        accessibilityHint={I18n.get('edificepronote-integrated-grades-detail-show')}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={handleToggle}
        style={styles.header}>
        <View style={sharedStyles.textColumn}>
          <SmallBoldText>
            {grade.comment || I18n.get('edificepronote-integrated-grades-untitled', { subject: grade.subject })}
          </SmallBoldText>
          <CaptionText style={sharedStyles.muted}>{details}</CaptionText>
        </View>
        <GradeMark grade={grade} />
        <Svg
          name={isOpen ? 'ui-rafterUp' : 'ui-rafterDown'}
          fill={theme.palette.grey.graphite}
          width={UI_SIZES.elements.icon.xsmall}
          height={UI_SIZES.elements.icon.xsmall}
        />
      </TouchableOpacity>
      {isOpen ? <GradeDetails grade={grade} /> : null}
    </View>
  );
};
