import * as React from 'react';
import { View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal } from '~/app/navigation-new';
import theme from '~/app/theme';
import { ButtonLineGroup, LineButton } from '~/framework/components/buttons/line';
import { UI_SIZES } from '~/framework/components/constants';
import { PageView } from '~/framework/components/page';
import { Svg } from '~/framework/components/picture';
import ScrollView from '~/framework/components/scrollView';
import { HeadingXSText } from '~/framework/components/text';
import { isEmpty } from '~/framework/util/object';
import type { UserStructureWithClasses } from '~/modules/auth/model';
import { I18n } from '~/util/i18n';

import styles from './styles';

const UserStructuresScreen = ({ route }: StaticScreenProps<{ structures: UserStructureWithClasses[] }>) => {
  return (
    <PageView style={styles.page}>
      <ScrollView bounces={false}>
        {route.params.structures.map(structure => (
          <View style={styles.section} key={structure.id}>
            <View style={styles.title}>
              <Svg
                name="ui-school"
                width={UI_SIZES.elements.icon.default}
                height={UI_SIZES.elements.icon.default}
                fill={theme.palette.grey.black}
                style={styles.titleIcon}
              />
              <HeadingXSText>{structure.name}</HeadingXSText>
            </View>
            <ButtonLineGroup>
              {!isEmpty(structure.classes) ? (
                structure.classes.map(className => <LineButton icon="ui-class" title={className} key={className} />)
              ) : (
                <LineButton icon="ui-class" title={I18n.get('user-profile-classEmpty')} />
              )}
            </ButtonLineGroup>
          </View>
        ))}
      </ScrollView>
    </PageView>
  );
};

export default defineModal({
  options: () => ({ title: I18n.get('user-structures-title') }),
  screen: UserStructuresScreen,
});
