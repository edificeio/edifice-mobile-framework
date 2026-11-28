import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { UI_SIZES } from '~/framework/components/constants';
import { CaptionBoldText, HeadingSText, SmallText } from '~/framework/components/text';
import { useNow } from '~/framework/modules/edificepronote/hooks/use-now';
import type { IntegratedAccount, IntegratedMode } from '~/framework/modules/edificepronote/service/types';
import { formatDay } from '~/framework/modules/edificepronote/utils/format';
import { greetingName } from '~/framework/modules/edificepronote/utils/summary';

import { IntegratedSegmented } from './integrated-segmented';
import { SoftLabel } from './soft-label';
import { sharedStyles } from './styles';

const styles = StyleSheet.create({
  children: {
    gap: UI_SIZES.spacing.tiny,
  },
  container: {
    gap: UI_SIZES.spacing.small,
  },
  title: {
    gap: UI_SIZES.spacing.tiny,
  },
});

const childOptions = (account: IntegratedAccount) =>
  account.children.map(item => ({
    label: item.className ? `${item.name} (${item.className})` : item.name,
    value: String(item.index),
  }));

type IntegratedHeaderProps = {
  account: IntegratedAccount | undefined;
  mode: IntegratedMode | null;
  child: number;
  onChildSelect: (index: number) => void;
};

export const IntegratedHeader = ({ account, child, mode, onChildSelect }: IntegratedHeaderProps) => {
  const now = useNow();
  const options = React.useMemo(() => (account ? childOptions(account) : []), [account]);
  const selectedChild = account?.children.find(({ index }) => index === child);
  const details = [formatDay(now.toISOString()), selectedChild?.className, selectedChild?.establishment]
    .filter(Boolean)
    .join(' · ');
  const handleChildSelect = React.useCallback((value: string) => onChildSelect(Number(value)), [onChildSelect]);

  return (
    <View style={styles.container}>
      <View style={styles.title}>
        <View style={sharedStyles.wrap}>
          <HeadingSText accessibilityRole="header">
            {account
              ? `${I18n.get('edificepronote-integrated-greeting', { name: greetingName(account.name) })} 👋`
              : I18n.get('edificepronote-integrated-title')}
          </HeadingSText>
          {mode === 'demo' ? <SoftLabel tone="warning" text={I18n.get('edificepronote-integrated-demo')} /> : null}
        </View>
        <SmallText style={sharedStyles.muted}>{details}</SmallText>
      </View>
      {options.length > 1 ? (
        <View style={styles.children}>
          <CaptionBoldText style={sharedStyles.overline}>{I18n.get('edificepronote-integrated-child-label')}</CaptionBoldText>
          <IntegratedSegmented options={options} value={String(child)} onChange={handleChildSelect} />
        </View>
      ) : null}
    </View>
  );
};
