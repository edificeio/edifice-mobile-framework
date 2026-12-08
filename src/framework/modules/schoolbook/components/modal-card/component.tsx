import * as React from 'react';
import { Pressable, TouchableOpacity, View } from 'react-native';

import { useNavigation } from '~/app/navigation-new';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { Picture } from '~/framework/components/picture';
import { I18n } from '~/util/i18n';

import styles from './styles';

export interface SchoolbookModalCardProps {
  children: React.ReactNode;
  testID?: string;
}

/**
 * The card of the modals of `schoolbook` (`transparentModal`), as the former `ModalBox` drew it: centered, with a close button. It
 * shrinks to the screen, so that a long content (a list) scrolls inside.
 * Closing it (button or backdrop) leaves the modal: the promise of `navigateAsync` gives `undefined`.
 * Copied from `WorkspaceModalCard` of `workspace`: to share in the framework (see `later.md` of the migration).
 */
export const SchoolbookModalCard = ({ children, testID }: SchoolbookModalCardProps) => {
  const navigation = useNavigation();
  const close = React.useCallback(() => navigation.goBack(), [navigation]);
  return (
    <View style={styles.container} testID={testID}>
      <Pressable style={styles.backdrop} onPress={close} accessibilityLabel={I18n.get('common-close')} />
      <View style={styles.card}>
        {children}
        <View style={styles.closeButton}>
          <TouchableOpacity
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel={I18n.get('common-close')}
            testID={testID ? `${testID}-close` : undefined}>
            <Picture
              type="Svg"
              name="ui-close"
              width={UI_SIZES.dimensions.width.large}
              height={UI_SIZES.dimensions.height.large}
              fill={theme.palette.grey.black}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
