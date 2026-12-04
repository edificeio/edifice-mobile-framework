/**
 * Public API of the splashads, for the other modules.
 */
import React from 'react';

import { useNavigation } from '@react-navigation/native';

import { useSession } from '~/modules/auth/hooks';

import { getTodaySplashadsUrl } from './actions';

/**
 * Opens again the splashads shown today on the platform of the session (« Annonce du jour » in « Mon compte »).
 * @returns the function that opens the modal, or `undefined` if no splashads were shown today (or no session started).
 */
export const useOpenTodaySplashads = () => {
  const session = useSession();
  const navigation = useNavigation();
  const url = session ? getTodaySplashadsUrl(session.platform.name) : undefined;
  return React.useMemo(() => (url ? () => navigation.navigate('splashads', { resourceUri: url }) : undefined), [navigation, url]);
};
