import type * as React from 'react';

import type { RichContentPaneType } from '~/framework/components/rich-text/viewer/types';

export interface PanePreviewProps {
  children: React.ReactNode;
  type: RichContentPaneType;
}
