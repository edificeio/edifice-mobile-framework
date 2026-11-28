import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { UI_SIZES } from '~/framework/components/constants';
import { BodyBoldText, CaptionText } from '~/framework/components/text';

import { sharedStyles } from './styles';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
    padding: UI_SIZES.spacing.medium,
  },
});

type SectionCardProps = {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
};

export const SectionCard = ({ aside, children, leading, subtitle, title }: SectionCardProps) => (
  <View style={sharedStyles.card}>
    <View style={styles.header}>
      {leading}
      <View style={sharedStyles.textColumn}>
        <BodyBoldText accessibilityRole="header">{title}</BodyBoldText>
        {subtitle ? <CaptionText style={sharedStyles.muted}>{subtitle}</CaptionText> : null}
      </View>
      {aside}
    </View>
    {children}
  </View>
);
