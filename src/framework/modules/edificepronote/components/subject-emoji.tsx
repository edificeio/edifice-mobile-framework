import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { BodyText } from '~/framework/components/text';
import { subjectEmoji, subjectTint } from '~/framework/modules/edificepronote/utils/subject-style';

const EMOJI_BOX_SIZE = getScaleWidth(36);

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    borderRadius: UI_SIZES.radius.medium,
    height: EMOJI_BOX_SIZE,
    justifyContent: 'center',
    width: EMOJI_BOX_SIZE,
  },
});

export const SubjectEmoji = ({ subject }: { subject: string | null }) => {
  const boxStyle = React.useMemo(() => [styles.box, { backgroundColor: subjectTint(subject) }], [subject]);

  return (
    <View style={boxStyle} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <BodyText>{subjectEmoji(subject)}</BodyText>
    </View>
  );
};
