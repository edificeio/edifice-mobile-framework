import * as React from 'react';

import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { I18n } from '~/app/i18n';
import { LoadingIndicator } from '~/framework/components/loading';
import { sessionScreen } from '~/framework/components/screen';
import { IntegratedView } from '~/framework/modules/edificepronote/components/integrated-view';
import { UnavailableState } from '~/framework/modules/edificepronote/components/unavailable-state';
import { IntegratedProfileContext, integratedProfileOf } from '~/framework/modules/edificepronote/hooks/use-integrated-profile';
import { useIntegratedQuery } from '~/framework/modules/edificepronote/hooks/use-integrated-query';
import { errorI18nKey } from '~/framework/modules/edificepronote/service/error';
import { navBarOptions } from '~/framework/navigation/navBar';

import type { EdificePronoteHomeScreen } from './types';

export const computeNavBar = ({ navigation, route }: EdificePronoteHomeScreen.NavigationProps): NativeStackNavigationOptions => ({
  ...navBarOptions({
    navigation,
    route,
    title: I18n.get('edificepronote-integrated-title'),
  }),
});

export default sessionScreen<Readonly<EdificePronoteHomeScreen.AllProps>>(function EdificePronoteHomeScreen({ session }) {
  const { data, error, isPending, refetch } = useIntegratedQuery('status');

  if (isPending) return <LoadingIndicator />;
  if (!data)
    return (
      <UnavailableState messageKey={error ? errorI18nKey(error) : 'edificepronote-integrated-error-generic'} onRetry={refetch} />
    );
  if (!data.enabled) return <UnavailableState messageKey="edificepronote-integrated-disabled" />;

  return (
    <IntegratedProfileContext.Provider value={data.mode === 'demo' ? integratedProfileOf(session.user.type) : undefined}>
      <IntegratedView mode={data.mode} />
    </IntegratedProfileContext.Provider>
  );
});
