import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { genericHitSlop, UI_SIZES } from '~/framework/components/constants';
import { Svg, SvgIconName } from '~/framework/components/picture';
import { BodyBoldText, CaptionBoldText, CaptionText } from '~/framework/components/text';
import { formatWeekRange } from '~/framework/modules/edificepronote/utils/format';

import { sharedStyles, TONE_COLORS } from './styles';

const FIRST_WEEK = 1;
const LAST_WEEK = 53;
const ARROW_SIZE = UI_SIZES.elements.icon.xlarge;

const styles = StyleSheet.create({
  arrow: {
    alignItems: 'center',
    backgroundColor: theme.palette.primary.pale,
    borderRadius: ARROW_SIZE / 2,
    height: ARROW_SIZE,
    justifyContent: 'center',
    width: ARROW_SIZE,
  },
  arrowDisabled: {
    backgroundColor: theme.palette.grey.pearl,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
    paddingHorizontal: UI_SIZES.spacing.small,
    paddingVertical: UI_SIZES.spacing.minor,
  },
  current: {
    color: TONE_COLORS.success.accent,
  },
  label: {
    alignItems: 'center',
    flex: 1,
  },
  link: {
    color: theme.palette.primary.regular,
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
    accessibilityState={{ disabled }}
    disabled={disabled}
    hitSlop={genericHitSlop}
    onPress={onPress}
    style={[styles.arrow, disabled ? styles.arrowDisabled : undefined]}>
    <Svg
      name={icon}
      fill={disabled ? theme.palette.grey.stone : theme.palette.primary.regular}
      width={UI_SIZES.elements.icon.xsmall}
      height={UI_SIZES.elements.icon.xsmall}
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
    <View style={[sharedStyles.card, styles.container]}>
      <Arrow
        icon="ui-rafterLeft"
        label={I18n.get('edificepronote-integrated-week-previous')}
        disabled={weekNumber <= FIRST_WEEK}
        onPress={handlePrevious}
      />
      <View style={styles.label}>
        <BodyBoldText>{I18n.get('edificepronote-integrated-week', { week: weekNumber })}</BodyBoldText>
        {weekStart ? <CaptionText style={sharedStyles.muted}>{formatWeekRange(weekStart)}</CaptionText> : null}
        {/* Always one line here, so the card keeps its height from one week to the next. */}
        {isCurrentWeek ? (
          <CaptionBoldText style={styles.current}>{I18n.get('edificepronote-integrated-week-current')}</CaptionBoldText>
        ) : (
          <TouchableOpacity accessibilityRole="button" hitSlop={genericHitSlop} onPress={handleCurrentWeek}>
            <CaptionBoldText style={styles.link}>{I18n.get('edificepronote-integrated-week-back')}</CaptionBoldText>
          </TouchableOpacity>
        )}
      </View>
      <Arrow
        icon="ui-rafterRight"
        label={I18n.get('edificepronote-integrated-week-next')}
        disabled={weekNumber >= LAST_WEEK}
        onPress={handleNext}
      />
    </View>
  );
};
