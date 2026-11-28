import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { BodyBoldText, CaptionText, SmallBoldText, SmallText } from '~/framework/components/text';
import { useIntegratedQuery } from '~/framework/modules/edificepronote/hooks/use-integrated-query';
import type { IntegratedEvaluation, IntegratedSkill } from '~/framework/modules/edificepronote/service/types';
import { formatDay } from '~/framework/modules/edificepronote/utils/format';
import { subjectColor } from '~/framework/modules/edificepronote/utils/subject-style';

import { PeriodTab } from './period-tab';
import { IntegratedTone, sharedStyles, TONE_COLORS } from './styles';
import { SubjectEmoji } from './subject-emoji';
import { IntegratedEmpty } from './tab-states';

const LEVEL_BOX_SIZE = getScaleWidth(32);

// PRONOTE's default scale; schools with their own letters get a neutral badge.
const SKILL_TONES: Partial<Record<string, IntegratedTone>> = {
  'A': 'success',
  'A+': 'success',
  'B': 'info',
  'C': 'warning',
  'D': 'danger',
  'E': 'danger',
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
  },
  level: {
    alignItems: 'center',
    borderRadius: UI_SIZES.radius.medium,
    height: LEVEL_BOX_SIZE,
    justifyContent: 'center',
    minWidth: LEVEL_BOX_SIZE,
    paddingHorizontal: UI_SIZES.spacing.tiny,
  },
  skill: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
  },
});

const SkillRow = ({ skill }: { skill: IntegratedSkill }) => {
  const tone = SKILL_TONES[skill.abbreviation] ?? 'neutral';
  const levelStyle = React.useMemo(() => [styles.level, { backgroundColor: TONE_COLORS[tone].background }], [tone]);

  return (
    <View style={styles.skill}>
      <View style={levelStyle}>
        <SmallBoldText>{skill.abbreviation}</SmallBoldText>
      </View>
      <View style={sharedStyles.textColumn}>
        <SmallText>{skill.item ?? skill.domain}</SmallText>
        <CaptionText style={sharedStyles.muted}>{skill.item ? `${skill.level} · ${skill.domain}` : skill.level}</CaptionText>
      </View>
    </View>
  );
};

const EvaluationCard = ({ evaluation }: { evaluation: IntegratedEvaluation }) => {
  const description = evaluation.description !== evaluation.name ? evaluation.description : '';
  const subjectStyle = React.useMemo(() => ({ color: subjectColor(evaluation.subject) }), [evaluation.subject]);

  return (
    <View style={[sharedStyles.card, sharedStyles.cardPadded]}>
      <View style={styles.header}>
        <SubjectEmoji subject={evaluation.subject} />
        <View style={sharedStyles.textColumn}>
          <CaptionText style={subjectStyle}>{evaluation.subject}</CaptionText>
          <BodyBoldText accessibilityRole="header">{evaluation.name}</BodyBoldText>
          <CaptionText style={sharedStyles.muted}>
            {[evaluation.teacher, formatDay(evaluation.date)].filter(Boolean).join(' · ')}
          </CaptionText>
        </View>
      </View>
      {description ? <SmallText>{description}</SmallText> : null}
      {evaluation.skills.map(skill => (
        <SkillRow key={skill.id} skill={skill} />
      ))}
    </View>
  );
};

// The classic layout of the web view: one card per evaluation, without the skills summary.
export const EvaluationsTab = ({ child }: { child: number }) => {
  const [period, setPeriod] = React.useState<string>();
  const { data, error, isPending, latestData } = useIntegratedQuery('evaluations', { child, period });

  return (
    <PeriodTab data={latestData} period={period} isLoading={isPending} error={error} onPeriodChange={setPeriod}>
      {data && data.evaluations.length === 0 ? <IntegratedEmpty kind="evaluations" /> : null}
      {data?.evaluations.map(evaluation => (
        <EvaluationCard key={evaluation.id} evaluation={evaluation} />
      ))}
    </PeriodTab>
  );
};
