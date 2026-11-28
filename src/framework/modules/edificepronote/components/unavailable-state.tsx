import * as React from 'react';

import { I18n } from '~/app/i18n';
import { EmptyScreen } from '~/framework/components/empty-screens';

type UnavailableStateProps = {
  messageKey: string;
  onRetry?: () => void;
};

// Shown instead of the view when it is disabled or when PRONOTE cannot be reached at all.
export const UnavailableState = ({ messageKey, onRetry }: UnavailableStateProps) => (
  <EmptyScreen
    svgImage="empty-pronote-uri"
    title={I18n.get('edificepronote-integrated-unavailable-title')}
    text={I18n.get(messageKey)}
    buttonText={onRetry ? I18n.get('edificepronote-integrated-retry') : undefined}
    buttonAction={onRetry}
  />
);
