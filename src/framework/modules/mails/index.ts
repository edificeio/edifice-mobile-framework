import { EntModule } from '~/app/module-toolkit';

import mailsAttachmentsImportModal from './components/attachments/modal-import';
import { intents } from './intents';
import mailsDetailsScreen from './screens/details';
import mailsOriginalContentModal from './screens/details/original-content';
import mailsEditModal from './screens/edit';
import mailsListScreen from './screens/list';
import mailsSignatureModal from './screens/signature';
import { reloadVisibles } from './storage';

export default new EntModule({
  entries: {
    home: {
      route: 'mails',
      tab: { iconActive: 'ui-mails-fill', iconInactive: 'ui-mails', testId: 'tabbar-mails' },
    },
  },
  entTrackingName: 'Conversation',
  fileManager: {
    attachments: {
      allow: ['image', 'video', 'document'],
      multiple: true,
      sources: ['camera', 'gallery', 'documents'],
    },
  } as const,
  // Same rule as before the switch: an app « Messagerie » of the platform (conversation) or of Carbonio
  hasRight: session =>
    session.rights.apps.some(
      app =>
        app.name === 'Messagerie' &&
        (app.address === '/conversation/conversation' || app.address.includes('/auth/carbonio/preauth')),
    ),
  intents,
  matchEntcoreApp: 'Messagerie',
  modals: {
    'mails/attachments-import': mailsAttachmentsImportModal,
    'mails/edit': mailsEditModal,
    'mails/original-content': mailsOriginalContentModal,
    'mails/signature': mailsSignatureModal,
  },
  name: 'mails',
  scope: ['conversation', 'userbook', 'communication'],
  screens: {
    'mails': mailsListScreen,
    'mails/details': mailsDetailsScreen,
  },
  // Not awaited, as before (`callAtLogin`)
  sessionEffect: () => {
    reloadVisibles();
  },
});
