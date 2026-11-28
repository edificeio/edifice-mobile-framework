import * as React from 'react';
import { View } from 'react-native';

import { I18n } from '~/app/i18n';
import { BodyBoldText, CaptionText, SmallBoldText, SmallText } from '~/framework/components/text';
import { useIntegratedQuery } from '~/framework/modules/edificepronote/hooks/use-integrated-query';
import type { IntegratedGrade, IntegratedGrades } from '~/framework/modules/edificepronote/service/types';
import { formatPoints, formatShortDate } from '~/framework/modules/edificepronote/utils/format';
import { gradesBySubject, latestGrades, SubjectGrades } from '~/framework/modules/edificepronote/utils/grades';

import { AverageCard, AverageTrendCard } from './average-cards';
import { GradeItem } from './grade-item';
import { GradeMark } from './grade-mark';
import { PeriodTab } from './period-tab';
import { SectionCard } from './section-card';
import { sharedStyles } from './styles';
import { SubjectEmoji } from './subject-emoji';
import { IntegratedEmpty } from './tab-states';

const LATEST_GRADES = 6;

const RecentGrades = ({ grades }: { grades: IntegratedGrade[] }) => (
  <SectionCard title={I18n.get('edificepronote-integrated-grades-list')}>
    {grades.map(grade => (
      <View key={grade.id} style={sharedStyles.row}>
        <SubjectEmoji subject={grade.subject} />
        <View style={sharedStyles.textColumn}>
          <SmallBoldText numberOfLines={1}>{grade.subject}</SmallBoldText>
          <CaptionText style={sharedStyles.muted} numberOfLines={1}>
            {grade.comment || formatShortDate(grade.date)}
          </CaptionText>
        </View>
        <GradeMark grade={grade} />
      </View>
    ))}
  </SectionCard>
);

const SubjectGradesSection = ({ section: { average, grades, subject } }: { section: SubjectGrades }) => (
  <SectionCard
    title={subject}
    leading={<SubjectEmoji subject={subject} />}
    subtitle={
      average?.classAverage != null
        ? I18n.get('edificepronote-integrated-grades-class', { value: formatPoints(average.classAverage) })
        : undefined
    }
    aside={average?.student != null ? <BodyBoldText>{formatPoints(average.student)}</BodyBoldText> : undefined}>
    {grades.length === 0 ? (
      <View style={sharedStyles.row}>
        <SmallText style={sharedStyles.muted}>{I18n.get('edificepronote-integrated-grades-none')}</SmallText>
      </View>
    ) : null}
    {grades.map(grade => (
      <GradeItem key={grade.id} grade={grade} />
    ))}
  </SectionCard>
);

// The classic layout of the web view; its summary layout is not part of the mobile view.
const GradesOverview = ({ grades }: { grades: IntegratedGrades }) => {
  const hasAverage = grades.overall !== null || grades.classOverall !== null;
  const sections = React.useMemo(() => gradesBySubject(grades.grades, grades.averages), [grades]);

  return (
    <>
      {hasAverage ? <AverageCard overall={grades.overall} classOverall={grades.classOverall} /> : null}
      {grades.grades.length === 0 ? (
        <IntegratedEmpty kind="grades" />
      ) : (
        <>
          <RecentGrades grades={latestGrades(grades.grades, LATEST_GRADES)} />
          <AverageTrendCard grades={grades.grades} />
          {sections.map(section => (
            <SubjectGradesSection key={section.subject} section={section} />
          ))}
        </>
      )}
    </>
  );
};

export const GradesTab = ({ child }: { child: number }) => {
  const [period, setPeriod] = React.useState<string>();
  const { data, error, isPending, latestData } = useIntegratedQuery('grades', { child, period });

  return (
    <PeriodTab data={latestData} period={period} isLoading={isPending} error={error} onPeriodChange={setPeriod}>
      {data ? <GradesOverview grades={data} /> : null}
    </PeriodTab>
  );
};
