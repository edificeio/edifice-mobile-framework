import { EntModule } from '~/app/module-toolkit';

import { intents } from './intents';
import schoolbookWordDetailsScreen from './screens/word-details';
import schoolbookWordListScreen from './screens/word-list';
import schoolbookWordRecipientsModal from './screens/word-recipients';
import schoolbookWordReminderModal from './screens/word-reminder';
import schoolbookWordReportScreen from './screens/word-report';

export default new EntModule({
  entries: {
    home: { route: 'schoolbook' },
  },
  entTrackingName: 'SchoolBook',
  intents,
  matchEntcoreApp: 'Schoolbook',
  modals: {
    'schoolbook/word-recipients': schoolbookWordRecipientsModal,
    'schoolbook/word-reminder': schoolbookWordReminderModal,
  },
  name: 'schoolbook',
  scope: ['schoolbook'],
  screens: {
    'schoolbook': schoolbookWordListScreen,
    'schoolbook/word-details': schoolbookWordDetailsScreen,
    'schoolbook/word-report': schoolbookWordReportScreen,
  },
});
