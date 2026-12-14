import * as React from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { EmptyContentScreen } from '~/framework/components/empty-screens';

import type { HomeworkAssistanceLoadErrorProps } from './types';

/** Screen shown when the data can't be loaded: pull to load them again. */
const HomeworkAssistanceLoadError = ({ isRefreshing, onRefresh }: HomeworkAssistanceLoadErrorProps) => (
  <ScrollView refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}>
    <EmptyContentScreen />
  </ScrollView>
);

export default HomeworkAssistanceLoadError;
