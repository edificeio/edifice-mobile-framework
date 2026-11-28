import * as React from 'react';
import { TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { genericHitSlop } from '~/framework/components/constants';
import { SmallActionText } from '~/framework/components/text';
import type { IntegratedRequestError } from '~/framework/modules/edificepronote/service/error';
import type { IntegratedPeriod } from '~/framework/modules/edificepronote/service/types';

import { IntegratedSegmented } from './integrated-segmented';
import { sharedStyles } from './styles';
import { IntegratedErrorState, IntegratedLoader } from './tab-states';

type PeriodTabProps = {
  data: { periods: IntegratedPeriod[]; periodId: string | null } | undefined;
  period: string | undefined;
  isLoading: boolean;
  error: IntegratedRequestError | undefined;
  onPeriodChange: (period?: string) => void;
  children: React.ReactNode;
};

export const PeriodTab = ({ children, data, error, isLoading, onPeriodChange, period }: PeriodTabProps) => {
  // The selector keeps its own selection: it is mounted again to show the current period after a failure.
  const [selectorKey, setSelectorKey] = React.useState(0);
  const options = React.useMemo(() => (data?.periods ?? []).map(({ id, name }) => ({ label: name, value: id })), [data]);
  const handleCurrentPeriod = React.useCallback(() => {
    onPeriodChange(undefined);
    setSelectorKey(key => key + 1);
  }, [onPeriodChange]);

  return (
    <View style={sharedStyles.stack}>
      {options.length > 1 ? (
        <IntegratedSegmented key={selectorKey} options={options} value={period ?? data?.periodId ?? ''} onChange={onPeriodChange} />
      ) : null}
      {isLoading ? <IntegratedLoader /> : null}
      {error ? <IntegratedErrorState error={error} /> : null}
      {error && period !== undefined ? (
        <TouchableOpacity accessibilityRole="button" hitSlop={genericHitSlop} onPress={handleCurrentPeriod}>
          <SmallActionText>{I18n.get('edificepronote-integrated-period-back')}</SmallActionText>
        </TouchableOpacity>
      ) : null}
      {children}
    </View>
  );
};
