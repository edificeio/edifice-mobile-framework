import * as React from 'react';

import theme from '~/app/theme';
import Pill from '~/framework/components/pill';

import { IntegratedTone, TONE_COLORS } from './styles';

type SoftLabelProps = {
  tone: IntegratedTone;
  text: string;
};

export const SoftLabel = ({ text, tone }: SoftLabelProps) => (
  <Pill bold color={TONE_COLORS[tone].background} text={text} textColor={theme.ui.text.regular} />
);
