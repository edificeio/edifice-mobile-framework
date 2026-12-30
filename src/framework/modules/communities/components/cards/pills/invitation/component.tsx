import * as React from 'react';
import { View } from 'react-native';

import { I18n } from '~/app/i18n';
import { SmallBoldText } from '~/framework/components/text';

import { styles } from './styles';

const CommunityInvitationPill = () => {
  return (
    <View style={styles.badgeContainer}>
      <SmallBoldText style={styles.badgeText}>{I18n.get('communities-badge-new')}</SmallBoldText>
    </View>
  );
};

export default CommunityInvitationPill;
