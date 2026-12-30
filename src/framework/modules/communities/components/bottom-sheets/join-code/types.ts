import type { JoinCodeResult } from '~/framework/modules/communities/model';

export interface JoinCodeBottomSheetProps {
  onSubmit: (code: string) => Promise<JoinCodeResult>;
}
