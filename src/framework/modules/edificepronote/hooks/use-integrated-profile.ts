import * as React from 'react';

import { AccountType } from '~/framework/modules/auth/model';
import type { IntegratedProfile } from '~/framework/modules/edificepronote/service/types';

const PROFILE_BY_ACCOUNT_TYPE: Partial<Record<AccountType, IntegratedProfile>> = {
  [AccountType.Relative]: 'parent',
  [AccountType.Student]: 'student',
};

export const integratedProfileOf = (accountType: AccountType) => PROFILE_BY_ACCOUNT_TYPE[accountType];

// Only the demo takes a profile: every user shares its public accounts, one per PRONOTE espace.
export const IntegratedProfileContext = React.createContext<IntegratedProfile | undefined>(undefined);

export const useIntegratedProfile = () => React.useContext(IntegratedProfileContext);
