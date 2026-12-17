import * as React from 'react';
import { TouchableOpacity, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal, type ScreenPromiseParams, useNavigation, useScreenPromise } from '~/app/navigation-new';
import PrimaryButton from '~/framework/components/buttons/primary';
import { BodyText, HeadingSText, SmallBoldText } from '~/framework/components/text';
import { SchoolbookModalCard } from '~/framework/modules/schoolbook/components/modal-card';
import { I18n } from '~/util/i18n';

import styles from './styles';

/**
 * Asks to confirm the reminder sent to the families that didn't acknowledge a word. Gives `true` to `navigateAsync`, `undefined` if the
 * user cancels or closes it.
 */
const SchoolbookWordReminderModal = ({ route }: StaticScreenProps<ScreenPromiseParams<undefined, true>>) => {
  const navigation = useNavigation();
  const { resolve } = useScreenPromise(route);
  const onCancel = React.useCallback(() => navigation.goBack(), [navigation]);
  const onSend = React.useCallback(() => resolve(true), [resolve]);

  return (
    <SchoolbookModalCard testID="schoolbook-wordreminder">
      <HeadingSText>{I18n.get('schoolbook-wordreport-remindermodal-title')}</HeadingSText>
      <BodyText style={styles.text}>{I18n.get('schoolbook-wordreport-remindermodal-text')}</BodyText>
      <View style={styles.buttons}>
        <TouchableOpacity onPress={onCancel} testID="schoolbook-wordreminder-cancel">
          <SmallBoldText style={styles.cancel}>{I18n.get('common-cancel')}</SmallBoldText>
        </TouchableOpacity>
        <PrimaryButton
          text={I18n.get('common-send')}
          iconRight="pictos-send"
          action={onSend}
          testID="schoolbook-wordreminder-send"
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
    title: I18n.get('schoolbook-wordreport-remindermodal-title'),
  }),
  screen: SchoolbookWordReminderModal,
});
