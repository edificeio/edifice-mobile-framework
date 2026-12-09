import * as React from 'react';
import { TouchableOpacity, View } from 'react-native';

import { NavigationProp, useNavigation } from '@react-navigation/native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { Svg } from '~/framework/components/picture';
import { BodyBoldText, SmallText } from '~/framework/components/text';
import { IModalsNavigationParams, ModalsRouteNames } from '~/framework/navigation/modals';

import styles, { ACTIVITY_ICON_SIZE } from './styles';
import { ActivityPreviewProps } from './types';

/**
 * Card of an activity of the Exercices service. No preview of the activity: the card opens the player,
 * which loads the embed page of the platform with the session.
 */
const ActivityPreview = ({ activityId, host, surface }: Readonly<ActivityPreviewProps>) => {
  const navigation = useNavigation<NavigationProp<IModalsNavigationParams>>();
  const title = I18n.get('h5p-activity-title');
  const start = I18n.get('h5p-activity-start');
  const onPress = React.useCallback(
    () => navigation.navigate(ModalsRouteNames.H5PViewer, { activityId, host, surface }),
    [activityId, host, navigation, surface],
  );

  return (
    <TouchableOpacity
      accessibilityLabel={`${title}, ${start}`}
      accessibilityRole="button"
      style={styles.container}
      onPress={onPress}
      testID="rich-content-activity">
      <Svg name="ui-play" width={ACTIVITY_ICON_SIZE} height={ACTIVITY_ICON_SIZE} fill={theme.palette.primary.regular} />
      <View style={styles.texts}>
        <BodyBoldText>{title}</BodyBoldText>
        <SmallText style={styles.start}>{start}</SmallText>
      </View>
    </TouchableOpacity>
  );
};

export default React.memo(ActivityPreview);
