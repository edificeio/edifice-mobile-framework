import * as React from 'react';
import { TouchableOpacity, ViewStyle } from 'react-native';

import theme from '~/app/theme';
import { Svg } from '~/framework/components/picture';

import styles from './styles';

export type HomeworkAssistanceFeedbackMenuButtonProps = {
  isDisabled?: boolean;
  style?: ViewStyle;
  action?: () => void;
};

const HomeworkAssistanceFeedbackMenuButton: React.FunctionComponent<HomeworkAssistanceFeedbackMenuButtonProps> = ({
  action,
  isDisabled = false,
  style,
}) => {
  return (
    <TouchableOpacity onPress={action} disabled={isDisabled} style={[styles.container, style]}>
      <Svg name="ui-comment-quote" width={24} height={24} fill={theme.palette.grey.white} />
    </TouchableOpacity>
  );
};

export default HomeworkAssistanceFeedbackMenuButton;
