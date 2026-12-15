import * as React from 'react';
import { View } from 'react-native';

import styles from '~/modules/user/components/bottom-round-decoration/styles';
import { BottomRoundDecorationProps } from '~/modules/user/components/bottom-round-decoration/types';

export const BottomRoundDecoration = ({ child, style }: BottomRoundDecorationProps) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.subContainer}>{child}</View>
    </View>
  );
};
