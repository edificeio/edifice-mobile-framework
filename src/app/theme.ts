/**
 * Theme declaration and overloading system.
 */
import { ColorValue } from 'react-native';

import deepmerge from 'deepmerge';
import RNRestart from 'react-native-restart';

import themeOverrides from '~/app/override/theme';
import type { SvgIconName, SvgProps } from '~/framework/components/picture';
import { MediaType } from '~/framework/modules/media';
import { preferences as userPreferences } from '~/framework/modules/user/storage';
import type { ImageProps } from '~/framework/util/media-deprecated';
import { Storage } from '~/framework/util/storage';
import { DeepPartial, ValueOf } from '~/utils/types';

//  8888888          888                      .d888
//    888            888                     d88P"
//    888            888                     888
//    888   88888b.  888888  .d88b.  888d888 888888  8888b.   .d8888b  .d88b.
//    888   888 "88b 888    d8P  Y8b 888P"   888        "88b d88P"    d8P  Y8b
//    888   888  888 888    88888888 888     888    .d888888 888      88888888
//    888   888  888 Y88b.  Y8b.     888     888    888  888 Y88b.    Y8b.
//  8888888 888  888  "Y888  "Y8888  888     888    "Y888888  "Y8888P  "Y8888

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
  pressedOffContent?: ColorValue;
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

export type IntentIcon =
  | ({ type: 'Svg' } & Pick<SvgProps, 'name'>)
  | ({ type: 'Image' } & Pick<ImageProps, 'source' | 'src' | 'srcSet'>)
  | { type: 'Text'; text: string };

export interface EntAppTheme {
  accentColors: IShades;
  icon: IntentIcon;
}

/**
 * android picks a file by its name, so it takes the file prefix (`arimo_` + `bold`),
 * ios picks a font by its family name (`Arimo`) and applies weight and style on top.
 */
export interface IFontFamily {
  android: string;
  ios: string;
}

export const THEME_LEVEL = {
  FIRST_DEGREE: '1D',
  SECOND_DEGREE: '2D',
} as const;

export type ThemeLevel = ValueOf<typeof THEME_LEVEL>;

export type MoodName = 'angry' | 'default' | 'dreamy' | 'happy' | 'joker' | 'love' | 'proud' | 'sad' | 'sick' | 'tired' | 'worried';

export interface ITheme {
  // Theme identity, declared by the override
  level: ThemeLevel;
  is1D: boolean;
  displayName: string;
  // font families of the titles and of the body text
  fonts: {
    heading: IFontFamily;
    text: IFontFamily;
  };
  // Color palette used globally
  palette: {
    primary: IShades;
    secondary: IShades;
    // titles, chevrons, links and actions; primary unless the override declares it
    accent: IShades;
    // colours that stand for an app; complementary unless the override declares it
    apps: ITheme['palette']['complementary'];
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
      // coloured line under the navbar and above the tab bar, only for themes that declare it
      hasLine?: boolean;
      navBar: {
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

type ThemeInitializer = Omit<ITheme, 'ui' | 'color' | 'media' | 'moods' | 'is1D' | 'palette'> & {
  palette: Omit<ITheme['palette'], 'accent' | 'apps'> & { accent?: IShades; apps?: ITheme['palette']['apps'] };
  init(): ITheme;
};

const moodI18nKeys = (mood: MoodName) => ({
  label: `user-profile-mood-${mood}`,
  notification: `timeline-notiftype-mood-${mood}`,
});

const MOODS: ITheme['moods'] = {
  angry: moodI18nKeys('angry'),
  default: moodI18nKeys('default'),
  dreamy: moodI18nKeys('dreamy'),
  happy: moodI18nKeys('happy'),
  joker: moodI18nKeys('joker'),
  love: moodI18nKeys('love'),
  proud: moodI18nKeys('proud'),
  sad: moodI18nKeys('sad'),
  sick: moodI18nKeys('sick'),
  tired: moodI18nKeys('tired'),
  worried: moodI18nKeys('worried'),
};

type LevelI18nSuffix = '1d' | '2d';

const LEVEL_I18N_SUFFIX: Record<ThemeLevel, LevelI18nSuffix> = {
  [THEME_LEVEL.FIRST_DEGREE]: '1d',
  [THEME_LEVEL.SECOND_DEGREE]: '2d',
};

export const defaultTheme: ThemeInitializer = {
  displayName: 'user-theme-displayname-2d',
  fonts: {
    heading: { android: 'urbanist_', ios: 'Urbanist' },
    text: { android: 'arimo_', ios: 'Arimo' },
  },
  init() {
    (this as Partial<ITheme>).is1D = this.level === THEME_LEVEL.FIRST_DEGREE;
    (this as Partial<ITheme>).moods = MOODS;
    // primary when the override declares no accent
    this.palette.accent ??= this.palette.primary;
    // complementary when the override declares no app colours
    this.palette.apps ??= this.palette.complementary;
    (this as Partial<ITheme>).media = {
      attachment: { name: 'ui-attachment', type: 'Svg' },
      audio: { name: 'ui-audio', type: 'Svg' },
      default: { name: 'ui-attachment', type: 'Svg' },
      embedded: { name: 'ui-external-link', type: 'Svg' },
      image: { name: 'ui-image', type: 'Svg' },
      link: { name: 'ui-external-link', type: 'Svg' },
      office: { name: 'ui-text-page', type: 'Svg' },
      resource: { name: 'ui-external-link', type: 'Svg' },
      video: { name: 'ui-recordVideo', type: 'Svg' },
    };
    (this as Partial<ITheme>).ui = {
      account: {
        headerImage: 'userpage-header',
      },
      alert: {
        borderShade: 'pale',
        closeIcon: this.palette.grey.graphite,
      },
      background: {
        card: this.palette.grey.white,
        empty: this.palette.grey.fog,
        page: this.palette.grey.fog,
      },
      border: {
        input: this.palette.grey.cloudy,
        listItem: this.palette.grey.cloudy,
      },
      button: {
        background: this.palette.primary.regular,
        content: this.palette.primary.regular,
        contentOnFill: this.palette.grey.white,
        danger: {
          background: this.palette.status.failure.regular,
          content: this.palette.status.failure.regular,
          contentOnFill: this.palette.grey.white,
          disabledBackground: this.palette.status.failure.light,
          disabledContent: this.palette.status.failure.light,
          disabledContentOnFill: this.palette.grey.white,
          pressedBackground: this.palette.status.failure.dark,
          pressedContent: this.palette.status.failure.dark,
        },
        disabledBackground: this.palette.primary.light,
        disabledContent: this.palette.primary.light,
        disabledContentOnFill: this.palette.grey.white,
        pressedBackground: this.palette.primary.dark,
        pressedContent: this.palette.primary.dark,
      },
      checkbox: {
        background: this.palette.primary.regular,
        border: this.palette.primary.regular,
        content: this.palette.grey.white,
        disabledBackground: this.palette.primary.light,
        disabledContent: this.palette.grey.white,
        disabledIndeterminateBackground: this.palette.grey.white,
        disabledIndeterminateBorder: this.palette.primary.light,
        disabledIndeterminateContent: this.palette.primary.light,
        disabledOffBorder: this.palette.grey.grey,
        disabledOffContent: this.palette.grey.grey,
        indeterminateBackground: this.palette.grey.white,
        indeterminateBorder: this.palette.primary.regular,
        indeterminateContent: this.palette.primary.regular,
        offBackground: this.palette.grey.white,
        offBorder: this.palette.grey.graphite,
        offContent: this.palette.grey.stone,
        pressedOffBorder: this.palette.grey.graphite,
      },
      navigation: {
        navBar: {
          background: this.palette.primary.regular,
          tint: this.palette.grey.white,
        },
        statusBarStyle: 'light',
        tabBar: {
          background: this.palette.grey.white,
          tintBlur: this.palette.grey.graphite,
          tintFocus: this.palette.primary.regular,
        },
      },
      notificationBadge: this.palette.complementary.red.regular,
      overlay: {
        bar: '#ffffffaf',
        light: '#0000008c',
        medium: '#000000af',
      },
      radio: {
        background: this.palette.primary.regular,
        border: this.palette.primary.regular,
        content: this.palette.grey.white,
        disabledBackground: this.palette.primary.light,
        disabledContent: this.palette.grey.white,
        disabledOffBorder: this.palette.grey.grey,
        disabledOffContent: this.palette.grey.grey,
        offBackground: this.palette.grey.white,
        offBorder: this.palette.grey.graphite,
        offContent: this.palette.grey.stone,
        pressedOffBorder: this.palette.grey.graphite,
      },
      shadowColor: '#000',
      shadowColorTransparent: '#000000af',
      text: {
        inverse: this.palette.grey.white,
        light: this.palette.grey.graphite,
        regular: this.palette.grey.black,
      },
      toggle: {
        background: this.palette.primary.regular,
        border: this.palette.primary.regular,
        content: this.palette.grey.white,
        disabledBackground: this.palette.primary.light,
        disabledContent: this.palette.grey.white,
        disabledOffBorder: this.palette.grey.grey,
        disabledOffContent: this.palette.grey.grey,
        offBackground: this.palette.grey.white,
        offBorder: this.palette.grey.graphite,
        offContent: this.palette.grey.stone,
        pressedOffBorder: this.palette.grey.graphite,
      },
    };

    (this as Partial<ITheme>).color = {
      homework: {
        // the days share the app colours, not the complementary palette
        days: {
          friday: {
            accent: this.palette.apps.orange.regular,
            background: this.palette.apps.orange.pale,
            light: this.palette.apps.orange.light,
          },
          monday: {
            accent: this.palette.apps.green.regular,
            background: this.palette.apps.green.pale,
            light: this.palette.apps.green.light,
          },
          saturday: {
            accent: this.palette.apps.yellow.regular,
            background: this.palette.apps.yellow.pale,
            light: this.palette.apps.yellow.light,
          },
          thursday: {
            accent: this.palette.apps.red.regular,
            background: this.palette.apps.red.pale,
            light: this.palette.apps.red.light,
          },
          tuesday: {
            accent: this.palette.apps.purple.regular,
            background: this.palette.apps.purple.pale,
            light: this.palette.apps.purple.light,
          },
          wednesday: {
            accent: this.palette.apps.blue.regular,
            background: this.palette.apps.blue.pale,
            light: this.palette.apps.blue.light,
          },
        },
      },
      mails: {
        selected: this.palette.primary.pale,
        unread: this.palette.secondary.pale,
      },
      profileTypes: {
        External: this.palette.grey.stone,
        Guest: this.palette.complementary.pink.regular,
        Personnel: this.palette.complementary.purple.regular,
        Relative: this.palette.complementary.blue.regular,
        Student: this.palette.complementary.orange.regular,
        Teacher: this.palette.complementary.green.regular,
      },
      schoolbook: {
        acknowledge: this.palette.status.warning.regular,
        acknowledged: this.palette.status.success.regular,
        categories: {
          'canteen': this.palette.complementary.blue.regular,
          'event': this.palette.complementary.purple.regular,
          'last-minute': this.palette.complementary.red.regular,
          'leisure': this.palette.complementary.yellow.regular,
          'outing': this.palette.complementary.green.regular,
          'various': this.palette.complementary.indigo.regular,
        },
      },
    };

    return this as unknown as ITheme;
  },

  legacy: {
    neutral: {
      extraLight: '#f8f8fa',
      light: '#f8f8fa',
      regular: '#868ca0',
      shadow: '#1f2029',
      subtleLight: '#858Fa9',
      subtleShadow: '#414355',
    },
  },

  level: THEME_LEVEL.SECOND_DEGREE,

  palette: {
    cantine: {
      allergens: '#E5A800',
      categories: {
        accompagnement: '#738EFC',
        dessert: '#FFD357',
        entree: '#64DB9E',
        laitage: '#FDBFFF',
        plat: '#FF8261',
      },
    },
    complementary: {
      'blue': {
        dark: '#1B84AC',
        light: '#AADAED',
        pale: '#E4F4FF',
        regular: '#2A9CC8',
      },
      'green': {
        dark: '#33A797',
        light: '#A2E0D8',
        pale: '#E7F5F4',
        regular: '#46BFAF',
      },
      'indigo': {
        dark: '#121982',
        light: '#9297E5',
        pale: '#DDE8FD',
        regular: '#1A22A2',
      },
      'nabook-color': {
        regular: '#120d37',
      },
      'orange': {
        dark: '#F17A17',
        light: '#FFC696',
        pale: '#FFEFE3',
        regular: '#FF8D2E',
      },
      'pink': {
        dark: '#9C2288',
        light: '#E39CD7',
        pale: '#FFE5FB',
        regular: '#B930A2',
      },
      'purple': {
        dark: '#5D1D79',
        light: '#B68ACA',
        pale: '#F4EAF9',
        regular: '#763294',
      },
      'red': {
        dark: '#C82222',
        light: '#F48A8A',
        pale: '#FFD9D9',
        regular: '#E13A3A',
      },
      'yellow': {
        dark: '#DAA910',
        light: '#F6DE94',
        pale: '#FFF4D1',
        regular: '#ECBE30',
      },
    },
    flashMessages: {
      'blue': '#2a9cc8',
      'green': '#3cb371',
      'grey-dark': '#5b6472',
      'orange': '#ff9057',
      'red': '#c74848',
    },
    grey: {
      black: '#4a4a4a',
      cloudy: '#e4e4e4',
      darkness: '#000000',
      fog: '#fafafa',
      graphite: '#909090',
      grey: '#C7C7C7',
      pearl: '#f2f2f2',
      stone: '#B0B0B0',
      white: '#ffffff',
    },
    primary: {
      dark: '#1B84AC',
      light: '#AADAED',
      pale: '#E4F4FF',
      regular: '#2A9CC8',
    },
    secondary: {
      dark: '#F17A17',
      light: '#FFC696',
      pale: '#FFEFE3',
      regular: '#FF8D2E',
    },
    status: {
      failure: { dark: '#D12A2A', light: '#F3A6A6', pale: '#FFE9E9', regular: '#e13a3a' },
      info: { dark: '#3499BF', light: '#ACD6E6', pale: '#D7E8EE', regular: '#4bafd5' },
      success: { dark: '#70A977', light: '#BBE1BF', pale: '#DAF1DD', regular: '#7dbf85' },
      warning: { dark: '#E58D00', light: '#F2C987', pale: '#FDECD2', regular: '#f59700' },
    },
  },
};

//   .d88888b.                                    d8b      888                888                        d8b
//  d88P" "Y88b                                   Y8P      888                888                        Y8P
//  888     888                                            888                888
//  888     888 888  888  .d88b.  888d888 888d888 888  .d88888  .d88b.        888       .d88b.   .d88b.  888  .d8888b
//  888     888 888  888 d8P  Y8b 888P"   888P"   888 d88" 888 d8P  Y8b       888      d88""88b d88P"88b 888 d88P"
//  888     888 Y88  88P 88888888 888     888     888 888  888 88888888       888      888  888 888  888 888 888
//  Y88b. .d88P  Y8bd8P  Y8b.     888     888     888 Y88b 888 Y8b.           888      Y88..88P Y88b 888 888 Y88b.
//   "Y88888P"    Y88P    "Y8888  888     888     888  "Y88888  "Y8888        88888888  "Y88P"   "Y88888 888  "Y8888P
//                                                                                                   888
//                                                                                              Y8b d88P
//                                                                                               "Y88P"

// Compute once (Singleton)

type CustomThemeOverride = DeepPartial<Pick<ITheme, 'color' | 'fonts' | 'palette' | 'ui' | 'legacy'>> &
  Pick<ITheme, 'displayName' | 'level'>;
type AllThemesOverrides = { themes?: CustomThemeOverride[] };

// shared defaults for each theme level; overrides can still define their own values
const THEME_LEVEL_DEFAULTS: Partial<Record<ThemeLevel, DeepPartial<Pick<ITheme, 'fonts'>>>> = {
  [THEME_LEVEL.FIRST_DEGREE]: {
    fonts: { heading: { android: 'arimo_', ios: 'Arimo' } },
  },
};

const applyThemeLevelDefaults = (override: CustomThemeOverride): CustomThemeOverride =>
  deepmerge<DeepPartial<Pick<ITheme, 'fonts'>>, CustomThemeOverride>(THEME_LEVEL_DEFAULTS[override.level] ?? {}, override);

// themes come from the build-time override.
// an override declaring none gets a single
// theme built from defaultTheme.
type AllThemes = ITheme[];
const themeList = ((themeOverrides as AllThemesOverrides).themes ?? []).map(applyThemeLevelDefaults);
export const themes: AllThemes = themeList.length
  ? themeList.map(override =>
      deepmerge<ITheme, CustomThemeOverride>(
        deepmerge<ThemeInitializer, CustomThemeOverride>(defaultTheme, override).init(),
        override,
      ),
    )
  : [deepmerge<ThemeInitializer, object>(defaultTheme, {}).init()];

const THEME_STORAGE_KEY = 'theme';

const isValidThemeIndex = (index?: number): index is number => index !== undefined && index >= 0 && index < themes.length;

function readInitialThemeIndex(): number {
  try {
    const stored = Storage.global.getNumber(THEME_STORAGE_KEY);
    if (isValidThemeIndex(stored)) return stored;
  } catch {
    //fall back to the default theme
  }
  return 0;
}

/**
 * All these values are constqnts because theme is changed by restarting the app after set new theme index in MMKV.
 */
const currentIndex = readInitialThemeIndex();
const currentTheme = themes[currentIndex];

export const getThemes = (): { displayName: string; level: ThemeLevel }[] =>
  themes.map(t => ({ displayName: t.displayName, level: t.level }));

export function setTheme(index: number): void {
  if (!isValidThemeIndex(index) || index === currentIndex) return;
  try {
    Storage.global.set(THEME_STORAGE_KEY, index);
    userPreferences.set(THEME_STORAGE_KEY, index);
    RNRestart.restart();
  } catch {
    // ToDo : what here ?
  }
}

const SECOND_DEGREE = 2;

const resolveLevel = (structuresLevels?: number[]): ThemeLevel =>
  Array.isArray(structuresLevels) && structuresLevels.length > 0 && !structuresLevels.some(level => Number(level) === SECOND_DEGREE)
    ? THEME_LEVEL.FIRST_DEGREE
    : THEME_LEVEL.SECOND_DEGREE;

export function setThemeAfterLogin(structuresLevels?: number[]) {
  const chosenIndex = userPreferences.getNumber(THEME_STORAGE_KEY);
  if (isValidThemeIndex(chosenIndex)) return setTheme(chosenIndex);

  const levelIndex = themes.findIndex(t => t.level === resolveLevel(structuresLevels));
  setTheme(isValidThemeIndex(levelIndex) ? levelIndex : currentIndex);
}

export const getThemeLevelI18nSuffix = () => LEVEL_I18N_SUFFIX[currentTheme.level];

export const navBarActionColor = (
  currentTheme.ui.navigation.navBar.actionTint ?? currentTheme.ui.navigation.navBar.tint
).toString();

export default currentTheme;
