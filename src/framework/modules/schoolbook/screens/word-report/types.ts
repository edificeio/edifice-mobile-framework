import type { StaticScreenProps } from '@react-navigation/native';

import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { AuthActiveAccount } from '~/modules/auth/model';

export interface ISchoolbookWordReportScreenDataProps {
  initialLoadingState: AsyncPagedLoadingState;
  session: AuthActiveAccount;
}
export type SchoolbookWordReportScreenNavParams = {
  schoolbookWordId: string;
};
export type SchoolbookWordReportScreenProps = ISchoolbookWordReportScreenDataProps &
  StaticScreenProps<SchoolbookWordReportScreenNavParams>;
