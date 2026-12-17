import * as React from 'react';
import { View } from 'react-native';

import { Trans } from 'react-i18next';

import { I18n } from '~/app/i18n';
import { modalScreenOptions } from '~/app/navigation/util';
import { PrimaryButton, SecondaryButton } from '~/framework/components/button';
import ScrollView from '~/framework/components/scrollView';
import { BodyBoldText, BodyText, CaptionText, NestedBoldText, SmallText } from '~/framework/components/text';
import { withSession } from '~/framework/modules/auth/util';
import { getStop3018Audience, STOP_3018_APP_URL, STOP_3018_LINKS } from '~/framework/modules/widgets/stop-3018/model';
import { openUrl } from '~/framework/util/linking';
import { Image } from '~/framework/util/media-deprecated';

import styles from './styles';

const APP_LOGO = require('ASSETS/images/stop-3018/logo-3018.png');

// Tags allowed in the translated messages.
const MESSAGE_COMPONENTS = { b: <NestedBoldText /> };

export const computeNavBar = modalScreenOptions('modal', () => ({ title: I18n.get('widget-stop-3018-title') }));

const openLink = (url?: string) => {
  if (url) openUrl(url);
};

const Stop3018HomeScreen = withSession(({ session }) => {
  const audience = getStop3018Audience(session);

  const isStudent = audience === 'student';
  const links = STOP_3018_LINKS[audience];

  return (
    <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
      <View style={styles.message}>
        <BodyText>
          {isStudent ? (
            <Trans i18nKey="widget-stop-3018-student-modal-message" components={MESSAGE_COMPONENTS} />
          ) : (
            <Trans i18nKey="widget-stop-3018-relative-modal-message" components={MESSAGE_COMPONENTS} />
          )}
        </BodyText>
        <BodyBoldText style={styles.callToAction}>
          {I18n.get(isStudent ? 'widget-stop-3018-student-modal-call-to-action' : 'widget-stop-3018-relative-modal-call-to-action')}
        </BodyBoldText>
      </View>
      <View style={styles.links}>
        <SecondaryButton
          text={I18n.get('widget-stop-3018-modal-harassment')}
          iconRight="ui-externalLink"
          onPress={() => openLink(links.harassment)}
          testID="stop-3018-home-harassment"
        />
        <SecondaryButton
          text={I18n.get(isStudent ? 'widget-stop-3018-student-modal-faq' : 'widget-stop-3018-relative-modal-faq')}
          iconRight="ui-externalLink"
          onPress={() => openLink(links.faq)}
          testID="stop-3018-home-faq"
        />
        {isStudent ? (
          <PrimaryButton
            text={I18n.get('widget-stop-3018-student-modal-quiz')}
            iconRight="ui-externalLink"
            onPress={() => openLink(links.quiz)}
            testID="stop-3018-home-quiz"
          />
        ) : null}
      </View>
      <View style={styles.app}>
        <SmallText style={styles.centered}>{I18n.get('widget-stop-3018-modal-helpline')}</SmallText>
        <SmallText style={styles.centered}>{I18n.get('widget-stop-3018-modal-app')}</SmallText>
        <Image source={APP_LOGO} style={styles.appLogo} accessibilityIgnoresInvertColors />
        {/* On a phone, the web QR code gives way to a direct link to the store. */}
        <SecondaryButton
          text={I18n.get('widget-stop-3018-modal-app-download')}
          iconRight="ui-externalLink"
          onPress={() => openLink(STOP_3018_APP_URL)}
          testID="stop-3018-home-app"
        />
        <CaptionText style={styles.caption}>{I18n.get('widget-stop-3018-modal-operator')}</CaptionText>
      </View>
    </ScrollView>
  );
});

export default Stop3018HomeScreen;
