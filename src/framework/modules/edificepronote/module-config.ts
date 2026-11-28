import { AccountType } from '~/framework/modules/auth/model';
import { NavigableModuleConfig } from '~/framework/util/moduleTool';

import type { EdificePronoteStore } from './store';

// PRONOTE staff espaces have no integrated view.
const INTEGRATED_ACCOUNT_TYPES = [AccountType.Student, AccountType.Relative];

export default new NavigableModuleConfig<'edificepronote', EdificePronoteStore>({
  entcoreScope: ['edificepronote'],
  entcoreTrackingName: 'EdificePronote',
  hasRight: ({ matchingApps, session }) => matchingApps.length > 0 && INTEGRATED_ACCOUNT_TYPES.includes(session.user.type),
  matchEntcoreApp: 'EdificePronote',
  name: 'edificepronote',
  storageName: 'edificepronote',
});
