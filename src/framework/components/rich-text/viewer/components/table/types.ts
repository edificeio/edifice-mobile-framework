import type * as React from 'react';

import type { RichContentSegment, RichContentSegmentType } from '~/framework/components/rich-text/viewer/types';

export interface TablePreviewProps {
  // Cells content is rendered by the viewer, like the children of a pane
  renderCellContent: (segments: RichContentSegment[], isHeader: boolean) => React.ReactNode;
  segment: Extract<RichContentSegment, { type: RichContentSegmentType.TABLE }>;
}
