import { DefaultTheme, Theme } from '@react-navigation/native';
import deepmerge from 'deepmerge';

import { TextFontStyle } from '~/framework/components/text';
import { DeepPartial } from '~/util/types';

import theme, { navBarActionColor } from '../theme';

export const navigationLightTheme: Theme = deepmerge<Theme, DeepPartial<Theme>>(DefaultTheme, {
  colors: {
    /** Screen background */
    background: theme.ui.background.card?.toString(),

    /** Tab Bar border (for non-native tab bar) */
    border: theme.palette.grey.cloudy?.toString(),

    /** Header background */
    card: theme.ui.navigation.navBar.background?.toString(),

    /** Notification badge on non-native tab bar */
    notification: theme.palette.primary.regular?.toString(),

    /**
     * iOS: tint color for the buttons of the header (except liquid glass), see `navBarActionColor`.
     * Active tab icon & text: the tabs give their own, see `tabs.tsx`.
     */
    primary: navBarActionColor?.toString(),

    /**
     * Title of the header (both platforms), and the buttons of the header on Android unless `headerTintColor` is given
     * (see `visibleStackScreenOptions`). Inactive tab icon & text: the tabs give their own, see `tabs.tsx`.
     */
    text: theme.ui.navigation.navBar.tint?.toString(),
  },
  dark: false,
  fonts: {
    bold: { fontFamily: TextFontStyle.Bold.fontFamily, fontWeight: 'bold' },
    heavy: { fontFamily: TextFontStyle.Bold.fontFamily, fontWeight: 'bold' },
    medium: { fontFamily: TextFontStyle.Bold.fontFamily, fontWeight: 'bold' },
    regular: { fontFamily: TextFontStyle.Bold.fontFamily, fontWeight: 'bold' },
  },
});
