import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { genericHitSlop, UI_SIZES } from '~/framework/components/constants';
import { Svg, SvgIconName } from '~/framework/components/picture';
import { CaptionText, SmallActionText, SmallBoldText } from '~/framework/components/text';
import { formatWeekRange } from '~/framework/modules/edificepronote/utils/format';

import { SoftLabel } from './soft-label';
import { sharedStyles } from './styles';

const FIRST_WEEK = 1;
const LAST_WEEK = 53;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: UI_SIZES.spacing.small,
    justifyContent: 'space-between',
  },
  label: {
    alignItems: 'center',
    paddingHorizontal: UI_SIZES.spacing.minor,
  },
  pill: {
    alignItems: 'center',
    borderRadius: UI_SIZES.radius.extraLarge,
    flexDirection: 'row',
    paddingHorizontal: UI_SIZES.spacing.small,
    paddingVertical: UI_SIZES.spacing.minor,
  },
});

type ArrowProps = {
  icon: SvgIconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
};

const Arrow = ({ disabled, icon, label, onPress }: ArrowProps) => (
  <TouchableOpacity
    accessibilityLabel={label}
    accessibilityRole="button"
    disabled={disabled}
    hitSlop={genericHitSlop}
    onPress={onPress}>
    <Svg
      name={icon}
      fill={disabled ? theme.palette.grey.cloudy : theme.palette.grey.black}
      width={UI_SIZES.elements.icon.small}
      height={UI_SIZES.elements.icon.small}
    />
  </TouchableOpacity>
);

type WeekNavProps = {
  weekNumber: number;
  weekStart?: string;
  isCurrentWeek: boolean;
  onChange: (week?: number) => void;
};

export const WeekNav = ({ isCurrentWeek, onChange, weekNumber, weekStart }: WeekNavProps) => {
  const handlePrevious = React.useCallback(() => onChange(weekNumber - 1), [onChange, weekNumber]);
  const handleNext = React.useCallback(() => onChange(weekNumber + 1), [onChange, weekNumber]);
  const handleCurrentWeek = React.useCallback(() => onChange(undefined), [onChange]);

  return (
    <View style={styles.container}>
      <View style={[sharedStyles.card, styles.pill]}>
        <Arrow
          icon="ui-rafterLeft"
          label={I18n.get('edificepronote-integrated-week-previous')}
          disabled={weekNumber <= FIRST_WEEK}
          onPress={handlePrevious}
        />
        <View style={styles.label}>
          <SmallBoldText>{I18n.get('edificepronote-integrated-week', { week: weekNumber })}</SmallBoldText>
          {weekStart ? <CaptionText style={sharedStyles.muted}>{formatWeekRange(weekStart)}</CaptionText> : null}
        </View>
        <Arrow
          icon="ui-rafterRight"
          label={I18n.get('edificepronote-integrated-week-next')}
          disabled={weekNumber >= LAST_WEEK}
          onPress={handleNext}
        />
      </View>
      {isCurrentWeek ? (
        <SoftLabel tone="success" text={I18n.get('edificepronote-integrated-week-current')} />
      ) : (
        <TouchableOpacity accessibilityRole="button" hitSlop={genericHitSlop} onPress={handleCurrentWeek}>
          <SmallActionText>{I18n.get('edificepronote-integrated-week-back')}</SmallActionText>
        </TouchableOpacity>
      )}
    </View>
  );
};
