import * as React from 'react';
import { View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal } from '~/app/navigation-new';
import { HeadingSText, SmallText } from '~/framework/components/text';
import UserList from '~/framework/components/UserList';
import { SchoolbookModalCard } from '~/framework/modules/schoolbook/components/modal-card';
import { I18n } from '~/util/i18n';

import styles from './styles';

export type SchoolbookWordRecipientsParams = {
  students: { id: string; name: string }[];
};

const viewabilityConfig = {
  minimumViewTime: -1,
  viewAreaCoveragePercentThreshold: 0,
  waitForInteraction: false,
};

/** The students a word was sent to (teacher, a word sent to several students). */
const SchoolbookWordRecipientsModal = ({ route }: StaticScreenProps<SchoolbookWordRecipientsParams>) => {
  const listRef = React.useRef<{ flashScrollIndicators: () => void }>(null);

  // Shows that the list scrolls, once it is displayed
  React.useEffect(() => {
    setTimeout(() => listRef.current?.flashScrollIndicators());
  }, []);

  return (
    <SchoolbookModalCard testID="schoolbook-wordrecipients">
      <View style={styles.container}>
        <HeadingSText style={styles.title}>{I18n.get('schoolbook-worddetails-recipientsmodal-title')}</HeadingSText>
        <SmallText style={styles.text}>{I18n.get('schoolbook-worddetails-recipientsmodal-text')}</SmallText>
        <UserList
          ref={listRef}
          data={route.params.students}
          avatarSize={24}
          contentContainerStyle={styles.listContentContainer}
          initialNumToRender={15}
          viewabilityConfig={viewabilityConfig}
          alwaysBounceVertical={false}
          persistentScrollbar
          showsVerticalScrollIndicator
        />
      </View>
    </SchoolbookModalCard>
  );
};

export default defineModal({
  // No header: the title names the screen in the menu of the native back button of a screen above it
  options: () => ({
    animation: 'fade',
    headerShown: false,
    presentation: 'transparentModal',
    title: I18n.get('schoolbook-worddetails-recipientsmodal-title'),
  }),
  screen: SchoolbookWordRecipientsModal,
});
