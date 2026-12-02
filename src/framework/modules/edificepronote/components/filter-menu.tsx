import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import PopupMenu from '~/framework/components/menus/popup';
import { Svg } from '~/framework/components/picture';
import { SmallBoldText } from '~/framework/components/text';

const ICON_SIZE = UI_SIZES.elements.icon.xsmall;

const styles = StyleSheet.create({
  anchor: {
    alignSelf: 'flex-end',
  },
  button: {
    alignItems: 'center',
    backgroundColor: theme.palette.primary.pale,
    borderRadius: UI_SIZES.radius.extraLarge,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.minor,
    paddingHorizontal: UI_SIZES.spacing.small,
    paddingVertical: UI_SIZES.spacing.minor,
  },
  label: {
    color: theme.palette.primary.regular,
  },
});

type FilterOption<T extends string> = { value: T; label: string };

type FilterMenuProps<T extends string> = {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export const FilterMenu = <T extends string>({ onChange, options, value }: FilterMenuProps<T>) => {
  const selected = options.find(option => option.value === value) ?? options[0];
  const actions = React.useMemo(
    () =>
      options.map(option => ({
        action: () => onChange(option.value),
        checked: option.value === value,
        title: option.label,
      })),
    [onChange, options, value],
  );

  if (!selected) return null;

  return (
    <View style={styles.anchor}>
      <PopupMenu actions={actions}>
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={`${I18n.get('edificepronote-integrated-filter')} : ${selected.label}`}
          style={styles.button}>
          <Svg name="ui-filter" fill={theme.palette.primary.regular} width={ICON_SIZE} height={ICON_SIZE} />
          <SmallBoldText style={styles.label}>{selected.label}</SmallBoldText>
          <Svg name="ui-rafterDown" fill={theme.palette.primary.regular} width={ICON_SIZE} height={ICON_SIZE} />
        </View>
      </PopupMenu>
    </View>
  );
};
