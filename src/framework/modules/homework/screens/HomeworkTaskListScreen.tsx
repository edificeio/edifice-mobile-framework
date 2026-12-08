import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen } from '~/app/navigation-new';
import HomeworkTaskList, { HomeworkTaskListTemplate } from '~/framework/modules/homework/templates/task-list';
import { withSession } from '~/modules/auth/hoc';

type HomeworkTaskListScreenNavParams = HomeworkTaskListTemplate.NavParams & { diaryId: string };

/**
 * The tasks of a diary: opened from the explorer of the diaries (several diaries) and from the notifications.
 */
const HomeworkTaskListScreen = withSession<StaticScreenProps<HomeworkTaskListScreenNavParams>>(function ({ route, session }) {
  return <HomeworkTaskList diaryId={route.params.diaryId} session={session} />;
});
HomeworkTaskListScreen.displayName = 'HomeworkTaskListScreen';

export default defineScreen({
  // The title is the one of the diary, set by the template once it is loaded
  options: () => ({ headerTitle: () => '' }),
  screen: HomeworkTaskListScreen,
});
