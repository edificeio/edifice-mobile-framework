import type { JoinCodeResult } from '~/framework/modules/communities/model';

export interface JoinCodeBottomSheetModalProps {
  onSubmit: (code: string) => Promise<JoinCodeResult>;
}
