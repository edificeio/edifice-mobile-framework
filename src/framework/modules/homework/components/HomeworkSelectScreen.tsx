import * as React from 'react';

import { StackActions } from '@react-navigation/native';
import { ThunkDispatch } from 'redux-thunk';

import { useNavigation } from '~/app/navigation-new';
import { EmptyScreen } from '~/framework/components/empty-screens';
import ResourcePicker from '~/framework/components/explorer/resource-picker';
import { IHomeworkDiary } from '~/framework/modules/homework/reducers/diaryList';
import { getHomeworkWorkflowInformation } from '~/framework/modules/homework/rights';
import type { AuthActiveAccount } from '~/modules/auth/model';
import { useModuleAppDisplay } from '~/modules/myapps/hooks';
import { I18n } from '~/util/i18n';

export interface HomeworkSelectScreenDataProps {
  diaryList: {
    id: string;
    title: string;
    name: string;
    thumbnail: string;
    shared?: ({
      [key: string]: boolean | string | undefined;
    } & {
      [key in 'userId' | 'groupId']: string;
    })[];
  }[];
  didInvalidate?: boolean;
  isFetching?: boolean;
  session?: AuthActiveAccount;
}
export interface HomeworkSelectScreenEventProps {
  onRefresh: () => Promise<void>;
  dispatch: ThunkDispatch<any, any, any>;
}
export type HomeworkSelectScreenProps = HomeworkSelectScreenDataProps & HomeworkSelectScreenEventProps;

function HomeworkSelectScreenComponent(props: HomeworkSelectScreenProps) {
  const appTheme = useModuleAppDisplay('homework');
  const navigation = useNavigation();
  const { diaryList, onRefresh, session } = props;

  const onPressDiary = (diary: IHomeworkDiary) => {
    // ToDo(homework-migration): `homework/create` is a modal of the root stack: `popToTop` there closes the modal but leaves this
    // screen open (before, it went back to the root of the stack of the module). Only reached by the workflow of `timeline`, not
    // registered: to take back with it
    navigation.navigate('homework/create', { diaryId: diary.id, navActionOnSuccess: StackActions.popToTop() });
  };

  const renderEmptyDiaryList = () => {
    const homeworkWorkflowInformation = session && getHomeworkWorkflowInformation(session);
    const hasCreateHomeworkResourceRight = homeworkWorkflowInformation && homeworkWorkflowInformation.create;
    return (
      <EmptyScreen
        svgImage="empty-search"
        title={I18n.get('homework-select-emptyscreen-title')}
        text={I18n.get('homework-select-emptyscreen-text')}
        buttonText={hasCreateHomeworkResourceRight ? I18n.get('homework-select-creatediary') : undefined}
        buttonUrl="/homeworks"
        buttonAction={() => {
          //Trackers.trackEvent('Homework', 'GO TO', 'Create in Browser');
        }}
      />
    );
  };

  return (
    <ResourcePicker
      data={diaryList}
      emptyComponent={renderEmptyDiaryList}
      onRefresh={onRefresh}
      onPressItem={onPressDiary}
      defaultThumbnail={{
        background: appTheme.colors.pale,
        fill: appTheme.colors.regular,
        name: 'homework1D',
      }}
    />
  );
}

export const HomeworkSelectScreen = React.memo(HomeworkSelectScreenComponent);

export default HomeworkSelectScreen;
