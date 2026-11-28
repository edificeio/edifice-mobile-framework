import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { Svg } from '~/framework/components/picture';
import { CaptionText, SmallBoldText, SmallText } from '~/framework/components/text';
import { useIntegratedQuery } from '~/framework/modules/edificepronote/hooks/use-integrated-query';
import type { IntegratedAbsence, IntegratedNotebook } from '~/framework/modules/edificepronote/service/types';
import {
  formatDay,
  formatDuration,
  formatShortDate,
  formatTime,
  localDayKey,
} from '~/framework/modules/edificepronote/utils/format';
import { missedMinutes, unjustifiedCount } from '~/framework/modules/edificepronote/utils/summary';

import { PeriodTab } from './period-tab';
import { SectionCard } from './section-card';
import { SoftLabel } from './soft-label';
import { StatCard, StatGrid } from './stat-card';
import { sharedStyles, TONE_COLORS } from './styles';
import { IntegratedEmpty } from './tab-states';

const SUMMARY_ICON_BOX_SIZE = getScaleWidth(36);

const styles = StyleSheet.create({
  summary: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  summaryIcon: {
    alignItems: 'center',
    borderRadius: SUMMARY_ICON_BOX_SIZE / 2,
    height: SUMMARY_ICON_BOX_SIZE,
    justifyContent: 'center',
    width: SUMMARY_ICON_BOX_SIZE,
  },
});

const absencePeriod = ({ end, start }: IntegratedAbsence) =>
  localDayKey(start) === localDayKey(end)
    ? `${formatDay(start)} · ${formatTime(start)} – ${formatTime(end)}`
    : `${formatShortDate(start)} → ${formatShortDate(end)}`;

const absenceDetails = (absence: IntegratedAbsence) =>
  absence.missedMinutes > 0
    ? `${absencePeriod(absence)} · ${I18n.get('edificepronote-integrated-notebook-missed-item', {
        duration: formatDuration(absence.missedMinutes),
      })}`
    : absencePeriod(absence);

const reasonOf = (reason: string | null) => reason || I18n.get('edificepronote-integrated-notebook-reason-none');

type NotebookItemProps = {
  title: string;
  details: string;
  justified?: boolean;
};

const NotebookItem = ({ details, justified, title }: NotebookItemProps) => (
  <View style={sharedStyles.row}>
    <View style={sharedStyles.textColumn}>
      <SmallBoldText>{title}</SmallBoldText>
      <CaptionText style={sharedStyles.muted}>{details}</CaptionText>
    </View>
    {justified === false ? <SoftLabel tone="danger" text={I18n.get('edificepronote-integrated-notebook-unjustified')} /> : null}
    {justified === true ? <SoftLabel tone="success" text={I18n.get('edificepronote-integrated-notebook-justified')} /> : null}
  </View>
);

const NotebookSummary = ({ notebook }: { notebook: IntegratedNotebook }) => {
  const unjustified = unjustifiedCount(notebook);
  const unjustifiedMissed = missedMinutes(notebook.absences, { unjustifiedOnly: true });
  const { accent, background } = TONE_COLORS[unjustified ? 'danger' : 'success'];
  const iconStyle = React.useMemo(() => [styles.summaryIcon, { backgroundColor: background }], [background]);

  return (
    <View style={[sharedStyles.card, sharedStyles.cardPadded, styles.summary]}>
      <View style={iconStyle}>
        <Svg
          name={unjustified ? 'ui-alert-triangle' : 'ui-success'}
          fill={accent}
          width={UI_SIZES.elements.icon.small}
          height={UI_SIZES.elements.icon.small}
        />
      </View>
      <View style={sharedStyles.textColumn}>
        <SmallBoldText>
          {unjustified
            ? I18n.get('edificepronote-integrated-notebook-summary-unjustified', { value: unjustified })
            : I18n.get('edificepronote-integrated-notebook-summary-ok')}
        </SmallBoldText>
        {unjustifiedMissed > 0 ? (
          <SmallText>
            {I18n.get('edificepronote-integrated-notebook-summary-missed', { duration: formatDuration(unjustifiedMissed) })}
          </SmallText>
        ) : null}
        {unjustified > 0 ? (
          <CaptionText style={sharedStyles.muted}>{I18n.get('edificepronote-integrated-notebook-summary-hint')}</CaptionText>
        ) : null}
      </View>
    </View>
  );
};

const NotebookOverview = ({ notebook }: { notebook: IntegratedNotebook }) => {
  const { absences, delays, punishments } = notebook;
  const totalMissed = missedMinutes(absences);

  if (!absences.length && !delays.length && !punishments.length) return <IntegratedEmpty kind="notebook" />;

  return (
    <>
      <StatGrid>
        <StatCard
          icon="ui-calendar"
          tone="info"
          label={I18n.get('edificepronote-integrated-notebook-absences')}
          value={String(absences.length)}
          caption={
            totalMissed > 0
              ? I18n.get('edificepronote-integrated-notebook-missed', { duration: formatDuration(totalMissed) })
              : undefined
          }
        />
        <StatCard
          icon="ui-clock"
          tone="warning"
          label={I18n.get('edificepronote-integrated-notebook-delays')}
          value={String(delays.length)}
        />
        <StatCard
          icon="ui-alertCircle"
          tone="danger"
          label={I18n.get('edificepronote-integrated-notebook-punishments')}
          value={String(punishments.length)}
        />
      </StatGrid>
      <NotebookSummary notebook={notebook} />
      {absences.length > 0 ? (
        <SectionCard
          title={I18n.get('edificepronote-integrated-notebook-absences')}
          aside={<SoftLabel tone="neutral" text={String(absences.length)} />}>
          {absences.map(absence => (
            <NotebookItem
              key={absence.id}
              title={reasonOf(absence.reason)}
              details={absenceDetails(absence)}
              justified={absence.justified}
            />
          ))}
        </SectionCard>
      ) : null}
      {delays.length > 0 ? (
        <SectionCard
          title={I18n.get('edificepronote-integrated-notebook-delays')}
          aside={<SoftLabel tone="neutral" text={String(delays.length)} />}>
          {delays.map(delay => (
            <NotebookItem
              key={delay.id}
              title={reasonOf(delay.reason)}
              details={`${formatDay(delay.date)} · ${I18n.get('edificepronote-integrated-notebook-minutes', {
                minutes: delay.minutes,
              })}`}
              justified={delay.justified}
            />
          ))}
        </SectionCard>
      ) : null}
      {punishments.length > 0 ? (
        <SectionCard
          title={I18n.get('edificepronote-integrated-notebook-punishments')}
          aside={<SoftLabel tone="neutral" text={String(punishments.length)} />}>
          {punishments.map(punishment => (
            <NotebookItem
              key={punishment.id}
              title={punishment.title}
              details={[formatDay(punishment.date), punishment.giver, ...punishment.reasons].filter(Boolean).join(' · ')}
            />
          ))}
        </SectionCard>
      ) : null}
    </>
  );
};

export const NotebookTab = ({ child }: { child: number }) => {
  const [period, setPeriod] = React.useState<string>();
  const { data, error, isPending, latestData } = useIntegratedQuery('notebook', { child, period });

  return (
    <PeriodTab data={latestData} period={period} isLoading={isPending} error={error} onPeriodChange={setPeriod}>
      {data ? <NotebookOverview notebook={data} /> : null}
    </PeriodTab>
  );
};
