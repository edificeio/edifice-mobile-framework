import * as React from 'react';
import { View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import Pill from '~/framework/components/pill';

import styles from './styles';
import type { PinnedPillProps } from './types';

const PinnedPill = ({ style }: Readonly<PinnedPillProps>) => (
  <View style={[styles.container, style]}>
    <Pill
      color={theme.palette.complementary.purple.pale}
      icon="ui-pin"
      size="normal"
      text={I18n.get('blog-postlist-pinned')}
      textColor={theme.palette.complementary.purple.regular}
    />
  </View>
);

export default React.memo(PinnedPill);
