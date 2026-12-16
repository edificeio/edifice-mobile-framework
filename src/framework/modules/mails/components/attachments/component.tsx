import React from 'react';
import { View, ViewStyle } from 'react-native';

import { BottomSheetModal as RNBottomSheetModal } from '@gorhom/bottom-sheet';

import { useNavigation } from '~/app/navigation-new';
import TertiaryButton from '~/framework/components/buttons/tertiary';
import { UI_SIZES } from '~/framework/components/constants';
import BottomSheetModal from '~/framework/components/modals/bottom-sheet';
import ActionButtonBottomSheetModal from '~/framework/components/modals/bottom-sheet/action-button';
import HeaderBottomSheetModal from '~/framework/components/modals/bottom-sheet/header';
import Separator from '~/framework/components/separator';
import toast from '~/framework/components/toast';
import { FileSource } from '~/framework/util/fileHandler/types';
import { I18n } from '~/util/i18n';

import Attachment from './attachment';
import styles from './styles';
import { AttachmentsProps } from './types';

const MODAL_DISMISS_DELAY = 500;

export default function Attachments(props: AttachmentsProps) {
  const bottomSheetModalRef = React.useRef<RNBottomSheetModal>(null);
  // ToDo(mails-migration): the component opens the modal itself (sheet, backlog 22)
  const navigation = useNavigation();

  const removeAttachment = async attachment => {
    try {
      if (!props.removeAttachmentAction) return;
      await props.removeAttachmentAction(attachment);
    } catch (e) {
      console.error(e);
      toast.showError(I18n.get('attachment-removeerror'));
    }
  };

  const onPressAddAttachments = () => {
    if (!props.draftId) return;
    if (props.onPressAddAttachments) props.onPressAddAttachments();
    bottomSheetModalRef.current?.present();
  };

  const navigateToAttachmentImport = (source: FileSource) => {
    // The sheet only opens with a draft (see `onPressAddAttachments`)
    const { draftId } = props;
    if (!draftId) return;
    bottomSheetModalRef.current?.dismiss();
    setTimeout(() => {
      navigation.navigate('mails/attachments-import', {
        draftId,
        onImportAttachmentsResult: props.onImportAttachmentsResult,
        source,
      });
    }, MODAL_DISMISS_DELAY);
  };

  const handleChoosePics = () => navigateToAttachmentImport('gallery');
  const handleTakePic = () => navigateToAttachmentImport('camera');
  const handleChooseDocs = () => navigateToAttachmentImport('documents');

  const suppContainerStyle: ViewStyle = {
    borderStyle: props.isEditing ? 'dashed' : 'solid',
  };

  const renderBottomSheetMenu = () => {
    return (
      <BottomSheetModal ref={bottomSheetModalRef}>
        <HeaderBottomSheetModal title={I18n.get('attachment-title')} />
        <ActionButtonBottomSheetModal title={I18n.get('pickfile-take')} icon="ui-camera" onPress={handleTakePic} />
        <Separator marginHorizontal={UI_SIZES.spacing.small} marginVertical={UI_SIZES.spacing.minor} />
        <ActionButtonBottomSheetModal title={I18n.get('pickfile-pick')} icon="ui-multimedia" onPress={handleChoosePics} />
        <Separator marginHorizontal={UI_SIZES.spacing.small} marginVertical={UI_SIZES.spacing.minor} />
        <ActionButtonBottomSheetModal title={I18n.get('pickfile-document')} icon="ui-addFile" onPress={handleChooseDocs} />
      </BottomSheetModal>
    );
  };

  return (
    <View style={[styles.container, suppContainerStyle]}>
      {props.attachments && props?.attachments?.length > 0 ? (
        <View style={styles.attachments}>
          {props.attachments.map(attachment => (
            <Attachment
              session={props.session}
              data={attachment}
              isEditing={props.isEditing}
              key={attachment.id}
              removeAttachment={removeAttachment}
            />
          ))}
        </View>
      ) : null}
      {props.isEditing ? (
        <TertiaryButton
          iconLeft="ui-plus"
          text={I18n.get('attachment-attachments')}
          style={styles.button}
          action={onPressAddAttachments}
        />
      ) : null}
      {renderBottomSheetMenu()}
    </View>
  );
}
