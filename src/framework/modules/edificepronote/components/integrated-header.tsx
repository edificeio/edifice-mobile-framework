import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { UI_SIZES } from '~/framework/components/constants';
import { CaptionBoldText, SmallText } from '~/framework/components/text';
import type { IntegratedAccount } from '~/framework/modules/edificepronote/service/types';

import { IntegratedSegmented } from './integrated-segmented';
import { sharedStyles } from './styles';

const styles = StyleSheet.create({
  children: {
    gap: UI_SIZES.spacing.tiny,
  },
  container: {
    gap: UI_SIZES.spacing.small,
  },
});

const childOptions = (account: IntegratedAccount) =>
  account.children.map(item => ({
    label: item.className ? `${item.name} (${item.className})` : item.name,
    value: String(item.index),
  }));

type IntegratedHeaderProps = {
  account: IntegratedAccount | undefined;
  child: number;
  onChildSelect: (index: number) => void;
};

// The screen title already names PRONOTE: the header only shows which child of a parent is displayed.
export const IntegratedHeader = ({ account, child, onChildSelect }: IntegratedHeaderProps) => {
  const options = React.useMemo(() => (account ? childOptions(account) : []), [account]);
  const selectedChild = account?.children.find(({ index }) => index === child);
  const details = [selectedChild?.className, selectedChild?.establishment].filter(Boolean).join(' · ');
  const handleChildSelect = React.useCallback((value: string) => onChildSelect(Number(value)), [onChildSelect]);
  const hasChildChoice = options.length > 1;

  if (!details && !hasChildChoice) return null;

  return (
    <View style={styles.container}>
      {details ? <SmallText style={sharedStyles.muted}>{details}</SmallText> : null}
      {hasChildChoice ? (
        <View style={styles.children}>
          <CaptionBoldText style={sharedStyles.overline}>{I18n.get('edificepronote-integrated-child-label')}</CaptionBoldText>
          <IntegratedSegmented options={options} value={String(child)} onChange={handleChildSelect} />
        </View>
      ) : null}
    </View>
  );
};
