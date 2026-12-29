import * as React from 'react';
import { View } from 'react-native';

import styles from './styles';
import type { NewContentDotProps } from './types';

const NewContentDot = ({ accessibilityLabel, size = 'medium', style, testID }: Readonly<NewContentDotProps>) => (
  <View accessibilityLabel={accessibilityLabel} style={[styles[size], style]} testID={testID} />
);

export default NewContentDot;
