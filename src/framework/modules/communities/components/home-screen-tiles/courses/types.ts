import { MembershipRole } from '@edifice.io/community-client-rest-rn';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { CommunitiesNavigationParams } from '~/framework/modules/communities/navigation';

export interface CoursesTileProps {
  communityId: number;
  hasNewContent?: boolean;
  navigation: NativeStackNavigationProp<CommunitiesNavigationParams>;
  onOpenCourse?: () => void;
  platformUrl: string;
  spotlightedCourseId?: string;
  userRole?: MembershipRole;
}
