import React from 'react';
import { View } from 'react-native';

import FlatList from '~/framework/components/list/flat-list';
import { SmallBoldText } from '~/framework/components/text';
import { Resource } from '~/framework/modules/homework-assistance/model';
import { I18n } from '~/util/i18n';

import HomeworkAssistanceResourceListItem from './item';
import styles from './styles';
import { HomeworkAssistanceResourceListProps } from './types';

const renderResource = ({ item }: { item: Resource }) => <HomeworkAssistanceResourceListItem resource={item} />;

const HomeworkAssistanceResourceList: React.FunctionComponent<HomeworkAssistanceResourceListProps> = ({ resources }) => {
  return (
    <View>
      <SmallBoldText style={styles.headingText}>{I18n.get('homeworkassistance-home-resourcelist-heading')}</SmallBoldText>
      <FlatList horizontal data={resources} renderItem={renderResource} contentContainerStyle={styles.listContentContainer} />
    </View>
  );
};

export default HomeworkAssistanceResourceList;
