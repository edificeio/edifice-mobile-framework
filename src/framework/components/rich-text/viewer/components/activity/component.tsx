import * as React from 'react';
import { View } from 'react-native';

import { NavigationProp, useNavigation } from '@react-navigation/native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import DefaultButton from '~/framework/components/buttons/default';
import { Svg } from '~/framework/components/picture';
import { BodyBoldText, SmallBoldText } from '~/framework/components/text';
import { IModalsNavigationParams, ModalsRouteNames } from '~/framework/navigation/modals';

import ActivityPreviewLoader from './loader';
import { getActivity } from './service';
import styles, { TYPE_ICON_SIZE } from './styles';
import { Activity, ActivityPreviewProps } from './types';

const DEFAULT_ACTIVITY_TYPE_I18N_KEY = 'h5p-activity-type-default';

const ACTIVITY_TYPE_I18N_KEYS: Record<string, string> = {
  'H5P.Chart': 'h5p-activity-type-chart',
  'H5P.CoursePresentation': 'h5p-activity-type-coursepresentation',
  'H5P.Crossword': 'h5p-activity-type-crossword',
  'H5P.Essay': 'h5p-activity-type-essay',
  'H5P.InteractiveVideo': 'h5p-activity-type-interactivevideo',
  'H5P.MultiChoice': 'h5p-activity-type-multichoice',
  'H5P.TrueFalse': 'h5p-activity-type-truefalse',
};

const getActivityTypeI18nKey = (mainLibrary?: string): string =>
  (mainLibrary && ACTIVITY_TYPE_I18N_KEYS[mainLibrary]) || DEFAULT_ACTIVITY_TYPE_I18N_KEY;

const ActivityPreview = ({ activityId, host, surface }: Readonly<ActivityPreviewProps>) => {
  const navigation = useNavigation<NavigationProp<IModalsNavigationParams>>();
  const [activity, setActivity] = React.useState<Activity>();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let isCancelled = false;
    setActivity(undefined);
    setLoading(true);
    getActivity(activityId)
      .then(data => {
        if (!isCancelled) setActivity(data);
      })
      .catch(e => console.error('Error while loading the rich content activity', e))
      .finally(() => {
        if (!isCancelled) setLoading(false);
      });
    return () => {
      isCancelled = true;
    };
  }, [activityId]);

  const onPress = React.useCallback(
    () => navigation.navigate(ModalsRouteNames.H5PViewer, { activityId, host, surface }),
    [activityId, host, navigation, surface],
  );

  return (
    <View style={styles.container} testID="rich-content-activity">
      <View style={styles.header}>
        {loading ? (
          <ActivityPreviewLoader />
        ) : (
          <>
            <View style={styles.typePill}>
              <Svg name="activity" width={TYPE_ICON_SIZE} height={TYPE_ICON_SIZE} fill={theme.palette.apps.orange.regular} />
              <SmallBoldText numberOfLines={1} style={styles.typeText}>
                {I18n.get(getActivityTypeI18nKey(activity?.mainLibrary))}
              </SmallBoldText>
            </View>
            <BodyBoldText numberOfLines={1} style={styles.title}>
              {activity?.title || I18n.get('h5p-activity-title')}
            </BodyBoldText>
          </>
        )}
      </View>
      <View style={styles.body}>
        <DefaultButton
          action={onPress}
          contentColor={theme.palette.grey.white}
          style={styles.startButton}
          testID="rich-content-activity-start"
          text={I18n.get('h5p-activity-start')}
          TextComponent={BodyBoldText}
        />
      </View>
    </View>
  );
};

export default React.memo(ActivityPreview);
