import * as React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import theme from '~/app/theme';
import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { Svg, SvgIconName } from '~/framework/components/picture';
import { BodyBoldText, CaptionText } from '~/framework/components/text';

import { IntegratedTone, sharedStyles, TONE_COLORS } from './styles';

const ICON_BOX_SIZE = getScaleWidth(36);

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexBasis: '45%',
    flexDirection: 'row',
    flexGrow: 1,
    gap: UI_SIZES.spacing.small,
    padding: UI_SIZES.spacing.small,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: UI_SIZES.spacing.small,
  },
  iconBox: {
    alignItems: 'center',
    borderRadius: ICON_BOX_SIZE / 2,
    height: ICON_BOX_SIZE,
    justifyContent: 'center',
    width: ICON_BOX_SIZE,
  },
  loader: {
    alignSelf: 'flex-start',
  },
});

type StatCardProps = {
  icon: SvgIconName;
  tone: IntegratedTone;
  label: string;
  value: string;
  caption?: string;
  isLoading?: boolean;
};

export const StatGrid = ({ children }: { children: React.ReactNode }) => <View style={styles.grid}>{children}</View>;

export const StatCard = ({ caption, icon, isLoading = false, label, tone, value }: StatCardProps) => {
  const { accent, background } = TONE_COLORS[tone];
  const iconBoxStyle = React.useMemo(() => [styles.iconBox, { backgroundColor: background }], [background]);

  return (
    <View
      style={[sharedStyles.card, styles.card]}
      accessible
      accessibilityLabel={[label, value, caption].filter(Boolean).join(', ')}>
      <View style={iconBoxStyle}>
        <Svg name={icon} fill={accent} width={UI_SIZES.elements.icon.small} height={UI_SIZES.elements.icon.small} />
      </View>
      <View style={sharedStyles.textColumn}>
        <CaptionText style={sharedStyles.muted} numberOfLines={1}>
          {label}
        </CaptionText>
        {isLoading ? (
          <ActivityIndicator size="small" color={theme.palette.primary.regular} style={styles.loader} />
        ) : (
          <>
            <BodyBoldText numberOfLines={1}>{value}</BodyBoldText>
            {caption ? (
              <CaptionText style={sharedStyles.muted} numberOfLines={1}>
                {caption}
              </CaptionText>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
};
