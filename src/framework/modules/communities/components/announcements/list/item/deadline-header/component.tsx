import React from 'react';
import { View } from 'react-native';

import { UI_STYLES } from '~/framework/components/constants';
import { BodyText, SmallText } from '~/framework/components/text';
import DeadlineBadge from '~/framework/modules/communities/components/announcements/list/item/deadline-header/deadline-badge';

import styles from './styles';
import type { DeadlineHeaderProps } from './types';

const DeadlineHeader = ({ colors, dateText, deadline, isCompleted, title, titleTestID }: Readonly<DeadlineHeaderProps>) => (
  <View style={styles.container}>
    <DeadlineBadge colors={colors} deadline={deadline} isCompleted={isCompleted} />
    <View style={UI_STYLES.flex1}>
      <BodyText numberOfLines={1} testID={titleTestID}>
        {title}
      </BodyText>
      <SmallText style={styles.date}>{dateText}</SmallText>
    </View>
  </View>
);

export default DeadlineHeader;
