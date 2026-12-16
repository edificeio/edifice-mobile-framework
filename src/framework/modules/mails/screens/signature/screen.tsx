import * as React from 'react';
import { View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal, headerAction, headerRightActions, useNavigation } from '~/app/navigation-new';
import { PageView } from '~/framework/components/page';
import ScrollView from '~/framework/components/scrollView';
import { BodyText, CaptionText } from '~/framework/components/text';
import toast from '~/framework/components/toast';
import { Toggle } from '~/framework/components/toggle';
import { ContentLoader } from '~/framework/hooks/loader';
import { mailsService } from '~/framework/modules/mails/service';
import { isServiceMethodAvailable } from '~/framework/modules/mails/util';
import { I18n } from '~/util/i18n';

import styles from './styles';

const MailsSignatureScreen = ({}: StaticScreenProps<undefined>) => {
  const navigation = useNavigation();
  const [useSignature, setUseSignature] = React.useState<boolean>(false);
  const [signature, setSignature] = React.useState<string>('');
  const [initialValue, setInitialValue] = React.useState<boolean>();

  const loadContent = async () => {
    if (!isServiceMethodAvailable(mailsService.signature.get)) return;
    try {
      const data = await mailsService.signature.get();
      const dataJson = data ? JSON.parse(data) : { signature: '', useSignature: false };

      setUseSignature(dataJson.useSignature);
      setSignature(dataJson.signature);
      setInitialValue(dataJson.useSignature);
    } catch (e) {
      console.error(e);
    }
  };

  const onToggleSignature = React.useCallback(async () => {
    setUseSignature(!useSignature);
  }, [useSignature]);

  const onSave = React.useCallback(async () => {
    if (!isServiceMethodAvailable(mailsService.signature.update)) return;
    try {
      await mailsService.signature.update({ signature, useSignature });
      navigation.goBack();
      toast.showSuccess(I18n.get('mails-signature-toastsuccess'));
    } catch (e) {
      console.error(e);
      toast.showError();
    }
  }, [navigation, signature, useSignature]);

  React.useLayoutEffect(() => {
    navigation.setOptions(
      headerRightActions(
        headerAction({
          disabled: initialValue === useSignature,
          icon: { android: 'ui-check', ios: { name: 'checkmark', type: 'sfSymbol' } },
          label: I18n.get('common-save'),
          onPress: onSave,
          testID: 'mails-signature-save',
        }),
      ),
    );
  }, [navigation, onSave, initialValue, signature, useSignature]);

  const renderContent = React.useCallback(() => {
    return (
      <PageView>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.page}>
          <View style={styles.header}>
            <BodyText>{I18n.get('mails-signature-header')}</BodyText>
            <Toggle checked={useSignature} onChange={onToggleSignature} />
          </View>
          <CaptionText style={styles.textContent}>{I18n.get('mails-signature-content')}</CaptionText>
        </ScrollView>
      </PageView>
    );
  }, [onToggleSignature, useSignature]);

  return <ContentLoader loadContent={loadContent} renderContent={renderContent} />;
};

export default defineModal({
  options: () => ({ presentation: 'fullScreenModal', title: I18n.get('mails-signature-title') }),
  screen: MailsSignatureScreen,
});
