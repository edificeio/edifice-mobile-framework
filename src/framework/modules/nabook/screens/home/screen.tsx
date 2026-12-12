import * as React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen, useNavigation } from '~/app/navigation-new';
import { PageView } from '~/framework/components/page';
import ErrorScreen from '~/framework/modules/nabook/components/ErrorScreen';
import HomeScreen from '~/framework/modules/nabook/components/HomeScreen';
import OnboardScreen from '~/framework/modules/nabook/components/OnboardScreen';
import WelcomeScreen from '~/framework/modules/nabook/components/WelcomeScreen';
import { NBK_BASE_URL, NBK_COLORS } from '~/framework/modules/nabook/utils/constants';
import { deviceFetch, sessionFetch } from '~/framework/util/transport';
import { refreshOneSessionId } from '~/modules/auth/flows';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

const styles = StyleSheet.create({
  containerLoading: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
});

const NabookHomeScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation();

  const [nbkTk, setNBKTk] = React.useState<any | null>(null);
  const [screen, setScreen] = React.useState<string | null>(null);
  const [msgError, setMsgError] = React.useState<string | null>(null);

  const load = async () => {
    // A refresh that fails (network, expired token) shows the error, like a missing id: else the screen would load forever
    const oneSessionId = await refreshOneSessionId(session).catch(e => {
      console.error('[🛑] Nabook | Screen: Cannot refresh the oneSessionId:', e);
      return undefined;
    });

    if (!session.platform || !oneSessionId?.value) {
      console.error('[🛑] Nabook | Screen: Cannot load token:', oneSessionId, session.platform);
      setMsgError(I18n.get('nabook-error-no-session'));
      setScreen('error');
      return;
    }

    try {
      const r = await sessionFetch.json<{ nabookMobile?: string; nabookUrl?: string }>(`/nabook/conf`);

      const res = await deviceFetch(`${r.nabookMobile || NBK_BASE_URL}/main/edifice/token/session`, {
        body: JSON.stringify({
          origin: session.platform?.url,
        }),
        headers: {
          'Content-Type': 'application/json',
          'Cookie': 'oneSessionId=' + oneSessionId.value,
        },
        method: 'POST',
      });
      const json = await res.json();

      if (!json || json.error) {
        console.error('[🛑] Nabook | Screen: Cannot load token:', json);
        setMsgError(I18n.get(json.msgCode) || I18n.get('nabook-error-unknown'));
        setScreen('error');
        return;
      }

      setNBKTk(json);

      // if (json.created && json.type === 'teacher') setScreen('welcome-teacher');
      // else
      if (json.created && json.type !== 'teacher') setScreen('welcome');
      else setScreen('home');
    } catch (e) {
      console.error('🚀 ~ load ~ e:', e);
      setMsgError(I18n.get('nabook-error-loading'));
      setScreen('error');
    }
  };

  React.useEffect(() => {
    load();
  }, []);

  if (!screen)
    return (
      <PageView gutters="both" showNetworkBar={false} style={{ backgroundColor: NBK_COLORS.darkColor }}>
        <View style={styles.containerLoading}>
          <ActivityIndicator size="large" color={NBK_COLORS.white} />
        </View>
      </PageView>
    );

  if (screen === 'error') return <ErrorScreen msg={msgError} getBack={navigation.goBack} />;

  if (screen === 'welcome') return <WelcomeScreen next={() => setScreen('onboard')} />;

  if (screen === 'onboard') return <OnboardScreen next={() => setScreen('home')} />;

  if (screen === 'home') return <HomeScreen token={nbkTk} />;
});
NabookHomeScreen.displayName = 'NabookHomeScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('nabook-home-title') }),
  screen: NabookHomeScreen,
});
