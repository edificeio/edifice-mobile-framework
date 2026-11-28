import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { UI_SIZES } from '~/framework/components/constants';
import { CaptionBoldText, CaptionText, SmallActionText, SmallText } from '~/framework/components/text';
import type { IntegratedAttachment } from '~/framework/modules/edificepronote/service/types';
import { openUrl } from '~/framework/util/linking';

import { sharedStyles } from './styles';

const styles = StyleSheet.create({
  list: {
    gap: UI_SIZES.spacing.tiny,
  },
});

const AttachmentLink = ({ name, url }: { name: string; url: string }) => {
  const handlePress = React.useCallback(() => openUrl(url), [url]);

  return (
    <TouchableOpacity accessibilityRole="link" onPress={handlePress}>
      <SmallActionText>{name}</SmallActionText>
    </TouchableOpacity>
  );
};

// PRONOTE file URLs belong to the server session: only external links can be opened from here.
export const AttachmentList = ({ attachments }: { attachments: IntegratedAttachment[] }) => (
  <View style={styles.list}>
    <CaptionBoldText style={sharedStyles.overline}>{I18n.get('edificepronote-integrated-attachments')}</CaptionBoldText>
    {attachments.map((attachment, index) =>
      attachment.url ? (
        <AttachmentLink key={`${attachment.name}-${index}`} name={attachment.name} url={attachment.url} />
      ) : (
        <View key={`${attachment.name}-${index}`} style={sharedStyles.wrap}>
          <SmallText>{attachment.name}</SmallText>
          <CaptionText style={sharedStyles.muted}>{I18n.get('edificepronote-integrated-attachments-file')}</CaptionText>
        </View>
      ),
    )}
  </View>
);
