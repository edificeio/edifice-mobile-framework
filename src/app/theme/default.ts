/**
 * The default theme: the values of a theme that the override of a brand doesn't declare.
 * `init` computes the values that depend on the palette and the level, once the override is merged (see `build.ts`).
 */
import { THEME_LEVEL } from './selection';
import type { ITheme, ThemeInitializer, ThemeLevel } from './types';

type MoodKeySuffix = '1d' | '2d';

/** The i18n keys of the moods (label in the profile, wording of the notification): they are written for a level. */
const moodsI18nKeys = (suffix: MoodKeySuffix): ITheme['moods'] => ({
  angry: { label: `user-profile-mood-angry-${suffix}`, notification: `timeline-notiftype-mood-angry-${suffix}` },
  default: { label: `user-profile-mood-default-${suffix}`, notification: `timeline-notiftype-mood-default-${suffix}` },
  dreamy: { label: `user-profile-mood-dreamy-${suffix}`, notification: `timeline-notiftype-mood-dreamy-${suffix}` },
  happy: { label: `user-profile-mood-happy-${suffix}`, notification: `timeline-notiftype-mood-happy-${suffix}` },
  joker: { label: `user-profile-mood-joker-${suffix}`, notification: `timeline-notiftype-mood-joker-${suffix}` },
  love: { label: `user-profile-mood-love-${suffix}`, notification: `timeline-notiftype-mood-love-${suffix}` },
  proud: { label: `user-profile-mood-proud-${suffix}`, notification: `timeline-notiftype-mood-proud-${suffix}` },
  sad: { label: `user-profile-mood-sad-${suffix}`, notification: `timeline-notiftype-mood-sad-${suffix}` },
  sick: { label: `user-profile-mood-sick-${suffix}`, notification: `timeline-notiftype-mood-sick-${suffix}` },
  tired: { label: `user-profile-mood-tired-${suffix}`, notification: `timeline-notiftype-mood-tired-${suffix}` },
  worried: { label: `user-profile-mood-worried-${suffix}`, notification: `timeline-notiftype-mood-worried-${suffix}` },
});

const MOODS: Record<ThemeLevel, ITheme['moods']> = {
  [THEME_LEVEL.FIRST_DEGREE]: moodsI18nKeys('1d'),
  [THEME_LEVEL.SECOND_DEGREE]: moodsI18nKeys('2d'),
};

export const defaultTheme: ThemeInitializer = {
  displayName: 'user-theme-displayname-2d',
  init() {
    (this as Partial<ITheme>).is1D = this.level === THEME_LEVEL.FIRST_DEGREE;
    (this as Partial<ITheme>).moods = MOODS[this.level];
    // The shades of the accent that the override doesn't declare are the ones of the primary color (all of them when it declares no accent)
    this.palette.accent = { ...this.palette.primary, ...this.palette.accent };
    // The same for the colours of the apps: what the override doesn't declare (a colour, or a shade of a colour) is the complementary one
    const { apps: appsOverride, complementary } = this.palette;
    const apps = Object.fromEntries(
      Object.entries(complementary).map(([name, shades]) => [
        name,
        { ...shades, ...appsOverride?.[name as keyof typeof complementary] },
      ]),
    ) as ITheme['palette']['apps'];
    this.palette.apps = apps;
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
            accent: apps.orange.regular,
            background: apps.orange.pale,
            light: apps.orange.light,
          },
          monday: {
            accent: apps.green.regular,
            background: apps.green.pale,
            light: apps.green.light,
          },
          saturday: {
            accent: apps.yellow.regular,
            background: apps.yellow.pale,
            light: apps.yellow.light,
          },
          thursday: {
            accent: apps.red.regular,
            background: apps.red.pale,
            light: apps.red.light,
          },
          tuesday: {
            accent: apps.purple.regular,
            background: apps.purple.pale,
            light: apps.purple.light,
          },
          wednesday: {
            accent: apps.blue.regular,
            background: apps.blue.pale,
            light: apps.blue.light,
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
