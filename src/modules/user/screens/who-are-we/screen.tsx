import * as React from 'react';
import { Alert, Platform, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import LottieView from 'lottie-react-native';
import Rate, { AndroidMarket } from 'react-native-rate';

import { defineModal } from '~/app/navigation-new';
import PrimaryButton from '~/framework/components/buttons/primary';
import SecondaryButton from '~/framework/components/buttons/secondary';
import ScrollView from '~/framework/components/scrollView';
import { BodyBoldText, BodyText, HeadingXSText } from '~/framework/components/text';
import AppInfo from '~/framework/util/app-info';
import appConf, { WhoAreWellustrationType, WhoAreWeQuoteType } from '~/framework/util/appConf';
import { Image } from '~/framework/util/media-deprecated';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

import styles from './styles';

const animationSource = require('ASSETS/animations/who-are-we.json');
const imageSource = require('ASSETS/images/who-are-we.png');

const { appleId, discoverUrl, entButton, illustration, quote } = appConf.whoAreWe ?? {};

const UserWhoAreWeScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const renderIllustration = React.useCallback((type?: WhoAreWellustrationType) => {
    switch (type) {
      case WhoAreWellustrationType.Animation:
        return (
          <View style={styles.animationWrapper}>
            <LottieView source={animationSource} autoPlay loop={false} speed={0.8} style={styles.animationView} />
          </View>
        );
      case WhoAreWellustrationType.Image:
        return (
          <View style={styles.imageWrapper}>
            <Image source={imageSource} style={styles.imageView} resizeMode="contain" />
          </View>
        );
      default:
        return null;
    }
  }, []);

  const renderQuote = React.useCallback((component?: WhoAreWeQuoteType) => {
    switch (component) {
      case WhoAreWeQuoteType.HeadingXSText:
        return (
          <>
            <HeadingXSText>{I18n.get('user-whoarewe-quote-text')}</HeadingXSText>
            <HeadingXSText style={styles.quoteAuthor}>{I18n.get('user-whoarewe-quote-author')}</HeadingXSText>
          </>
        );
      case WhoAreWeQuoteType.BodyBoldText:
        return (
          <>
            <BodyBoldText>{I18n.get('user-whoarewe-quote-text')}</BodyBoldText>
            <HeadingXSText style={[styles.quoteAuthor, styles.noMarginBottom]}>
              {I18n.get('user-whoarewe-quote-author')}
            </HeadingXSText>
          </>
        );
      default:
        return null;
    }
  }, []);

  const renderEntButton = React.useCallback(
    (isEntButton?: boolean) => {
      if (isEntButton)
        return <SecondaryButton style={styles.buttonDiscover} text={I18n.get('user-whoarewe-entweb')} url={session.platform.url} />;
      else return null;
    },
    [session.platform.url],
  );

  function rateApp() {
    const options = {
      AppleAppID: appleId,
      GooglePackageName: AppInfo.app.bundleId,
      inAppDelay: 0,
      openAppStoreIfInAppFails: true,
      preferInApp: Platform.OS !== 'android',
      preferredAndroidMarket: AndroidMarket.Google,
    };
    Rate.rate(options, (success, error) => {
      if (error) {
        Alert.alert(I18n.get('user-whoarewe-error-title'), I18n.get('user-whoarewe-error-text'));
        console.error(`WhoAreWeScreen Rate.rate() error: ${error}`);
      }
    });
  }

  return (
    <ScrollView bottomInset>
      {renderIllustration(illustration)}
      <View style={styles.textWrapper}>
        {renderQuote(quote)}
        <BodyText>{I18n.get('user-whoarewe-description', { appName: AppInfo.app.name })}</BodyText>
        <PrimaryButton style={styles.buttonReview} text={I18n.get('user-whoarewe-reviewapp')} action={rateApp} />
        {renderEntButton(entButton)}
        <SecondaryButton style={styles.buttonDiscover} text={I18n.get('user-whoarewe-discoveredifice')} url={discoverUrl} />
      </View>
    </ScrollView>
  );
});
UserWhoAreWeScreen.displayName = 'UserWhoAreWeScreen';

export default defineModal({
  options: () => ({ title: I18n.get('user-whoarewe-title') }),
  screen: UserWhoAreWeScreen,
});
