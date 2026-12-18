import { EntModule } from '~/app/module-toolkit';

import { canSendHomeworkAssistanceRequest } from './model/business';
import homeworkAssistanceHomeScreen from './screens/home';
import homeworkAssistanceRequestScreen from './screens/request';
import reducer from './store';

export default new EntModule({
  entries: {
    home: { route: 'homework-assistance' },
  },
  entTrackingName: 'HomeworkAssistance',
  hasRight: session => canSendHomeworkAssistanceRequest(session.rights.authorizedActions),
  matchEntcoreApp: 'Homework-assistance',
  name: 'homework-assistance',
  redux: { reducer },
  scope: ['homework-assistance'],
  screens: {
    'homework-assistance': homeworkAssistanceHomeScreen,
    'homework-assistance/request': homeworkAssistanceRequestScreen,
  },
});
