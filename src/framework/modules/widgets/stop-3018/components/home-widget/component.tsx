import * as React from 'react';
import { View } from 'react-native';

import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';

import { I18n } from '~/app/i18n';
import { PrimaryButton, SecondaryButton } from '~/framework/components/button';
import { SmallText } from '~/framework/components/text';
import { AuthActiveAccount } from '~/framework/modules/auth/model';
import { WidgetCard } from '~/framework/modules/widgets/components/card';
import { getStop3018Audience, STOP_3018_LINKS } from '~/framework/modules/widgets/stop-3018/model';
import { stop3018RouteNames } from '~/framework/modules/widgets/stop-3018/navigation';
import { openUrl } from '~/framework/util/linking';
import { Image } from '~/framework/util/media-deprecated';

import styles from './styles';

const LOGO = require('ASSETS/images/stop-3018/logo-e-enfance-3018.jpg');

export interface Stop3018WidgetProps {
  session: AuthActiveAccount;
}

export function Stop3018Widget({ session }: Readonly<Stop3018WidgetProps>) {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const audience = getStop3018Audience(session);

  const onLearnMore = React.useCallback(() => navigation.navigate(stop3018RouteNames.home), [navigation]);
  const onQuiz = React.useCallback(() => {
    const url = STOP_3018_LINKS.student.quiz;
    if (url) openUrl(url);
  }, []);

  const isStudent = audience === 'student';

  return (
    <WidgetCard title={I18n.get('widget-stop-3018-title')} onExpand={onLearnMore} expandTestID="stop-3018-widget-open">
      <View style={styles.intro}>
        <Image source={LOGO} style={styles.logo} resizeMode="contain" accessibilityLabel={I18n.get('widget-stop-3018-logo')} />
        <SmallText style={styles.text}>
          {I18n.get(isStudent ? 'widget-stop-3018-student-description' : 'widget-stop-3018-relative-description')}
        </SmallText>
        <SmallText style={styles.text}>
          {I18n.get('widget-stop-3018-service')}
          {'\n'}
          {I18n.get('widget-stop-3018-hours')}
        </SmallText>
      </View>
      <View style={styles.actions}>
        <SecondaryButton
          text={I18n.get('widget-stop-3018-learn-more')}
          onPress={onLearnMore}
          testID="stop-3018-widget-learn-more"
        />
        {isStudent ? (
          <PrimaryButton
            text={I18n.get('widget-stop-3018-quiz')}
            iconRight="ui-externalLink"
            onPress={onQuiz}
            testID="stop-3018-widget-quiz"
          />
        ) : null}
      </View>
    </WidgetCard>
  );
}
