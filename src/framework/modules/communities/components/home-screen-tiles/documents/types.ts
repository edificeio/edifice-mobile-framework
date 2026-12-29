import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { CommunitiesNavigationParams } from '~/framework/modules/communities/navigation';

export interface DocumentsTileProps {
  communityId: number;
  hasNewContent?: boolean;
  navigation: NativeStackNavigationProp<CommunitiesNavigationParams>;
}
