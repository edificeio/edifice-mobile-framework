/**
 * Homework workflow
 */
import { StackActions } from '@react-navigation/native';
import { ThunkDispatch } from 'redux-thunk';

import { getStore } from '~/app/store';
import Toast from '~/framework/components/toast';
// ToDo(homework-migration): code of `timeline`, not loaded: the workflow below is no longer registered (nothing imports this default
// export). To take back with the switch of `timeline`, as an entry `create` of the config of `homework`
import { registerTimelineWorkflow } from '~/framework/modules/timeline/timeline-modules';
import { resourceHasRight } from '~/framework/util/resourceRights';
import { AccountType, AuthActiveAccount } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

import { fetchHomeworkDiaryList } from './actions/diaryList';
import { IHomeworkDiary } from './reducers/diaryList';

export const deleteHomeworkEntryResourceRight = 'fr-wseduc-homeworks-controllers-HomeworksController|deleteEntry';
export const modifyHomeworkEntryResourceRight = 'fr-wseduc-homeworks-controllers-HomeworksController|modifyEntry';

export const viewHomeworkResourceRight = 'fr.wseduc.homeworks.controllers.HomeworksController|view';
export const createHomeworkResourceRight = 'fr.wseduc.homeworks.controllers.HomeworksController|createHomework';

export const hasPermissionManager = (homework: IHomeworkDiary, right: string, session: AuthActiveAccount) => {
  return homework && (homework.owner.userId === session.user.id || resourceHasRight(homework, right, session));
};

export const getHomeworkWorkflowInformation = (session: AuthActiveAccount) => {
  const userType = session?.user.type;
  const isRelativeOrStudent = userType === AccountType.Relative || userType === AccountType.Student;

  return {
    //Todo: replace with resourceRight from backend
    check: isRelativeOrStudent,

    create: session.rights.authorizedActions.some(a => a.name === createHomeworkResourceRight),

    view: session.rights.authorizedActions.some(a => a.name === viewHomeworkResourceRight),
  };
};

export default () =>
  registerTimelineWorkflow((session, navigation) => {
    const wk = getHomeworkWorkflowInformation(session);
    return (
      wk.create && {
        action: async () => {
          try {
            await (getStore().dispatch as ThunkDispatch<any, any, any>)(fetchHomeworkDiaryList());
            const diaryList = getStore().getState().homework?.diaryList?.data;
            const diaryIdsList = Object.getOwnPropertyNames(diaryList);
            const flatDiaryList = diaryIdsList?.map(diaryId => ({
              id: diaryId,
              name: diaryList[diaryId].name,
              owner: diaryList[diaryId].owner,
              shared: diaryList[diaryId].shared,
              thumbnail: diaryList[diaryId].thumbnail,
              title: diaryList[diaryId].title,
            }));
            const diaryListWithCreationRight = flatDiaryList?.filter(diary =>
              hasPermissionManager(diary, modifyHomeworkEntryResourceRight, session),
            );
            const hasOneDiary = diaryListWithCreationRight?.length === 1;

            if (hasOneDiary) {
              navigation.navigate('homework/create', {
                diaryId: diaryListWithCreationRight[0].id,
                navActionOnSuccess: StackActions.pop(),
              });
            } else navigation.navigate('homework/select');
          } catch {
            Toast.showError(I18n.get('homework-rights-error-text'));
          }
        },
        title: I18n.get('homework-resourcename'),
      }
    );
  });
