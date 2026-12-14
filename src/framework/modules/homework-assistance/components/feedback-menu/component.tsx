import * as React from 'react';
import { Pressable, View } from 'react-native';

import IconButton from '~/framework/components/buttons/icon';
import SecondaryButton from '~/framework/components/buttons/secondary';
import { SmallText } from '~/framework/components/text';
import { openUrl } from '~/framework/util/linking';
import { I18n } from '~/util/i18n';

import HomeworkAssistanceFeedbackMenuButton from './button';
import styles from './styles';

export type HomeworkAssistanceFeedbackMenuProps = {
  description: string;
  link: string;
};

const HomeworkAssistanceFeedbackMenu: React.FunctionComponent<HomeworkAssistanceFeedbackMenuProps> = ({ description, link }) => {
  const [isOpen, setOpen] = React.useState(false);

  const openMenu = React.useCallback(() => setOpen(true), []);

  const closeMenu = React.useCallback(() => setOpen(false), []);

  const openForm = React.useCallback(() => openUrl(link), [link]);

  if (!link) return null;

  return isOpen ? (
    <>
      <Pressable style={styles.backdropContainer} onPress={closeMenu} />
      <View style={styles.mainContainer}>
        <HomeworkAssistanceFeedbackMenuButton isDisabled style={styles.buttonContainer} />
        <IconButton icon="ui-close" size={24} action={closeMenu} style={styles.closeButtonContainer} />
        <SmallText numberOfLines={4} style={styles.description}>
          {description}
        </SmallText>
        <SecondaryButton text={I18n.get('homeworkassistance-home-feedbackmenu-action')} action={openForm} />
      </View>
    </>
  ) : (
    <HomeworkAssistanceFeedbackMenuButton action={openMenu} style={styles.floatingButtonContainer} />
  );
};

export default HomeworkAssistanceFeedbackMenu;
