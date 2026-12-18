import { EntModule } from '~/app/module-toolkit';

import { intents } from './intents';
import reducer from './reducers';
import homeworkCreateScreen from './screens/create';
import homeworkExplorerScreen from './screens/explorer';
import homeworkHomeScreen from './screens/HomeworkInitialScreen';
import homeworkSelectScreen from './screens/HomeworkSelectScreen';
import homeworkTaskDetailsScreen from './screens/HomeworkTaskDetailsScreen';
import homeworkTaskListScreen from './screens/HomeworkTaskListScreen';

// ToDo(homework-migration): the workflow of `timeline` (button « create » of its home, `rights.ts`) is no longer registered:
// `timeline` is not loaded. To take back with the switch of `timeline`, as an entry `create`.

export default new EntModule({
  entries: {
    home: {
      route: 'homework',
      // Shown in the tab bar by the list of the tabs of the level of the theme (`~/app/config/tabs`)
      tab: { iconActive: 'diary-fill', iconInactive: 'diary-outline', testId: 'tabbar-homework' },
    },
  },
  entTrackingName: 'Homeworks',
  fileManager: {
    attachments: {
      allow: ['image'],
      multiple: true,
      sources: ['camera', 'gallery'],
    },
  } as const,
  intents,
  matchEntcoreApp: 'Cahier de texte',
  modals: {
    'homework/create': homeworkCreateScreen,
  },
  name: 'homework',
  redux: { reducer },
  scope: ['homeworks'],
  screens: {
    'homework': homeworkHomeScreen,
    'homework/explorer': homeworkExplorerScreen,
    'homework/select': homeworkSelectScreen,
    'homework/task-details': homeworkTaskDetailsScreen,
    'homework/task-list': homeworkTaskListScreen,
  },
});
