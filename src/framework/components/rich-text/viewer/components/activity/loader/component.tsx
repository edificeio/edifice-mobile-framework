import * as React from 'react';
import { View } from 'react-native';

import { Fade, Placeholder, PlaceholderLine } from 'rn-placeholder';

import styles from './styles';

const ActivityPreviewLoader = () => (
  <View style={styles.container}>
    <Placeholder Animation={Fade}>
      <View style={styles.row}>
        <PlaceholderLine noMargin style={styles.typePill} />
        <PlaceholderLine noMargin style={styles.title} />
      </View>
    </Placeholder>
  </View>
);

export default ActivityPreviewLoader;
