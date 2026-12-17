import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen } from '~/app/navigation-new';
import HomeworkTaskList, { HomeworkTaskListTemplate } from '~/framework/modules/homework/templates/task-list';
import { withSession } from '~/modules/auth/hoc';
import { I18n } from '~/util/i18n';

type HomeworkTaskListScreenNavParams = HomeworkTaskListTemplate.NavParams & { diaryId: string };

/**
 * The tasks of a diary: opened from the explorer of the diaries (several diaries) and from the notifications.
 */
const HomeworkTaskListScreen = withSession<StaticScreenProps<HomeworkTaskListScreenNavParams>>(function ({ route, session }) {
  return <HomeworkTaskList diaryId={route.params.diaryId} session={session} />;
});
HomeworkTaskListScreen.displayName = 'HomeworkTaskListScreen';

export default defineScreen({
  // The title is the one of the diary, set by the template once it is loaded: hidden until then, the name of the module meanwhile
  // (the menu of the native back button shows it)
  options: () => ({ headerTitle: () => '', title: I18n.get('homework-explorer-homeworks') }),
  screen: HomeworkTaskListScreen,
});
