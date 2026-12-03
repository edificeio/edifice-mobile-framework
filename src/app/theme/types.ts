/**
 * Types of the theme: what a theme holds, and what the override of a brand declares to build its themes.
 */
import type { ColorValue } from 'react-native';

import type { SvgIconName, SvgProps } from '~/framework/components/picture';
import type { MediaType } from '~/framework/modules/media';
import type { ImageProps } from '~/framework/util/media-deprecated';
import type { DeepPartial, ValueOf } from '~/util/types';

import type { THEME_LEVEL } from './selection';

export interface IShades {
  dark: ColorValue;
  regular: ColorValue;
  light: ColorValue;
  pale: ColorValue;
  feather?: ColorValue;
}

export interface IControlColors {
  /** A filled control paints its body with it, a hollow one its stroke. */
  background: ColorValue;
  disabledBackground: ColorValue;
  content: ColorValue;
  disabledContent: ColorValue;
  /** Themes that light nothing up on press leave it out, and nothing is drawn. */
  highlight?: ColorValue;
}

export interface IButtonColors extends IControlColors {
  pressedBackground: ColorValue;
  contentOnFill: ColorValue;
  disabledContentOnFill: ColorValue;
  pressedContent: ColorValue;
}

export interface ISelectionColors extends IControlColors {
  border: ColorValue;
  disabledOffBorder: ColorValue;
  disabledOffContent: ColorValue;
  offBackground: ColorValue;
  offBorder: ColorValue;
  offContent: ColorValue;
  pressedOffBorder: ColorValue;
}

/**
 * The mixed state is the one thing the two design levels draw differently: 1D keeps the white
 * background of an unchecked box and only accents its border and dash, 2D paints it like a checked
 * box. Aligning them would remove these six fields.
 */
export interface ICheckboxColors extends ISelectionColors {
  disabledIndeterminateBackground: ColorValue;
  disabledIndeterminateBorder: ColorValue;
  disabledIndeterminateContent: ColorValue;
  indeterminateBackground: ColorValue;
  indeterminateBorder: ColorValue;
  indeterminateContent: ColorValue;
}

/**
 * Name of a color of the palette, as the data name it (the color of an app…): a color of `palette.apps`, the primary or the secondary.
 * Typed this way for the autocompletion, and checked with `isThemeColorName` when it comes from outside (server).
 */
export type ThemeColorName = keyof ITheme['palette']['apps'] | Extract<keyof ITheme['palette'], 'primary' | 'secondary'>;

export type IntentIcon =
  | ({ type: 'Svg' } & Pick<SvgProps, 'name'>)
  | ({ type: 'Image' } & Pick<ImageProps, 'source' | 'src' | 'srcSet'>)
  | { type: 'Text'; text: string };

export interface EntAppTheme {
  accentColors: IShades;
  icon: IntentIcon;
}

export type ThemeLevel = ValueOf<typeof THEME_LEVEL>;

export type MoodName = 'angry' | 'default' | 'dreamy' | 'happy' | 'joker' | 'love' | 'proud' | 'sad' | 'sick' | 'tired' | 'worried';

export interface ITheme {
  // Theme identity, declared by the override
  level: ThemeLevel;
  is1D: boolean;
  displayName: string;
  // Color palette used globally
  palette: {
    primary: IShades;
    secondary: IShades;
    // titles, chevrons, links and actions; primary unless the override declares it
    accent: IShades;
    // same in every app
    cantine: {
      allergens: ColorValue;
      categories: {
        accompagnement: ColorValue;
        dessert: ColorValue;
        entree: ColorValue;
        laitage: ColorValue;
        plat: ColorValue;
      };
    };
    // colours that stand for an app (the colour of an app, the days of homework); `complementary` unless the override declares it
    apps: ITheme['palette']['complementary'];
    complementary: {
      'red': IShades;
      'orange': IShades;
      'yellow': IShades;
      'green': IShades;
      'blue': IShades;
      'indigo': IShades;
      'purple': IShades;
      'pink': IShades;
      'nabook-color': Pick<IShades, 'regular'>;
    };
    grey: {
      darkness: ColorValue;
      black: ColorValue;
      graphite: ColorValue;
      stone: ColorValue;
      grey: ColorValue;
      cloudy: ColorValue;
      pearl: ColorValue;
      fog: ColorValue;
      white: ColorValue;
    };
    status: {
      info: IShades;
      success: IShades;
      failure: IShades;
      warning: IShades;
    };
    flashMessages: {
      'grey-dark': ColorValue;
      'red': ColorValue;
      'orange': ColorValue;
      'green': ColorValue;
      'blue': ColorValue;
    };
  };
  // UI usage of the color palette
  ui: {
    account: {
      headerImage: SvgIconName;
    };
    alert: {
      borderShade: 'pale' | 'light';
      closeIcon: ColorValue;
    };
    notificationBadge: ColorValue;
    shadowColor: ColorValue;
    shadowColorTransparent: ColorValue;
    background: {
      card: ColorValue;
      empty: ColorValue;
      page: ColorValue;
    };
    border: {
      listItem: ColorValue;
      input: ColorValue;
    };
    button: IButtonColors & {
      danger: IButtonColors;
    };
    checkbox: ICheckboxColors;
    dayPicker?: {
      arrowTint?: ColorValue;
      futureBorder?: ColorValue;
      futureText?: ColorValue;
      pastBorder?: ColorValue;
      pastText?: ColorValue;
      selectedBackground: ColorValue;
      selectedBorder: ColorValue;
      todayBorder: ColorValue;
    };
    radio: ISelectionColors;
    toggle: ISelectionColors;
    navigation: {
      navBar: {
        /** Buttons of the navBar (back, close, actions), when they differ from its title (`tint`) */
        actionTint?: ColorValue;
        tint: ColorValue;
        background: ColorValue;
      };
      statusBarStyle: 'light' | 'dark';
      tabBar: {
        tintFocus: ColorValue;
        tintBlur: ColorValue;
        background: ColorValue;
        highlight?: ColorValue;
      };
    };
    text: {
      regular: ColorValue;
      light: ColorValue;
      inverse: ColorValue;
    };
    overlay: {
      medium: ColorValue;
      light: ColorValue;
      bar: ColorValue;
    };
  };
  // Semantic usage of the color palette
  color: {
    mails: {
      unread: ColorValue;
      selected: ColorValue;
    };
    homework: {
      days: {
        monday: { accent: ColorValue; light: ColorValue; background: ColorValue };
        tuesday: { accent: ColorValue; light: ColorValue; background: ColorValue };
        wednesday: { accent: ColorValue; light: ColorValue; background: ColorValue };
        thursday: { accent: ColorValue; light: ColorValue; background: ColorValue };
        friday: { accent: ColorValue; light: ColorValue; background: ColorValue };
        saturday: { accent: ColorValue; light: ColorValue; background: ColorValue };
      };
    };
    schoolbook: {
      acknowledge: ColorValue;
      acknowledged: ColorValue;
      categories: {
        'canteen': ColorValue;
        'event': ColorValue;
        'last-minute': ColorValue;
        'leisure': ColorValue;
        'outing': ColorValue;
        'various': ColorValue;
      };
    };
    profileTypes: {
      Student: ColorValue;
      Relative: ColorValue;
      Personnel: ColorValue;
      Teacher: ColorValue;
      Guest: ColorValue;
      External: ColorValue;
    };
  };
  media: { [key in MediaType | 'default']: IntentIcon };
  moods: Record<MoodName, { label: string; notification: string }>;
  // Legacy values
  legacy: {
    neutral: {
      regular: ColorValue;
      subtleShadow: ColorValue;
      shadow: ColorValue;
      light: ColorValue;
      subtleLight: ColorValue;
      extraLight: ColorValue;
    };
  };
}

/** The default theme, before `init` computes the values that depend on its palette and its level. */
export type ThemeInitializer = Omit<ITheme, 'ui' | 'color' | 'media' | 'moods' | 'is1D' | 'palette'> & {
  palette: Omit<ITheme['palette'], 'accent' | 'apps'> & { accent?: IShades; apps?: ITheme['palette']['apps'] };
  init(): ITheme;
};

/** A theme, as the override of a brand declares it: its identity, and the values that differ from the default theme. */
export type CustomThemeOverride = DeepPartial<Pick<ITheme, 'color' | 'palette' | 'ui' | 'legacy'>> &
  Pick<ITheme, 'displayName' | 'level'>;

/** What the override of a brand (`src/app/override/theme.ts`) exports. The order of `themes` matters: a theme is stored by its index. */
export interface ThemesOverride {
  themes?: CustomThemeOverride[];
}
