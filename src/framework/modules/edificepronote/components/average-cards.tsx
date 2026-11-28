import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { genericHitSlop, UI_SIZES } from '~/framework/components/constants';
import {
  BodyBoldText,
  BodyText,
  CaptionBoldText,
  CaptionText,
  HeadingLText,
  SmallActionText,
  SmallText,
} from '~/framework/components/text';
import type { IntegratedGrade } from '~/framework/modules/edificepronote/service/types';
import { AVERAGE_MODES, averageHistory, AverageMode } from '~/framework/modules/edificepronote/utils/averages';
import { formatPoints, formatShortDate } from '~/framework/modules/edificepronote/utils/format';

import { AverageChart } from './average-chart';
import { IntegratedSegmented } from './integrated-segmented';
import { SoftLabel } from './soft-label';
import { sharedStyles } from './styles';

const OVERALL_OUT_OF = 20;

const styles = StyleSheet.create({
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: UI_SIZES.spacing.tiny,
  },
  label: {
    alignSelf: 'flex-start',
  },
  value: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: UI_SIZES.spacing.tiny,
  },
});

const AverageValue = ({ value }: { value: number | null }) => (
  <View style={styles.value}>
    <HeadingLText>{value !== null ? formatPoints(value) : '—'}</HeadingLText>
    <BodyText style={sharedStyles.muted}>{`/${OVERALL_OUT_OF}`}</BodyText>
  </View>
);

type AverageCardProps = { overall: number | null; classOverall: number | null };

export const AverageCard = ({ classOverall, overall }: AverageCardProps) => (
  <View style={[sharedStyles.card, sharedStyles.cardPadded]}>
    <CaptionBoldText style={sharedStyles.overline}>{I18n.get('edificepronote-integrated-grades-overall')}</CaptionBoldText>
    <AverageValue value={overall} />
    {classOverall !== null ? (
      <View style={styles.label}>
        <SoftLabel
          tone="info"
          text={I18n.get('edificepronote-integrated-grades-class-overall', { value: formatPoints(classOverall) })}
        />
      </View>
    ) : null}
  </View>
);

export const AverageTrendCard = ({ grades }: { grades: IntegratedGrade[] }) => {
  const [mode, setMode] = React.useState<AverageMode>('subjects');
  const [showsValues, setShowsValues] = React.useState(false);
  const history = React.useMemo(() => averageHistory(grades, mode), [grades, mode]);
  const modeOptions = React.useMemo(
    () => AVERAGE_MODES.map(value => ({ label: I18n.get(`edificepronote-integrated-grades-estimate-mode-${value}`), value })),
    [],
  );
  const toggleValues = React.useCallback(() => setShowsValues(shown => !shown), []);

  if (history.length === 0) return null;

  const current = history[history.length - 1].value;

  return (
    <View style={[sharedStyles.card, sharedStyles.cardPadded]}>
      <View>
        <BodyBoldText accessibilityRole="header">{I18n.get('edificepronote-integrated-grades-estimate-title')}</BodyBoldText>
        <CaptionText style={sharedStyles.muted}>{I18n.get('edificepronote-integrated-grades-estimate-hint')}</CaptionText>
      </View>
      <IntegratedSegmented options={modeOptions} value={mode} onChange={setMode} />
      <AverageValue value={current} />
      {history.length > 1 ? (
        <AverageChart
          points={history}
          label={I18n.get('edificepronote-integrated-grades-estimate-chart', {
            from: formatPoints(history[0].value),
            to: formatPoints(current),
          })}
        />
      ) : null}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: showsValues }}
        hitSlop={genericHitSlop}
        onPress={toggleValues}>
        <SmallActionText>{I18n.get('edificepronote-integrated-grades-estimate-table')}</SmallActionText>
      </TouchableOpacity>
      {showsValues ? (
        <View>
          {history.map(point => (
            <View key={point.date} style={styles.historyRow}>
              <SmallText>{formatShortDate(point.date)}</SmallText>
              <SmallText>{formatPoints(point.value)}</SmallText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};
